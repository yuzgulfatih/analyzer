import { Answer } from '../entities/answerEntity';
import { Waste } from '../entities/wasteEntity';
import { Production } from '../entities/productionEntity';
import { Defect } from '../entities/defectEntity';
import { AnswerRepository } from '../repositories/answerRepository';
import { WasteRepository } from '../repositories/wasteRepository';
import { ProductionRepository } from '../repositories/productionRepository';
import { DefectRepository } from '../repositories/defectRepository';
import { OptionRepository } from '../repositories/optionRepository';
import { surveyTableMappingUtil } from '../utils/surveyTableMappingUtil';
import { dayMapping } from '../utils/constants';

export class AnswerService {
  private answerRepository: AnswerRepository;

  constructor() {
    this.answerRepository = new AnswerRepository('');
  }

  // Tek bir cevap oluşturma (controller için) bu silinebilir
  async createAnswer(factoryId: string, answerData: any): Promise<Answer> {
    const answerRepository = new AnswerRepository(factoryId);
    const answer = new Answer();
    answer.userId = answerData.userId;
    answer.question = { id: answerData.questionId } as any;
    answer.optionId = answerData.optionId ? answerData.optionId : null;
    answer.answerText = answerData.answerText || "";
    answer.factoryId = factoryId;
    answer.machineId = answerData.machineId || null;
    console.log("answer",answer);
    return answerRepository.saveAnswer(answer);
  }

  // Ana submit fonksiyonu - JSON config'e göre yönlendirme yapar
  async submitAnswer(factoryId: string, answers: any): Promise<any> {
    const surveyId = answers.surveyId;
    
    if (!surveyId) {
      throw new Error('Survey ID is required');
    }

    console.log(`Processing submission for survey ID: ${surveyId}`);
    
    // JSON config'ten kontrolü yap
    const shouldRedirect = surveyTableMappingUtil.shouldRedirectToSpecialTable(surveyId);
    const targetTable = surveyTableMappingUtil.getTargetTable(surveyId);
    
    console.log(`Survey ${surveyId} should redirect: ${shouldRedirect}, target table: ${targetTable}`);

    if (shouldRedirect) {
      // Özel tablolara kaydet
      return await this.submitToSpecialTable(factoryId, answers, targetTable);
    } else {
      // Normal Answer tablosuna kaydet
      return await this.submitToAnswerTable(factoryId, answers);
    }
  }

  // Normal Answer tablosuna kaydetme (mevcut logic)
  private async submitToAnswerTable(factoryId: string, answers: any): Promise<Answer[]> {
    const answerRepository = new AnswerRepository(factoryId);
    const answerEntities = answers.answers.map((ans: any) => {
      const answer = new Answer();
      answer.userId = answers.userId;
      answer.surveyId = Number(answers.surveyId); // surveyId'yi set et
      answer.question = { id: ans.questionId } as any;
      answer.optionId = ans.optionId ? ans.optionId : null;
      answer.answerText = ans.answerText || "";
      answer.factoryId = factoryId;
      return answer;
    });
    
    console.log("Saving to Answer table:", answerEntities);
    return answerRepository.submitAnswer(answerEntities);
  }

  // Özel tablolara kaydetme (Waste, Production, Defect)
  private async submitToSpecialTable(factoryId: string, answers: any, targetTable: string): Promise<any> {
    const surveyId = answers.surveyId;
    const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
    
    if (!fieldMapping) {
      throw new Error(`No field mapping found for survey ${surveyId}`);
    }

    // Answer'ları field mapping'e göre dönüştür - surveyId'yi parametre olarak gönder
    const mappedData = this.mapAnswersToTableFields(answers.answers, fieldMapping, surveyId);
    mappedData.userId = answers.userId;

    switch (targetTable) {
      case 'waste':
        return await this.saveToWasteTable(factoryId, mappedData);
      case 'production':
        return await this.saveToProductionTable(factoryId, mappedData);
      case 'defect':
        return await this.saveToDefectTable(factoryId, mappedData);
      default:
        throw new Error(`Unknown target table: ${targetTable}`);
    }
  }

  // Answer'ları tablo alanlarına map etme
  private mapAnswersToTableFields(answers: any[], fieldMapping: any, surveyId: string): any {
    const mappedData: any = {};

    for (const answer of answers) {
      // Ana surveyId'yi kullan, her answer objesinde surveyId arama - number'a çevir
      const tableField = surveyTableMappingUtil.getTableFieldByQuestionId(
        Number(surveyId), 
        answer.questionId
      );

      if (tableField) {
        const fieldConfig = fieldMapping[tableField];
        
        // Veri tipine göre değeri dönüştür
        if (fieldConfig.type === 'option') {
          mappedData[tableField] = answer.optionId;
        } else if (fieldConfig.type === 'numeric') {
          const numericValue = parseFloat(answer.answerText) || 0;
          mappedData[tableField] = numericValue;
        } else if (fieldConfig.type === 'datetime') {
          const dateValue = answer.answerText ? new Date(answer.answerText) : new Date();
          mappedData[tableField] = dateValue;
        } else {
          mappedData[tableField] = answer.answerText;
        }
      } else {
        console.warn(`Warning: No table field mapping found for questionId ${answer.questionId}`);
      }
    }

    return mappedData;
  }

  // Field adlarının valid olup olmadığını kontrol etme
  private validateFieldsForTable(tableName: string, fields: string[]): string[] {
    const validFields: { [key: string]: string[] } = {
      'waste': ['customerNameId', 'productCodeId', 'wasteReasonId', 'wasteAmount', 'wasteDate', 'userId', 'notes'],
      'production': ['productionDataId', 'workOrderNumber', 'productionQuantity', 'userId', 'notes'],
      'defect': ['defectReasonId', 'defectNotificationTime', 'defectSolutionStartTime', 'defectCloseTime', 'defectTotalTime', 'userId', 'notes']
    };

    const tableValidFields = validFields[tableName];
    if (!tableValidFields) {
      throw new Error(`Invalid table name: ${tableName}`);
    }

    const invalidFields = fields.filter(field => !tableValidFields.includes(field));
    return invalidFields;
  }

  // Waste tablosuna kaydetme
  private async saveToWasteTable(factoryId: string, data: any): Promise<Waste> {
    const wasteRepository = new WasteRepository(factoryId);
    
    // Field validation
    const dataFields = Object.keys(data);
    const invalidFields = this.validateFieldsForTable('waste', dataFields);
    if (invalidFields.length > 0) {
      throw new Error(`Invalid field(s) for Waste table: ${invalidFields.join(', ')}`);
    }
    
    const waste = new Waste();
    waste.customerNameId = data.customerNameId;
    waste.productCodeId = data.productCodeId;
    waste.wasteReasonId = data.wasteReasonId;
    waste.wasteAmount = data.wasteAmount;
    // wasteDate'i düzgün handle et
    if (data.wasteDate && data.wasteDate !== '') {
      waste.wasteDate = new Date(data.wasteDate);
    } else {
      waste.wasteDate = new Date(); // Default to current date
    }
    waste.userId = data.userId;
    waste.notes = data.notes || null;

    return wasteRepository.createWaste(waste);
  }

  // Production tablosuna kaydetme
  private async saveToProductionTable(factoryId: string, data: any): Promise<Production> {
    const productionRepository = new ProductionRepository(factoryId);
    
    // Field validation
    const dataFields = Object.keys(data);
    const invalidFields = this.validateFieldsForTable('production', dataFields);
    if (invalidFields.length > 0) {
      throw new Error(`Invalid field(s) for Production table: ${invalidFields.join(', ')}`);
    }
    
    const production = new Production();
    production.productionDataId = data.productionDataId;
    production.workOrderNumber = data.workOrderNumber;
    production.productionQuantity = data.productionQuantity;
    production.userId = data.userId;
    production.notes = data.notes;

    console.log('Saving to Production table:', production);
    return productionRepository.createProduction(production);
  }

  // Defect tablosuna kaydetme
  private async saveToDefectTable(factoryId: string, data: any): Promise<Defect> {
    const defectRepository = new DefectRepository(factoryId);
    
    // Field validation
    const dataFields = Object.keys(data);
    const invalidFields = this.validateFieldsForTable('defect', dataFields);
    if (invalidFields.length > 0) {
      throw new Error(`Invalid field(s) for Defect table: ${invalidFields.join(', ')}`);
    }
    
    const defect = new Defect();
    defect.defectReasonId = data.defectReasonId;
    defect.defectNotificationTime = data.defectNotificationTime || new Date();
    defect.defectSolutionStartTime = data.defectSolutionStartTime;
    defect.defectCloseTime = data.defectCloseTime;
    defect.defectTotalTime = data.defectTotalTime;
    defect.userId = data.userId;
    defect.notes = data.notes;

    // Eğer defectTotalTime hesaplanmamışsa, otomatik hesapla
    if (!defect.defectTotalTime && defect.defectCloseTime && defect.defectNotificationTime) {
      const timeDiff = defect.defectCloseTime.getTime() - defect.defectNotificationTime.getTime();
      defect.defectTotalTime = Math.floor(timeDiff / (1000 * 60)); // Dakika cinsinden
    }

    console.log('Saving to Defect table:', defect);
    return defectRepository.createDefect(defect);
  }

  // Survey ID'ye göre cevapları getirme
  async getAnswersBySurveyId(factoryId: string, surveyId: number) {
    try {
      // First check if this survey has a specialized table
      const shouldRedirect = surveyTableMappingUtil.shouldRedirectToSpecialTable(surveyId);
      const targetTable = surveyTableMappingUtil.getTargetTable(surveyId);
      
      if (shouldRedirect && targetTable !== 'answer') {
        console.log(`Survey ${surveyId} should be checked in specialized table: ${targetTable}`);
        
        // Try to get all answers from specialized table
        const specializedAnswers = await this.getAnswersFromSpecializedTableBySurvey(factoryId, surveyId, targetTable);
        
        if (specializedAnswers && specializedAnswers.length > 0) {
          console.log(`Found ${specializedAnswers.length} answers in specialized table ${targetTable}`);
          return specializedAnswers;
        }
        
        console.log(`No answers found in specialized table ${targetTable}, checking general answer table`);
      }
      
      // Fallback to general answer table
      const answerRepository = new AnswerRepository(factoryId);
      return answerRepository.getAnswersBySurveyId(surveyId);
    } catch (error: any) {
      console.error('Error fetching answers by survey ID:', error);
      throw new Error(`Failed to fetch answers by survey ID: ${error.message}`);
    }
  }

  private async getAnswersFromSpecializedTableBySurvey(factoryId: string, surveyId: number, targetTable: string): Promise<any[]> {
    try {
      switch (targetTable) {
        case 'waste':
          return await this.getAllWasteAnswers(factoryId, surveyId);
        case 'production':
          return await this.getAllProductionAnswers(factoryId, surveyId);
        case 'defect':
          return await this.getAllDefectAnswers(factoryId, surveyId);
        default:
          console.warn(`Unknown specialized table: ${targetTable}`);
          return [];
      }
    } catch (error: any) {
      console.error(`Error fetching answers from specialized table ${targetTable}:`, error);
      return [];
    }
  }

  private async getAllWasteAnswers(factoryId: string, surveyId: number): Promise<any[]> {
    try {
      const wasteRepository = new WasteRepository(factoryId);
      const wasteRecords = await wasteRepository.getAllWasteWithOptions();
      const records = Array.isArray(wasteRecords) ? wasteRecords : [];
      
      if (!records || records.length === 0) {
        return [];
      }

      // Convert waste records to answer format
      const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
      if (!fieldMapping) {
        return [];
      }

      const answers = [];
      
      for (const wasteRecord of records) {
        // Map each field to its corresponding question
        for (const [fieldName, fieldConfig] of Object.entries(fieldMapping)) {
          const questionId = fieldConfig.questionId;
          const value = (wasteRecord as any)[fieldName];
          
          if (value !== undefined && value !== null) {
            const answer = {
              id: `waste_${wasteRecord.id}_${questionId}`,
              userId: wasteRecord.userId,
              answerText: fieldConfig.type === 'option' ? '' : String(value),
              createDate: wasteRecord.createDate,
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
        }
      }
      
      return answers;
    } catch (error: any) {
      console.error('Error fetching all waste answers:', error);
      return [];
    }
  }

  private async getAllProductionAnswers(factoryId: string, surveyId: number): Promise<any[]> {
    try {
      const productionRepository = new ProductionRepository(factoryId);
      const productionRecords = await productionRepository.getAllProductionWithOptions();
      const records = Array.isArray(productionRecords) ? productionRecords : [];
      
      if (!records || records.length === 0) {
        return [];
      }

      // Convert production records to answer format
      const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
      if (!fieldMapping) {
        return [];
      }

      const answers = [];
      
      for (const productionRecord of records) {
        // Map each field to its corresponding question
        for (const [fieldName, fieldConfig] of Object.entries(fieldMapping)) {
          const questionId = fieldConfig.questionId;
          const value = (productionRecord as any)[fieldName];
          
          if (value !== undefined && value !== null) {
            const answer = {
              id: `production_${productionRecord.id}_${questionId}`,
              userId: productionRecord.userId,
              answerText: fieldConfig.type === 'option' ? '' : String(value),
              createDate: productionRecord.createDate,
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
        }
      }
      
      return answers;
    } catch (error: any) {
      console.error('Error fetching all production answers:', error);
      return [];
    }
  }

  private async getAllDefectAnswers(factoryId: string, surveyId: number): Promise<any[]> {
    try {
      const defectRepository = new DefectRepository(factoryId);
      const defectRecords = await defectRepository.getAllDefectsWithOptions();
      const records = Array.isArray(defectRecords) ? defectRecords : [];
      
      if (!records || records.length === 0) {
        return [];
      }

      // Convert defect records to answer format
      const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
      if (!fieldMapping) {
        return [];
      }

      const answers = [];
      
      for (const defectRecord of records) {
        // Map each field to its corresponding question
        for (const [fieldName, fieldConfig] of Object.entries(fieldMapping)) {
          const questionId = fieldConfig.questionId;
          const value = (defectRecord as any)[fieldName];
          
          if (value !== undefined && value !== null) {
            const answer = {
              id: `defect_${defectRecord.id}_${questionId}`,
              userId: defectRecord.userId,
              answerText: fieldConfig.type === 'option' ? '' : String(value),
              createDate: defectRecord.createDate,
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
        }
      }
      
      return answers;
    } catch (error: any) {
      console.error('Error fetching all defect answers:', error);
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

  // User ID'ye göre cevapları getirme
  async getAnswersByUserId(factoryId: string, userId: number) {
    const answerRepository = new AnswerRepository(factoryId);
    return answerRepository.getAnswersByUserId(userId);
  }

  // Kullanıcının verdiği cevapları listeleme
  async getAnswersByUser(factoryId: string, userId: number) {
    const answerRepository = new AnswerRepository(factoryId);
    return answerRepository.findByUser(userId);
  }

  async getAnswersByQuestionId(factoryId: string, questionId: number) {
    const answerRepository = new AnswerRepository(factoryId);
    return answerRepository.findByQuestionId(questionId);
  }

  // Cevap güncelleme
  async updateAnswer(factoryId: string, id: number, updateData: any): Promise<Answer | null> {
    const answerRepository = new AnswerRepository(factoryId);
    const answer = await answerRepository.findAnswerById(id);
    if (!answer) {
      return null;
    }
    
    // Güncellenecek alanları ayarla
    if (updateData.answerText !== undefined) answer.answerText = updateData.answerText;
    if (updateData.optionId !== undefined) answer.optionId = updateData.optionId;
    if (updateData.machineId !== undefined) answer.machineId = updateData.machineId;
    
    return answerRepository.saveAnswer(answer);
  }

  // Cevap silme
  async deleteAnswer(factoryId: string, id: number): Promise<Answer | null> {
    const answerRepository = new AnswerRepository(factoryId);
    const answer = await answerRepository.findAnswerById(id);
    if (!answer) {
      return null;
    }
    
    await answerRepository.deleteAnswer(id);
    return answer;
  }

  // Soft cevap silme
  async softDeleteAnswer(factoryId: string, id: number): Promise<Answer | null> {
    const answerRepository = new AnswerRepository(factoryId);
    const answer = await answerRepository.findAnswerById(id);
    if (!answer) {
      return null;
    }
    
    console.log(`Soft deleting answer ${id} - setting isActive = false`);
    await answerRepository.update(id, { isActive: false });
    return answer;
  }

  async getWeeklyUserStats(factoryId: string, userId: number, questionId: number) {
    const answerRepository = new AnswerRepository(factoryId);
    const rawData = await answerRepository.getWeeklyUserStats(userId, questionId);
    const formattedData: {[key: string]: number} = {
      Pazartesi: 0, Salı: 0, Çarşamba: 0, Perşembe: 0, Cuma: 0, Cumartesi: 0, Pazar: 0
    };
    rawData.forEach(row => {
      formattedData[(dayMapping as {[key: string]: string})[row.day]] = parseInt(row.count, 10);
    });
    return formattedData;
  }

  async getDailyUserStats(factoryId: string, userId: number, questionId: number) {
    const answerRepository = new AnswerRepository(factoryId);
    const userLastDayPerformance = await answerRepository.getDailyUserStats(userId, questionId);
    return userLastDayPerformance;
  }

  async getMonthlyUserStats(factoryId: string, userId: number, questionId: number) {
    const answerRepository = new AnswerRepository(factoryId);
    const rawData = await answerRepository.getMonthlyUserStats(userId, questionId);
    const formattedData: {[key: string]: number} = {
      "1. Hafta": 0, "2. Hafta": 0, "3. Hafta": 0, "4. Hafta": 0, "5. Hafta": 0
    };
    rawData.forEach(row => {
      const weekKey = `${row.week}. Hafta`;
      if (formattedData[weekKey] !== undefined) {
        formattedData[weekKey] = parseInt(row.count, 10);
      }
    });
    return formattedData;
  }

  async getWeeklyMachineStats(factoryId: string, machineId: number) {
    const answerRepository = new AnswerRepository(factoryId);
    const rawData = await answerRepository.getWeeklyMachineStats(machineId);
    const formattedData: {[key: string]: number} = {
      Pazartesi: 0, Salı: 0, Çarşamba: 0, Perşembe: 0, Cuma: 0, Cumartesi: 0, Pazar: 0
    };
    rawData.forEach(row => {
      formattedData[(dayMapping as {[key: string]: string})[row.day]] = parseInt(row.count, 10);
    });
    return formattedData;
  }

  async getMonthlyMachineStats(factoryId: string, machineId: number) {
    const answerRepository = new AnswerRepository(factoryId);
    const rawData = await answerRepository.getMonthlyMachineStats(machineId);
    const formattedData: {[key: string]: number} = {
      "1. Hafta": 0, "2. Hafta": 0, "3. Hafta": 0, "4. Hafta": 0, "5. Hafta": 0
    };
    rawData.forEach(row => {
      const weekKey = `${row.week}. Hafta`;
      if (formattedData[weekKey] !== undefined) {
        formattedData[weekKey] = parseInt(row.count, 10);
      }
    });
    return formattedData;
  }

  async getDailyMachineStats(factoryId: string, machineId: number) {
    const answerRepository = new AnswerRepository(factoryId);
    const rawData = await answerRepository.getDailyMachineStats(machineId);
    const formattedData: {[key: string]: number} = {
      Pazartesi: 0, Salı: 0, Çarşamba: 0, Perşembe: 0, Cuma: 0, Cumartesi: 0, Pazar: 0
    };
    rawData.forEach(row => {
      formattedData[(dayMapping as {[key: string]: string})[row.day]] = parseInt(row.count, 10);
    });
    return formattedData;
  }
}
