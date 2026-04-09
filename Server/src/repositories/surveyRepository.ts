import { Repository, FindOptionsRelations } from 'typeorm';
import { Survey } from '../entities/surveyEntity';
import { Question } from '../entities/questionsEntity';
import { Option } from '../entities/optionsEntity';
import { BaseRepository } from './baseRepository';
import { AppDataSource } from '../utils/data-source';
import { surveyTableMappingUtil } from '../utils/surveyTableMappingUtil';
import { AnswerRepository } from './answerRepository';
import { WasteRepository } from './wasteRepository';
import { ProductionRepository } from './productionRepository';
import { DefectRepository } from './defectRepository';
import { OptionRepository } from './optionRepository';

export class SurveyRepository extends BaseRepository<Survey> {
  protected entity = Survey;
  private questionRepository: Repository<Question>;
  private optionRepository: Repository<Option>;

  constructor(factoryId: string) {
    super(factoryId);
    this.questionRepository = AppDataSource.getRepository(Question);
    this.optionRepository = AppDataSource.getRepository(Option);
  }

  async findQuestionById(id: number): Promise<Question | null> {
    return await this.questionRepository.findOne({
      where: { id },
      relations: ['options', 'answers']
    });
  }

  async saveQuestion(question: Question): Promise<Question> {
    return await this.questionRepository.save(question);
  }

  async deleteQuestion(id: number): Promise<void> {
    await this.questionRepository.delete(id);
  }

  async deleteOption(id: number): Promise<void> {
    await this.optionRepository.delete(id);
  }

  async getSurveyResponders(surveyId: number): Promise<any[]> {
    try {
      // First check if this survey has a specialized table
      const shouldRedirect = surveyTableMappingUtil.shouldRedirectToSpecialTable(surveyId);
      const targetTable = surveyTableMappingUtil.getTargetTable(surveyId);
      
      if (shouldRedirect && targetTable !== 'answer') {
        console.log(`Survey ${surveyId} should check responders in specialized table: ${targetTable}`);
        
        // Get detailed responders from specialized table
        const specializedResponders = await this.getDetailedRespondersFromSpecializedTable(surveyId, targetTable);
        
        if (specializedResponders && specializedResponders.length > 0) {
          console.log(`Found ${specializedResponders.length} detailed responders in specialized table ${targetTable}`);
          return specializedResponders;
        }
        
        console.log(`No responders found in specialized table ${targetTable}, checking general answer table`);
      }
      
      // Fallback to general answer table
      const repository = await this.getRepository();
      const result = await repository.createQueryBuilder('survey')
        .leftJoin('survey.answers', 'answers')
        .leftJoin('answers.question', 'question') 
        .leftJoin('answers.option', 'option')
        .select([
          'DISTINCT answers.userId as userId',
          'COUNT(answers.id) as answerCount',
          'MAX(answers.createDate) as lastAnswerDate'
        ])
        .where('survey.id = :surveyId', { surveyId })
        .andWhere('answers.userId IS NOT NULL')
        .groupBy('answers.userId')
        .getRawMany();
      
      // Get detailed answers for each responder
      const detailedResponders = [];
      for (const responder of result) {
        const userAnswers = await this.getUserDetailedAnswers(surveyId, responder.userId);
        detailedResponders.push({
          id: responder.userId,
          answerCount: parseInt(responder.answerCount),
          lastAnswerDate: responder.lastAnswerDate,
          answers: userAnswers
        });
      }
      
      return detailedResponders;
    } catch (error: any) {
      console.error('Error fetching survey responders:', error);
      throw new Error(`Failed to fetch survey responders: ${error.message}`);
    }
  }

  private async getUserDetailedAnswers(surveyId: number, userId: number): Promise<any[]> {
    const repository = await this.getRepository();
    return await repository.createQueryBuilder('survey')
      .leftJoin('survey.questions', 'questions')
      .leftJoin('questions.answers', 'answers')
      .leftJoin('answers.option', 'option')
      .select([
        'questions.id as questionId',
        'questions.questionText as questionText',
        'questions.type as questionType',
        'questions.isActive as questionIsActive',
        'answers.id as answerId',
        'answers.answerText as answerText',
        'answers.createDate as answerDate',
        'answers.isActive as answerIsActive',
        'option.id as optionId',
        'option.optionText as optionText',
        'option.isActive as optionIsActive'
      ])
      .where('survey.id = :surveyId', { surveyId })
      .andWhere('answers.userId = :userId', { userId })
      .orderBy('questions.id', 'ASC')
      .getRawMany();
  }

  private async getDetailedRespondersFromSpecializedTable(surveyId: number, targetTable: string): Promise<any[]> {
    try {
      const factoryId = this.factoryId;
      
      switch (targetTable) {
        case 'waste':
          return await this.getDetailedWasteResponders(factoryId, surveyId);
        case 'production':
          return await this.getDetailedProductionResponders(factoryId, surveyId);
        case 'defect':
          return await this.getDetailedDefectResponders(factoryId, surveyId);
        default:
          console.warn(`Unknown specialized table: ${targetTable}`);
          return [];
      }
    } catch (error: any) {
      console.error(`Error fetching detailed responders from specialized table ${targetTable}:`, error);
      return [];
    }
  }

  private async getDetailedWasteResponders(factoryId: string, surveyId: number): Promise<any[]> {
    try {
      const wasteRepository = new WasteRepository(factoryId);
      const wasteRecords = await wasteRepository.getAllWasteWithOptions();
      const records = Array.isArray(wasteRecords) ? wasteRecords : [];
      
      if (!records || records.length === 0) {
        return [];
      }

      // Group by userId and get summary data only (no detailed answers)
      const responderMap = new Map();
      
      for (const wasteRecord of records) {
        const userId = wasteRecord.userId;
        
        if (!responderMap.has(userId)) {
          responderMap.set(userId, {
            id: userId,
            answerCount: 0,
            lastAnswerDate: wasteRecord.createDate
          });
        }

        const responder = responderMap.get(userId);
        
        // Update last answer date
        if (new Date(wasteRecord.createDate) > new Date(responder.lastAnswerDate)) {
          responder.lastAnswerDate = wasteRecord.createDate;
        }

        // Count answers (6 fields per waste record based on mapping)
        const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
        if (fieldMapping) {
          responder.answerCount += Object.keys(fieldMapping).length;
        }
      }

      return Array.from(responderMap.values());
    } catch (error: any) {
      console.error('Error fetching detailed waste responders:', error);
      return [];
    }
  }

  private async getDetailedProductionResponders(factoryId: string, surveyId: number): Promise<any[]> {
    try {
      const productionRepository = new ProductionRepository(factoryId);
      const productionRecords = await productionRepository.getAllProductionWithOptions();
      const records = Array.isArray(productionRecords) ? productionRecords : [];
      
      if (!records || records.length === 0) {
        return [];
      }

      // Group by userId and get summary data only (no detailed answers)
      const responderMap = new Map();
      
      for (const productionRecord of records) {
        const userId = productionRecord.userId;
        
        if (!responderMap.has(userId)) {
          responderMap.set(userId, {
            id: userId,
            answerCount: 0,
            lastAnswerDate: productionRecord.createDate
          });
        }

        const responder = responderMap.get(userId);
        
        // Update last answer date
        if (new Date(productionRecord.createDate) > new Date(responder.lastAnswerDate)) {
          responder.lastAnswerDate = productionRecord.createDate;
        }

        // Count answers (4 fields per production record based on mapping)
        const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
        if (fieldMapping) {
          responder.answerCount += Object.keys(fieldMapping).length;
        }
      }

      return Array.from(responderMap.values());
    } catch (error: any) {
      console.error('Error fetching detailed production responders:', error);
      return [];
    }
  }

  private async getDetailedDefectResponders(factoryId: string, surveyId: number): Promise<any[]> {
    try {
      const defectRepository = new DefectRepository(factoryId);
      const defectRecords = await defectRepository.getAllDefectsWithOptions();
      const records = Array.isArray(defectRecords) ? defectRecords : [];
      
      if (!records || records.length === 0) {
        return [];
      }

      // Group by userId and get summary data only (no detailed answers)
      const responderMap = new Map();
      
      for (const defectRecord of records) {
        const userId = defectRecord.userId;
        
        if (!responderMap.has(userId)) {
          responderMap.set(userId, {
            id: userId,
            answerCount: 0,
            lastAnswerDate: defectRecord.createDate
          });
        }

        const responder = responderMap.get(userId);
        
        // Update last answer date
        if (new Date(defectRecord.createDate) > new Date(responder.lastAnswerDate)) {
          responder.lastAnswerDate = defectRecord.createDate;
        }

        // Count answers based on field mapping
        const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
        if (fieldMapping) {
          responder.answerCount += Object.keys(fieldMapping).length;
        }
      }

      return Array.from(responderMap.values());
    } catch (error: any) {
      console.error('Error fetching detailed defect responders:', error);
      return [];
    }
  }

  private mapFieldTypeToQuestionType(fieldType: string): string {
    switch (fieldType) {
      case 'option':
        return 'multiple_choice';
      case 'numeric':
        return 'numeric';
      case 'datetime':
        return 'datetime';
      case 'text':
        return 'text';
      default:
        return 'text';
    }
  }

  private async getOptionText(factoryId: string, optionId: number): Promise<string> {
    try {
      const optionRepository = new OptionRepository(factoryId);
      const option = await optionRepository.findById(optionId);
      return option ? option.optionText : `Option ${optionId}`;
    } catch (error) {
      console.error('Error fetching option text:', error);
      return `Option ${optionId}`;
    }
  }

  async getUserSurveyAnswers(surveyId: number, userId: number): Promise<any[]> {
    try {
      // First check if this survey has a specialized table
      const shouldRedirect = surveyTableMappingUtil.shouldRedirectToSpecialTable(surveyId);
      const targetTable = surveyTableMappingUtil.getTargetTable(surveyId);
      
      if (shouldRedirect && targetTable !== 'answer') {
        console.log(`Survey ${surveyId} should be checked in specialized table: ${targetTable}`);
        
        // Use AnswerRepository to get answers from specialized table
        const answerRepository = new AnswerRepository(this.factoryId);
        const specializedAnswers = await answerRepository.getUserSurveyAnswers(userId, surveyId);
        
        if (specializedAnswers && specializedAnswers.length > 0) {
          console.log(`Found ${specializedAnswers.length} answers in specialized table ${targetTable}`);
          return specializedAnswers;
        }
        
        console.log(`No answers found in specialized table ${targetTable}, checking general answer table`);
      }
      
      // Fallback to general answer table
      const repository = await this.getRepository();
      return repository.createQueryBuilder('survey')
        .leftJoinAndSelect('survey.answers', 'answers')
        .where('survey.id = :surveyId', { surveyId })
        .andWhere('answers.userId = :userId', { userId })
        .getMany();
    } catch (error: any) {
      console.error('Error fetching user survey answers:', error);
      throw new Error(`Failed to fetch user survey answers: ${error.message}`);
    }
  }

  async deleteUserSurveyAnswers(surveyId: number, userId: number): Promise<void> {
    const repository = await this.getRepository();
    await repository.createQueryBuilder()
      .delete()
      .from('answer')
      .where('surveyId = :surveyId', { surveyId })
      .andWhere('userId = :userId', { userId })
      .execute();
  }

  async deleteUserQuestionAnswer(questionId: number, userId: number): Promise<void> {
    const repository = await this.getRepository();
    await repository.createQueryBuilder()
      .delete()
      .from('answer')
      .where('questionId = :questionId', { questionId })
      .andWhere('userId = :userId', { userId })
      .execute();
  }

  async findByFactory(factoryId: number) {
    return this.findAll(
      { factory: { id: factoryId } } as any,
      { questions: { options: true } }
    );
  }

  async getAllSurveys(sortBy: string = 'createDate', sortOrder: 'ASC' | 'DESC' = 'DESC') {
    try {
      return this.findAll(
        undefined,
        { factory: true, questions: { options: true } },
        { [sortBy]: sortOrder } as any
      );
    } catch (error) {
      console.log("errr", error);
      return [];
    }
  }

  async getSurveyById(id: number, getConstants?: boolean) {
    const survey = await this.findById(id, { factory: true, questions: { options: true } });
    if (!survey) return null;

    if (getConstants !== undefined) {
      survey.questions = survey.questions.filter(q => q.isConstant === getConstants);
    }

    return survey;
  }

  async getSurveyByFactoryId(factoryId: number, sortBy: string = 'createDate', sortOrder: 'ASC' | 'DESC' = 'DESC') {
    try {
      const repository = await this.getRepository();
      if (sortBy === 'title') {
        return repository.createQueryBuilder('survey')
          .leftJoinAndSelect('survey.factory', 'factory')
          .leftJoinAndSelect('survey.questions', 'questions')
          .leftJoinAndSelect('questions.options', 'options')
          .where('factory.id = :factoryId', { factoryId })
          .orderBy(`LOWER(survey.${sortBy})`, sortOrder)
          .getMany();
      } else {
        return this.findAll(
          { factory: { id: factoryId } } as any,
          { factory: true, questions: { options: true } },
          { [sortBy]: sortOrder } as any
        );
      }
    } catch (error) {
      console.error('Error getting surveys by factory ID:', error);
      return [];
    }
  }

  async updateSurveyTitle(id: number, title: string) {
    try {
      const survey = await this.findById(id);
      if (!survey) {
        return null;
      }

      survey.title = title;
      return await this.save(survey);
    } catch (error) {
      console.error('Error updating survey title:', error);
      throw error;
    }
  }

  async getQuestionAnswers(surveyId: number, questionId: number): Promise<any[]> {
    try {
      // First check if this survey has a specialized table
      const shouldRedirect = surveyTableMappingUtil.shouldRedirectToSpecialTable(surveyId);
      const targetTable = surveyTableMappingUtil.getTargetTable(surveyId);
      
      if (shouldRedirect && targetTable !== 'answer') {
        console.log(`Survey ${surveyId} should check question answers in specialized table: ${targetTable}`);
        
        // Get question answers from specialized table
        const specializedAnswers = await this.getQuestionAnswersFromSpecializedTable(surveyId, questionId, targetTable);
        
        if (specializedAnswers && specializedAnswers.length > 0) {
          console.log(`Found ${specializedAnswers.length} answers for question ${questionId} in specialized table ${targetTable}`);
          return specializedAnswers;
        }
        
        console.log(`No answers found for question ${questionId} in specialized table ${targetTable}, checking general answer table`);
      }
      
      // Fallback to general answer table
      const repository = await this.getRepository();
      const answers = await repository.createQueryBuilder('survey')
        .leftJoin('survey.questions', 'questions')
        .leftJoin('questions.answers', 'answers')
        .leftJoin('answers.option', 'option')
        .select([
          'answers.id as answerId',
          'answers.answerText as answerText',
          'answers.createDate as answerDate',
          'answers.userId as userId',
          'answers.isActive as answerIsActive',
          'questions.id as questionId',
          'questions.questionText as questionText',
          'questions.type as questionType',
          'questions.isActive as questionIsActive',
          'option.id as optionId',
          'option.optionText as optionText',
          'option.isActive as optionIsActive'
        ])
        .where('survey.id = :surveyId', { surveyId })
        .andWhere('questions.id = :questionId', { questionId })
        .orderBy('answers.createDate', 'DESC')
        .getRawMany();
      
      // Transform the raw results to the expected format
      return answers.map(answer => ({
        id: answer.answerId,
        answerText: answer.answerText,
        createDate: answer.answerDate,
        userId: answer.userId,
        userName: `User ${answer.userId}`,
        userEmail: '',
        questionId: answer.questionId,
        questionText: answer.questionText,
        questionType: answer.questionType,
        optionId: answer.optionId,
        optionText: answer.optionText,
        question: {
          id: answer.questionId,
          questionText: answer.questionText,
          type: answer.questionType
        },
        option: answer.optionId ? {
          id: answer.optionId,
          optionText: answer.optionText
        } : null
      }));
    } catch (error: any) {
      console.error('Error fetching question answers:', error);
      throw new Error(`Failed to fetch question answers: ${error.message}`);
    }
  }

  private async getQuestionAnswersFromSpecializedTable(surveyId: number, questionId: number, targetTable: string): Promise<any[]> {
    try {
      const factoryId = this.factoryId;
      
      switch (targetTable) {
        case 'waste':
          return await this.getWasteQuestionAnswers(factoryId, surveyId, questionId);
        case 'production':
          return await this.getProductionQuestionAnswers(factoryId, surveyId, questionId);
        case 'defect':
          return await this.getDefectQuestionAnswers(factoryId, surveyId, questionId);
        default:
          console.warn(`Unknown specialized table: ${targetTable}`);
          return [];
      }
    } catch (error: any) {
      console.error(`Error fetching question answers from specialized table ${targetTable}:`, error);
      return [];
    }
  }

  private async getWasteQuestionAnswers(factoryId: string, surveyId: number, questionId: number): Promise<any[]> {
    try {
      const wasteRepository = new WasteRepository(factoryId);
      const wasteRecords = await wasteRepository.getAllWasteWithOptions();
      const records = Array.isArray(wasteRecords) ? wasteRecords : [];
      
      if (!records || records.length === 0) {
        return [];
      }

      const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
      if (!fieldMapping) {
        return [];
      }

      const answers = [];
      
      for (const wasteRecord of records) {
        // Find the field that corresponds to this question
        for (const [fieldName, fieldConfig] of Object.entries(fieldMapping)) {
          if (fieldConfig.questionId === questionId) {
            const value = (wasteRecord as any)[fieldName];
            
            if (value !== undefined && value !== null) {
              const answer = {
                id: `waste_${wasteRecord.id}_${questionId}`,
                answerText: fieldConfig.type === 'option' ? '' : String(value),
                createDate: wasteRecord.createDate,
                userId: wasteRecord.userId,
                userName: `User ${wasteRecord.userId}`,
                userEmail: '',
                questionId: questionId,
                questionText: fieldConfig.description,
                questionType: this.mapFieldTypeToQuestionType(fieldConfig.type),
                optionId: fieldConfig.type === 'option' ? value : null,
                optionText: fieldConfig.type === 'option' ? await this.getOptionText(factoryId, value) : null,
                question: {
                  id: questionId,
                  questionText: fieldConfig.description,
                  type: this.mapFieldTypeToQuestionType(fieldConfig.type)
                },
                option: fieldConfig.type === 'option' ? {
                  id: value,
                  optionText: await this.getOptionText(factoryId, value)
                } : null
              };
              answers.push(answer);
            }
            break; // Found the field for this question, no need to continue
          }
        }
      }

      return answers;
    } catch (error: any) {
      console.error('Error fetching waste question answers:', error);
      return [];
    }
  }

  private async getProductionQuestionAnswers(factoryId: string, surveyId: number, questionId: number): Promise<any[]> {
    try {
      const productionRepository = new ProductionRepository(factoryId);
      const productionRecords = await productionRepository.getAllProductionWithOptions();
      const records = Array.isArray(productionRecords) ? productionRecords : [];
      
      if (!records || records.length === 0) {
        return [];
      }

      const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
      if (!fieldMapping) {
        return [];
      }

      const answers = [];
      
      for (const productionRecord of records) {
        // Find the field that corresponds to this question
        for (const [fieldName, fieldConfig] of Object.entries(fieldMapping)) {
          if (fieldConfig.questionId === questionId) {
            const value = (productionRecord as any)[fieldName];
            
            if (value !== undefined && value !== null) {
              const answer = {
                id: `production_${productionRecord.id}_${questionId}`,
                answerText: fieldConfig.type === 'option' ? '' : String(value),
                createDate: productionRecord.createDate,
                userId: productionRecord.userId,
                userName: `User ${productionRecord.userId}`,
                userEmail: '',
                questionId: questionId,
                questionText: fieldConfig.description,
                questionType: this.mapFieldTypeToQuestionType(fieldConfig.type),
                optionId: fieldConfig.type === 'option' ? value : null,
                optionText: fieldConfig.type === 'option' ? await this.getOptionText(factoryId, value) : null,
                question: {
                  id: questionId,
                  questionText: fieldConfig.description,
                  type: this.mapFieldTypeToQuestionType(fieldConfig.type)
                },
                option: fieldConfig.type === 'option' ? {
                  id: value,
                  optionText: await this.getOptionText(factoryId, value)
                } : null
              };
              answers.push(answer);
            }
            break; // Found the field for this question, no need to continue
          }
        }
      }

      return answers;
    } catch (error: any) {
      console.error('Error fetching production question answers:', error);
      return [];
    }
  }

  private async getDefectQuestionAnswers(factoryId: string, surveyId: number, questionId: number): Promise<any[]> {
    try {
      const defectRepository = new DefectRepository(factoryId);
      const defectRecords = await defectRepository.getAllDefectsWithOptions();
      const records = Array.isArray(defectRecords) ? defectRecords : [];
      
      if (!records || records.length === 0) {
        return [];
      }

      const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
      if (!fieldMapping) {
        return [];
      }

      const answers = [];
      
      for (const defectRecord of records) {
        // Find the field that corresponds to this question
        for (const [fieldName, fieldConfig] of Object.entries(fieldMapping)) {
          if (fieldConfig.questionId === questionId) {
            const value = (defectRecord as any)[fieldName];
            
            if (value !== undefined && value !== null) {
              const answer = {
                id: `defect_${defectRecord.id}_${questionId}`,
                answerText: fieldConfig.type === 'option' ? '' : String(value),
                createDate: defectRecord.createDate,
                userId: defectRecord.userId,
                userName: `User ${defectRecord.userId}`,
                userEmail: '',
                questionId: questionId,
                questionText: fieldConfig.description,
                questionType: this.mapFieldTypeToQuestionType(fieldConfig.type),
                optionId: fieldConfig.type === 'option' ? value : null,
                optionText: fieldConfig.type === 'option' ? await this.getOptionText(factoryId, value) : null,
                question: {
                  id: questionId,
                  questionText: fieldConfig.description,
                  type: this.mapFieldTypeToQuestionType(fieldConfig.type)
                },
                option: fieldConfig.type === 'option' ? {
                  id: value,
                  optionText: await this.getOptionText(factoryId, value)
                } : null
              };
              answers.push(answer);
            }
            break; // Found the field for this question, no need to continue
          }
        }
      }

      return answers;
    } catch (error: any) {
      console.error('Error fetching defect question answers:', error);
      return [];
    }
  }
}
