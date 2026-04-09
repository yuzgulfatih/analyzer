import { Option } from '../entities/optionsEntity';
import { Question } from '../entities/questionsEntity';
import { Survey } from '../entities/surveyEntity';
import { Factory } from '../entities/factoryEntity';
import { OptionRepository } from '../repositories/optionRepository';
import { QuestionRepository } from '../repositories/questionRepository';
import { SurveyRepository } from '../repositories/surveyRepository';
import { FactoryRepository } from '../repositories/factoryRepository';
import { MailService } from './mailService';
import { QrCodeService } from './qrCodeService';
import { AnswerRepository } from '../repositories/answerRepository';
import { PaginatedResult } from '../types/pagination';

// Options için tip tanımları
interface OptionWithChildren {
  optionText: string;
  children?: (string | { optionText: string })[];
}

type OptionInput = string | OptionWithChildren;

export class SurveyService {
  private surveyRepository: SurveyRepository;
  private questionRepository: QuestionRepository;
  private optionRepository: OptionRepository;
  private factoryRepository: FactoryRepository;
  private qrCodeService: QrCodeService;
  private mailService: MailService;
  private answerRepository: AnswerRepository;

  constructor() {
    this.surveyRepository = new SurveyRepository('');
    this.questionRepository = new QuestionRepository('');
    this.optionRepository = new OptionRepository('');
    this.factoryRepository = new FactoryRepository('');
    this.qrCodeService = new QrCodeService();
    this.mailService = new MailService();
    this.answerRepository = new AnswerRepository('');
  }

  // Yeni anket oluşturma
  async createSurvey(title: string, factoryId: number, email: string): Promise<Survey | any | Error> {
    const surveyRepository = new SurveyRepository(factoryId.toString());
    const factoryRepository = new FactoryRepository(factoryId.toString());
    
    // Önce factory'nin var olup olmadığını kontrol et
    let factory = await factoryRepository.getFactoryById(factoryId);
    
    // Factory yoksa oluştur
    if (!factory) {
      factory = await factoryRepository.createFactory({
        id: factoryId,
        name: `Factory ${factoryId}`,
        image: ""
      });
    }
    
    const survey = new Survey();
    survey.title = title;
    survey.factory = { id: factoryId } as any; // Fabrikaya ait ID
    
    const createdSurvey = await surveyRepository.save(survey);

    try {
      const qrCode = await this.qrCodeService.createSurvey(factoryId.toString(), `https://www.google.com/${createdSurvey.id}`, createdSurvey.id.toString());
      if(qrCode) {
        // Email göndermeyi dene ama hata olursa survey oluşturmayı engellemeyesin
        try {
          await this.mailService.sendMail(email, qrCode.qrCodeImage);
          console.log('Email sent successfully for survey:', createdSurvey.id);
        } catch (emailError) {
          console.warn('Failed to send email for survey creation, but survey was created successfully:', emailError);
        }
      } else {
        console.warn('QR code generation failed, but survey was created successfully');
      }
    } catch (qrError) {
      console.warn('QR code creation failed, but survey was created successfully:', qrError);
    }
    
    return createdSurvey;
  }

  // Tüm anketleri listeleme
  async getAllSurveys(factoryId: string): Promise<Survey[]> {
    const surveyRepository = new SurveyRepository(factoryId);
    const result = await surveyRepository.findAll({ factory: { id: Number(factoryId) } } as any);
    return Array.isArray(result) ? result : result.data;
  }

  // ID'ye göre bir anketi bulma
  async getSurveyById(factoryId: string, id: number): Promise<Survey | null> {
    const surveyRepository = new SurveyRepository(factoryId);
    return await surveyRepository.getSurveyById(id);
  }

  async getSurveyByFactoryId(factoryId: string): Promise<Survey[]> {
    const surveyRepository = new SurveyRepository(factoryId);
    const result = await surveyRepository.findAll({ factory: { id: Number(factoryId) } } as any);
    return Array.isArray(result) ? result : result.data;
  }

  async addMultipleQuestionToSurvey(factoryId: string, surveyId: number, questionsData: (Partial<Question> & { options?: OptionInput[] })[]): Promise<Survey> {
    const surveyRepository = new SurveyRepository(factoryId);
    const survey = await surveyRepository.findById(surveyId);
    if (!survey) {
      throw new Error('Survey not found');
    }
    
    // Her soruyu tek tek ekle (parent-child options destekli)
    for (const questionData of questionsData) {
      await this.addQuestionToSurvey(factoryId, surveyId, questionData);
    }
    
    // Güncellenmiş survey'i questions ile birlikte döndür
    const updatedSurvey = await surveyRepository.getSurveyById(surveyId);
    return updatedSurvey || survey;
  }

  async addQuestionToSurvey(factoryId: string, surveyId: number, questionData: Partial<Question> & { options?: OptionInput[] }): Promise<Question> {
    const surveyRepository = new SurveyRepository(factoryId);
    const questionRepository = new QuestionRepository(factoryId);
    const factoryRepository = new FactoryRepository(factoryId);
    const optionRepository = new OptionRepository(factoryId);
    
    const survey = await surveyRepository.findById(surveyId);
    if (!survey) {
      throw new Error('Survey not found');
    }
        
    // Options'ı ayrı tut, Question nesnesine atama
    const { options, ...questionFields } = questionData;
    
    // 1. Önce Question'ı tek başına kaydet
    const question = new Question();
    Object.assign(question, questionFields);
    
    // Numeric tipinde defaultAnswer boş ise "0" ata
    if (question.type === 'numeric' && (!question.defaultAnswer || (typeof question.defaultAnswer === 'string' && question.defaultAnswer.trim() === ''))) {
      question.defaultAnswer = "0";
    }
    
    question.survey = { id: surveyId } as any; // Sadece survey ID referansı
    
    const savedQuestion = await questionRepository.save(question);
    
    // 2. Options varsa ve soru tipi çoktan seçmeli ya da açılır liste ise, kaydet
    if (options && Array.isArray(options) && options.length > 0 && 
        (savedQuestion.type === 'multiple_choice' || savedQuestion.type === 'dropdown')) {
      try {
        for (const optionData of options) {
          // String array mi yoksa object array mi kontrol et
          if (typeof optionData === 'string') {
            // Basit string option
            const option = new Option();
            option.optionText = optionData;
            option.question = { id: savedQuestion.id } as any;
            option.parentId = null;
            option.children = null;
            
            await optionRepository.save(option);
          } else if (optionData && typeof optionData === 'object') {
            // Object option - children olup olmadığını kontrol et
            if (optionData.children && Array.isArray(optionData.children)) {
              // Parent-child ilişkisi olan option
              
              // 1. Parent option'ı oluştur
              const parentOption = new Option();
              parentOption.optionText = optionData.optionText;
              parentOption.question = { id: savedQuestion.id } as any;
              parentOption.parentId = null;
              parentOption.children = []; // Başlangıçta boş, sonra güncellenecek
              
              const savedParent = await optionRepository.save(parentOption);
              
              // 2. Child options'ları oluştur
              const childIds = [];
              for (const childText of optionData.children) {
                const childOption = new Option();
                childOption.optionText = typeof childText === 'string' ? childText : childText.optionText;
                childOption.question = { id: savedQuestion.id } as any;
                childOption.parentId = savedParent.id;
                childOption.children = null;
                
                const savedChild = await optionRepository.save(childOption);
                childIds.push(savedChild.id);
              }
              
              // 3. Parent'ın children listesini güncelle
              if (childIds.length > 0) {
                await optionRepository.update(savedParent.id, { children: childIds });
              }
            } else {
              // Children olmayan normal object option
              const option = new Option();
              option.optionText = optionData.optionText;
              option.question = { id: savedQuestion.id } as any;
              option.parentId = null;
              option.children = null;
              
              await optionRepository.save(option);
            }
          }
        }
      } catch (error: any) {
        console.error("Options kaydetme hatası:", error.message);
        // Options hata verirse devam et, en azından question kaydedildi
      }
    }
    
    // 3. Eklenen question'ı options ile birlikte getir ve döndür
    const finalQuestion = await questionRepository.findById(savedQuestion.id, { 
      options: true 
    });
    
    return finalQuestion || savedQuestion;
  }

  async addOptionToQuestion(factoryId: string, questionId: number, optionData: Partial<Option>): Promise<Question> {
    const questionRepository = new QuestionRepository(factoryId);
    const optionRepository = new OptionRepository(factoryId);
    
    const question = await questionRepository.findById(questionId);
    if (!question) {
      throw new Error('Question not found');
    }
    
    const option = new Option();
    Object.assign(option, optionData);
    option.question = { id: questionId } as any;
    
    // Option'ı kaydet
    await optionRepository.save(option);
    
    // Güncellenmiş question'ı option'larıyla birlikte döndür
    const updatedQuestion = await questionRepository.findById(questionId, { options: true });
    return updatedQuestion || question;
  }

  async deleteSurvey(factoryId: string, id: number): Promise<void> {
    const surveyRepository = new SurveyRepository(factoryId);
    await surveyRepository.delete(id);
  }

  async softDeleteSurvey(factoryId: string, id: number): Promise<void> {
    const surveyRepository = new SurveyRepository(factoryId);
    console.log(`Soft deleting survey ${id} - setting isActive = false`);
    await surveyRepository.update(id, { isActive: false });
  }

  async getQuestionById(factoryId: string, questionId: number): Promise<Question | Error> {
    const questionRepository = new QuestionRepository(factoryId);
    const question = await questionRepository.findById(questionId);
    if (!question) {
      return new Error('Question not found');
    }
    return question;
  }

  async deleteQuestion(factoryId: string, questionId: number): Promise<void> {
    const questionRepository = new QuestionRepository(factoryId);
    const answerRepository = new AnswerRepository(factoryId);
    
    // Önce question'a ait answer'ları kontrol et
    const result = await answerRepository.findAll({ question: { id: questionId } } as any);
    const answers = Array.isArray(result) ? result : result.data;
    
    if (answers && answers.length > 0) {
      throw new Error(`Bu soru silinemez. Cevaplar mevcut. Önce cevapları silmeniz gerekiyor.`);
    }
    
    // Answer yoksa question'ı sil
    await questionRepository.delete(questionId);
  }

  async softDeleteQuestion(factoryId: string, questionId: number): Promise<void> {
    const questionRepository = new QuestionRepository(factoryId);
    console.log(`Soft deleting question ${questionId} - setting isActive = false`);
    await questionRepository.update(questionId, { isActive: false });
  }

  async getOptionById(factoryId: string, optionId: number): Promise<Option | Error> {
    const optionRepository = new OptionRepository(factoryId);
    const option = await optionRepository.findById(optionId);
    if (!option) {
      return new Error('Option not found');
    }
    return option;
  }

  async deleteOption(factoryId: string, optionId: number): Promise<void> {
    const optionRepository = new OptionRepository(factoryId);
    const answerRepository = new AnswerRepository(factoryId);
    
    // Önce option'a ait answer'ları kontrol et
    const result = await answerRepository.findAll({ option: { id: optionId } } as any);
    const answers = Array.isArray(result) ? result : result.data;
    
    if (answers && answers.length > 0) {
      throw new Error(`Bu seçenek silinemez. Cevaplar mevcut. Önce cevapları silmeniz gerekiyor.`);
    }
    
    // Answer yoksa option'ı sil
    await optionRepository.delete(optionId);
  }

  async softDeleteOption(factoryId: string, optionId: number): Promise<void> {
    const optionRepository = new OptionRepository(factoryId);
    console.log(`Soft deleting option ${optionId} - setting isActive = false`);
    await optionRepository.update(optionId, { isActive: false });
  }

  async getSurveyResponders(factoryId: string, surveyId: number): Promise<any[]> {
    const surveyRepository = new SurveyRepository(factoryId);
    return await surveyRepository.getSurveyResponders(surveyId);
  }

  async getUserSurveyAnswers(factoryId: string, surveyId: number, userId: number): Promise<any[]> {
    const surveyRepository = new SurveyRepository(factoryId);
    return await surveyRepository.getUserSurveyAnswers(surveyId, userId);
  }

  async deleteUserSurveyAnswers(factoryId: string, surveyId: number, userId: number): Promise<void> {
    const surveyRepository = new SurveyRepository(factoryId);
    await surveyRepository.deleteUserSurveyAnswers(surveyId, userId);
  }

  async deleteUserQuestionAnswer(factoryId: string, questionId: number, userId: number): Promise<void> {
    const surveyRepository = new SurveyRepository(factoryId);
    await surveyRepository.deleteUserQuestionAnswer(questionId, userId);
  }

  async softDeleteUserSurveyAnswers(factoryId: string, surveyId: number, userId: number): Promise<void> {
    const answerRepository = new AnswerRepository(factoryId);
    console.log(`Soft deleting user survey answers for survey ${surveyId}, user ${userId} - setting isActive = false`);
    const result = await answerRepository.findAll({ user: { id: userId }, question: { survey: { id: surveyId } } } as any);
    const answers = Array.isArray(result) ? result : result.data;
    
    for (const answer of answers) {
      await answerRepository.update(answer.id, { isActive: false });
    }
  }

  async softDeleteUserQuestionAnswer(factoryId: string, questionId: number, userId: number): Promise<void> {
    const answerRepository = new AnswerRepository(factoryId);
    console.log(`Soft deleting user question answer for question ${questionId}, user ${userId} - setting isActive = false`);
    const result = await answerRepository.findAll({ user: { id: userId }, question: { id: questionId } } as any);
    const answers = Array.isArray(result) ? result : result.data;
    
    for (const answer of answers) {
      await answerRepository.update(answer.id, { isActive: false });
    }
  }

  async updateSurveyTitle(factoryId: string, id: number, title: string): Promise<Survey> {
    const surveyRepository = new SurveyRepository(factoryId);
    const survey = await surveyRepository.findById(id);
    if (!survey) {
      throw new Error('Survey not found');
    }
    survey.title = title;
    return await surveyRepository.save(survey);
  }

  async updateQuestion(factoryId: string, questionId: number, questionData: Partial<Question>): Promise<Question> {
    const questionRepository = new QuestionRepository(factoryId);
    const optionRepository = new OptionRepository(factoryId);
    
    const question = await questionRepository.findById(questionId);
    if (!question) {
      throw new Error('Question not found');
    }
    
    // Options'ı ayrı tut, Question nesnesine atama
    const { options, ...questionFields } = questionData;
    
    // Question field'larını güncelle
    Object.assign(question, questionFields);
    
    // Numeric tipinde defaultAnswer boş ise "0" ata
    if (question.type === 'numeric' && (!question.defaultAnswer || (typeof question.defaultAnswer === 'string' && question.defaultAnswer.trim() === ''))) {
      question.defaultAnswer = "0";
    }
    
    const updatedQuestion = await questionRepository.save(question);
    
    // Eğer options array'i geliyorsa ve question tipi çoktan seçmeli ya da açılır liste ise, option'ları güncelle
    if (options && Array.isArray(options) && 
        (updatedQuestion.type === 'multiple_choice' || updatedQuestion.type === 'dropdown')) {
      try {
        // Mevcut option'ları getir
        const existingOptions = await optionRepository.findAll({ question: { id: questionId } } as any);
        const existingOptionsArray = Array.isArray(existingOptions) ? existingOptions : existingOptions.data;
        
        const newOptionsCount = options.length;
        const existingOptionsCount = existingOptionsArray.length;
        
        // Minimum sayı kadar update yap
        const minCount = Math.min(newOptionsCount, existingOptionsCount);
        
        // Mevcut option'ları update et
        for (let i = 0; i < minCount; i++) {
          const existingOption = existingOptionsArray[i];
          const optionData = options[i];
          const newOptionText = typeof optionData === 'string' ? optionData : (optionData as any).optionText;
          
          if (existingOption.optionText !== newOptionText) {
            existingOption.optionText = newOptionText;
            await optionRepository.save(existingOption);
          }
        }
        
        // Eğer yeni option sayısı daha fazlaysa, fazla olanları ekle
        if (newOptionsCount > existingOptionsCount) {
          for (let i = existingOptionsCount; i < newOptionsCount; i++) {
            const option = new Option();
            const optionData = options[i];
            option.optionText = typeof optionData === 'string' ? optionData : (optionData as any).optionText;
            option.question = { id: questionId } as any;
            await optionRepository.save(option);
          }
        }
        
        // Eğer eski option sayısı daha fazlaysa, fazla olanları sil
        if (existingOptionsCount > newOptionsCount) {
          for (let i = newOptionsCount; i < existingOptionsCount; i++) {
            await optionRepository.delete(existingOptionsArray[i].id);
          }
        }
        
      } catch (error: any) {
        console.error("Options güncelleme hatası:", error.message);
      }
    }
    
    // Güncellenmiş question'ı option'larıyla birlikte döndür
    const finalQuestion = await questionRepository.findById(questionId, { options: true });
    return finalQuestion || updatedQuestion;
  }

  // Parent-child option işlemleri
  async addChildOption(factoryId: string, parentOptionId: number, childOptionData: { optionText: string }): Promise<Option> {
    const optionRepository = new OptionRepository(factoryId);
    return await optionRepository.addChildOption(parentOptionId, childOptionData);
  }

  async getChildOptions(factoryId: string, parentOptionId: number): Promise<Option[]> {
    const optionRepository = new OptionRepository(factoryId);
    return await optionRepository.getChildOptions(parentOptionId);
  }

  async getParentOption(factoryId: string, childOptionId: number): Promise<Option | null> {
    const optionRepository = new OptionRepository(factoryId);
    return await optionRepository.getParentOption(childOptionId);
  }

  async removeChildOption(factoryId: string, childOptionId: number): Promise<boolean> {
    const optionRepository = new OptionRepository(factoryId);
    return await optionRepository.removeChildOption(childOptionId);
  }

  async getOptionsWithChildren(factoryId: string, questionId: number): Promise<Option[]> {
    const optionRepository = new OptionRepository(factoryId);
    return await optionRepository.getOptionsWithChildren(questionId);
  }

  async updateOptionHierarchy(factoryId: string, questionId: number, hierarchyData: any[]): Promise<Question> {
    const questionRepository = new QuestionRepository(factoryId);
    const optionRepository = new OptionRepository(factoryId);
    
    // Mevcut tüm options'ları sil
    await optionRepository.deleteOptionsByQuestionId(questionId);
    
    // Yeni hierarchy'yi kaydet
    const savedOptions = [];
    
    for (const parentData of hierarchyData) {
      // Parent option'ı kaydet
      const parentOption = new Option();
      parentOption.optionText = parentData.optionText;
      parentOption.question = { id: questionId } as any;
      parentOption.parentId = null;
      parentOption.children = [];
      
      const savedParent = await optionRepository.save(parentOption);
      savedOptions.push(savedParent);
      
      // Child options'ları kaydet
      if (parentData.children && Array.isArray(parentData.children)) {
        const childIds = [];
        
        for (const childData of parentData.children) {
          const childOption = new Option();
          childOption.optionText = typeof childData === 'string' ? childData : childData.optionText;
          childOption.question = { id: questionId } as any;
          childOption.parentId = savedParent.id;
          childOption.children = null;
          
          const savedChild = await optionRepository.save(childOption);
          childIds.push(savedChild.id);
          savedOptions.push(savedChild);
        }
        
        // Parent'ın children listesini güncelle
        if (childIds.length > 0) {
          await optionRepository.update(savedParent.id, { children: childIds });
        }
      }
    }
    
    // Güncellenmiş question'ı döndür
    const updatedQuestion = await questionRepository.findById(questionId, { options: true });
    if (!updatedQuestion) {
      throw new Error('Question not found after update');
    }
    
    return updatedQuestion;
  }
}

