import { Request, Response } from 'express';
import { SurveyService } from '../services/surveyServices';
import { Survey } from '../entities/surveyEntity';
import { forceSyncFactoryDatabase } from '../utils/data-source';
import { SurveyRepository } from '../repositories/surveyRepository';

export class SurveyController {
  private surveyService: SurveyService;

  constructor() {
    this.surveyService = new SurveyService();
  }

  async createSurvey(req: Request, res: Response) {
    try {
      // FactoryId'yi önce token'dan al, sonra query/body'den
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string || req.body.factoryId;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const surveyData = req.body;
      
      // Email'i token'dan al, yoksa body'den al, yoksa default değer kullan
      const email = (req as any).user?.email || req.body.email || '';
      
      console.log("Creating survey for user:", (req as any).user);
      console.log("Using email:", email);
      console.log("Using factoryId:", factoryId);
      
      const survey = await this.surveyService.createSurvey(surveyData.title, factoryId, email);
      res.status(201).json(survey);
    } catch (error: any) {
      console.error("Error creating survey:", error);
      res.status(500).json({ error: error.message });
    }
  }

  async getAllSurveys(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const surveys = await this.surveyService.getAllSurveys(factoryId);
      res.json(surveys);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getSurveyById(req: Request, res: Response) {
    try {
      // FactoryId'yi önce token'dan al, sonra query'den
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const id = parseInt(req.params.id);
      console.log(`Getting survey ${id} for factoryId: ${factoryId} from token: ${!!factoryIdFromToken}`);
      
      const survey = await this.surveyService.getSurveyById(factoryId, id);
      if (!survey) {
        return res.status(404).json({ error: 'Survey not found' });
      }
      res.json(survey);
    } catch (error: any) {
      console.error('Error getting survey by ID:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Belirli bir fabrikaya ait anketleri getiren ve sıralayan endpoint handler.
   * 
   * Örnek kullanımlar:
   * 
   * 1. Temel kullanım (varsayılan sıralama ile):
   *    GET /surveys?factoryId=1
   *    - Anketler createDate'e göre DESC sıralanır
   * 
   * 2. Anketleri başlığa göre (A'dan Z'ye) sıralama:
   *    GET /surveys?factoryId=1&surveySortBy=title&surveySortOrder=ASC
   * 
   * 3. Anketleri oluşturma tarihine göre en yeniden eskiye sıralama (varsayılan):
   *    GET /surveys?factoryId=1&surveySortBy=createDate&surveySortOrder=DESC
   */
  async getSurveyByFactoryId(req: Request, res: Response) {
    try {
      // FactoryId'yi önce token'dan al, sonra query'den
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      console.log(`Getting surveys for factoryId: ${factoryId} from token: ${!!factoryIdFromToken}`);
      
      const surveys = await this.surveyService.getSurveyByFactoryId(factoryId);
      res.json({ data: surveys });
    } catch (error: any) {
      console.error('Error getting surveys by factory ID:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async addQuestionToSurvey(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      const questionData = req.body;
      const question = await this.surveyService.addQuestionToSurvey(factoryId, id, questionData);
      
      // Eklenen question'ı direkt döndür
      res.json({
        id: question.id,
        questionText: question.questionText,
        type: question.type,
        defaultAnswer: question.defaultAnswer,
        isConstant: question.isConstant,
        options: question.options?.map(o => ({
          id: o.id,
          optionText: o.optionText
        })) || [],
        createDate: question.createDate
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async addMultipleQuestionToSurvey(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      const { questions } = req.body; // questions array'ini extract et
      
      if (!questions || !Array.isArray(questions)) {
        return res.status(400).json({ message: "questions array is required" });
      }
      
      const survey = await this.surveyService.addMultipleQuestionToSurvey(factoryId, id, questions);
      res.json(survey);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async addOptionToQuestion(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      const optionData = req.body;
      const survey = await this.surveyService.addOptionToQuestion(factoryId, id, optionData);
      res.json(survey);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteSurvey(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      
      console.log(`Soft deleting survey ${id} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.surveyService.softDeleteSurvey(factoryId, id);
      res.status(200).json({ message: "Survey soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting survey:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async deleteQuestion(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const questionId = parseInt(req.params.questionId);
      
      console.log(`Soft deleting question ${questionId} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.surveyService.softDeleteQuestion(factoryId, questionId);
      res.status(200).json({ message: "Question soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting question:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async deleteOption(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const optionId = parseInt(req.params.optionId);
      
      console.log(`Soft deleting option ${optionId} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.surveyService.softDeleteOption(factoryId, optionId);
      res.status(200).json({ message: "Option soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting option:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async getSurveyResponders(req: Request, res: Response) {
    try {
      // FactoryId'yi önce token'dan al, sonra query'den
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const id = parseInt(req.params.id);
      console.log(`Getting survey responders for survey ${id}, factoryId: ${factoryId} from token: ${!!factoryIdFromToken}`);
      
      const responders = await this.surveyService.getSurveyResponders(factoryId, id);
      res.json(responders);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getUserSurveyAnswers(req: Request, res: Response) {
    try {
      // FactoryId'yi önce token'dan al, sonra query'den
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const surveyId = parseInt(req.params.surveyId);
      const userId = parseInt(req.params.userId);
      console.log(`Getting survey answers for survey ${surveyId}, user ${userId}, factoryId: ${factoryId} from token: ${!!factoryIdFromToken}`);
      
      const answers = await this.surveyService.getUserSurveyAnswers(factoryId, surveyId, userId);
      res.json(answers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteUserSurveyAnswers(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const surveyId = parseInt(req.params.surveyId);
      const userId = (req as any).user.id;
      
      console.log(`Soft deleting user survey answers for survey ${surveyId}, user ${userId} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.surveyService.softDeleteUserSurveyAnswers(factoryId, surveyId, userId);
      res.status(200).json({ message: "User survey answers soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting user survey answers:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async deleteUserQuestionAnswer(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const questionId = parseInt(req.params.questionId);
      const userId = (req as any).user.id;
      
      console.log(`Soft deleting user question answer for question ${questionId}, user ${userId} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.surveyService.softDeleteUserQuestionAnswer(factoryId, questionId, userId);
      res.status(200).json({ message: "User question answer soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting user question answer:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async updateSurveyTitle(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      const { title } = req.body;
      const survey = await this.surveyService.updateSurveyTitle(factoryId, id, title);
      res.json(survey);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateQuestion(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const questionId = parseInt(req.params.questionId);
      console.log("questionId",questionId);
      const questionData = req.body;
      const question = await this.surveyService.updateQuestion(factoryId, questionId, questionData);
      res.json(question);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async syncFactoryDatabase(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      console.log(`Syncing factory database for factoryId: ${factoryId}`);
      await forceSyncFactoryDatabase(factoryId);
      res.json({ message: "Factory database synchronized successfully" });
    } catch (error: any) {
      console.error("Error syncing factory database:", error);
      res.status(500).json({ error: error.message });
    }
  }

  // Parent-child option işlemleri
  async addChildOption(req: Request, res: Response) {
    try {
      // FactoryId'yi önce token'dan al, sonra query/body'den
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string || req.body.factoryId;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const parentOptionId = parseInt(req.params.parentOptionId);
      const childOptionData = req.body;
      
      if (!childOptionData.optionText) {
        return res.status(400).json({ message: "optionText is required" });
      }
      
      console.log(`Adding child option to parent ${parentOptionId} for factoryId: ${factoryId}`);
      
      const childOption = await this.surveyService.addChildOption(factoryId, parentOptionId, childOptionData);
      res.status(201).json(childOption);
    } catch (error: any) {
      console.error("Error adding child option:", error);
      res.status(500).json({ error: error.message });
    }
  }

  async getChildOptions(req: Request, res: Response) {
    try {
      // FactoryId'yi önce token'dan al, sonra query'den
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const parentOptionId = parseInt(req.params.parentOptionId);
      
      console.log(`Getting child options for parent ${parentOptionId} in factoryId: ${factoryId}`);
      
      const childOptions = await this.surveyService.getChildOptions(factoryId, parentOptionId);
      res.json(childOptions);
    } catch (error: any) {
      console.error("Error getting child options:", error);
      res.status(500).json({ error: error.message });
    }
  }

  async getParentOption(req: Request, res: Response) {
    try {
      // FactoryId'yi önce token'dan al, sonra query'den
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const childOptionId = parseInt(req.params.childOptionId);
      
      console.log(`Getting parent option for child ${childOptionId} in factoryId: ${factoryId}`);
      
      const parentOption = await this.surveyService.getParentOption(factoryId, childOptionId);
      if (!parentOption) {
        return res.status(404).json({ message: "Parent option not found" });
      }
      res.json(parentOption);
    } catch (error: any) {
      console.error("Error getting parent option:", error);
      res.status(500).json({ error: error.message });
    }
  }

  async removeChildOption(req: Request, res: Response) {
    try {
      // FactoryId'yi önce token'dan al, sonra query'den
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const childOptionId = parseInt(req.params.childOptionId);
      
      console.log(`Removing child option ${childOptionId} in factoryId: ${factoryId}`);
      
      const result = await this.surveyService.removeChildOption(factoryId, childOptionId);
      if (!result) {
        return res.status(404).json({ message: "Child option not found" });
      }
      res.status(204).send();
    } catch (error: any) {
      console.error("Error removing child option:", error);
      res.status(500).json({ error: error.message });
    }
  }

  async getOptionsWithChildren(req: Request, res: Response) {
    try {
      // FactoryId'yi önce token'dan al, sonra query'den
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const questionId = parseInt(req.params.questionId);
      
      console.log(`Getting options with children for question ${questionId} in factoryId: ${factoryId}`);
      
      const options = await this.surveyService.getOptionsWithChildren(factoryId, questionId);
      res.json(options);
    } catch (error: any) {
      console.error("Error getting options with children:", error);
      res.status(500).json({ error: error.message });
    }
  }

  async updateOptionHierarchy(req: Request, res: Response) {
    try {
      // FactoryId'yi önce token'dan al, sonra query/body'den
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string || req.body.factoryId;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const questionId = parseInt(req.params.questionId);
      const hierarchyData = req.body.hierarchy;
      
      if (!hierarchyData || !Array.isArray(hierarchyData)) {
        return res.status(400).json({ message: "hierarchy data is required and must be an array" });
      }
      
      console.log(`Updating option hierarchy for question ${questionId} in factoryId: ${factoryId}`);
      console.log('Hierarchy data:', JSON.stringify(hierarchyData, null, 2));
      
      const updatedQuestion = await this.surveyService.updateOptionHierarchy(factoryId, questionId, hierarchyData);
      res.json(updatedQuestion);
    } catch (error: any) {
      console.error("Error updating option hierarchy:", error);
      res.status(500).json({ error: error.message });
    }
  }

  async getSurveyQuestionAnswers(req: Request, res: Response): Promise<void> {
    try {
      const surveyId = parseInt(req.params.surveyId);
      const questionId = parseInt(req.params.questionId);
      
      // Get factoryId from JWT token first, then fallback to query param
      const factoryIdFromToken = (req as any).user?.factoryId;
      const factoryId = factoryIdFromToken || req.query.factoryId as string;
      
      if (factoryIdFromToken) {
        console.log(`Using factoryId from JWT token: ${factoryIdFromToken}`);
      } else {
        console.log(`Using factoryId from query param: ${factoryId}`);
      }

      if (!factoryId) {
        res.status(400).json({ 
          success: false, 
          message: 'Factory ID is required' 
        });
        return;
      }

      if (!surveyId || !questionId) {
        res.status(400).json({ 
          success: false, 
          message: 'Survey ID and Question ID are required' 
        });
        return;
      }

      console.log(`Fetching answers for survey ${surveyId}, question ${questionId}, factory ${factoryId}`);
      
      const surveyRepository = new SurveyRepository(factoryId);
      const answers = await surveyRepository.getQuestionAnswers(surveyId, questionId);
      
      res.status(200).json({
        success: true,
        data: answers
      });
    } catch (error: any) {
      console.error('Error fetching survey question answers:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to fetch survey question answers',
        error: error.message 
      });
    }
  }
}
