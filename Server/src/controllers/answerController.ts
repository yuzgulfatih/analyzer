import { Request, Response } from 'express';
import { AnswerService } from '../services/answerServices';
import { AuthenticatedRequest } from '../middlewares/tokenMiddleware';

export class AnswerController {
  private answerService = new AnswerService();

  async createAnswer(req: AuthenticatedRequest, res: Response) {
    try {
      // Token'dan factoryId ve userId al
      const factoryId = req.query.factoryId as string;
      const userId = req.user?.userId || req.user?.id;
      
      if (!factoryId) {
        return res.status(400).json({ message: "Factory ID not found in token" });
      }
      
      if (!userId) {
        return res.status(400).json({ message: "User ID not found in token" });
      }

      const answerData = req.body;
      // Token'dan userId'yi ekle
      answerData.userId = userId;
      
      const answer = await this.answerService.submitAnswer(factoryId, answerData);
      res.status(201).json(answer);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAnswersBySurveyId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { surveyId } = req.params;
      const answers = await this.answerService.getAnswersBySurveyId(factoryId, Number(surveyId));
      res.status(200).json(answers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAnswersByUserId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { userId } = req.params;
      const answers = await this.answerService.getAnswersByUserId(factoryId, Number(userId));
      res.status(200).json(answers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAnswersByQuestionId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { questionId } = req.params;
      const answers = await this.answerService.getAnswersByQuestionId(factoryId, Number(questionId));
      res.status(200).json(answers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateAnswer(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { id } = req.params;
      const updateData = req.body;
      const answer = await this.answerService.updateAnswer(factoryId, Number(id), updateData);
      if (!answer) {
        return res.status(404).json({ message: "Answer not found" });
      }
      res.status(200).json(answer);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteAnswer(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      
      console.log(`Soft deleting answer ${id} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.answerService.softDeleteAnswer(factoryId, id);
      res.status(200).json({ message: "Answer soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting answer:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async getUserProductionCount(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const { userId, questionId, type } = req.body;
      
      let result;
      if (type === "weekly") {
        result = await this.answerService.getWeeklyUserStats(factoryId, userId, questionId);
      } else if (type === "monthly") {
        result = await this.answerService.getMonthlyUserStats(factoryId, userId, questionId);
      } else if (type === "daily") {
        result = await this.answerService.getDailyUserStats(factoryId, userId, questionId);
      } else {
        return res.status(400).json({ error: "Invalid Type" });
      }
      
      return res.status(200).json(result);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  async getMachineProductionCounts(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const { machineId, type } = req.body;
      
      let machineStats;
      if (type === "weekly") {
        machineStats = await this.answerService.getWeeklyMachineStats(factoryId, machineId);
      } else if (type === "monthly") {
        machineStats = await this.answerService.getMonthlyMachineStats(factoryId, machineId);
      } else if (type === "daily") {
        machineStats = await this.answerService.getDailyMachineStats(factoryId, machineId);
      } else {
        return res.status(400).json({ error: "Invalid Type" });
      }
      
      return res.status(200).json(machineStats);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }
}
