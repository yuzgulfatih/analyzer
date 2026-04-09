import { Request, Response } from 'express';
import { ScoreService } from '../services/scoreLogService';

export class ScoreController {
  private scoreService = new ScoreService();

  async assignScores(req: Request, res: Response) {
    try {
      // JWT token'dan factoryId'yi al
      const user = (req as any).user;
      const factoryId = user?.factoryId || req.query.factoryId as string || req.body.factoryId;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { userId, scoreTypeId, detail } = req.body;
      const log = await this.scoreService.assignScores(factoryId, userId, scoreTypeId, detail);
      res.status(200).json({ message: 'Points assigned successfully', log });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getUserLogs(req: Request, res: Response) {
    try {
      // JWT token'dan factoryId'yi al
      const user = (req as any).user;
      const factoryId = user?.factoryId || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { userId } = req.params;
      const scoreFilter = req.query.scoreFilter as 'positive' | 'negative';
      const logs = await this.scoreService.getUserLogs(factoryId, Number(userId), scoreFilter);
      res.status(200).json(logs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getOverallScore(req: Request, res: Response) {
    try {
      // JWT token'dan factoryId'yi al
      const user = (req as any).user;
      const factoryId = user?.factoryId || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { userId } = req.params;
      const overall = await this.scoreService.getOverallScore(factoryId, Number(userId));
      res.status(200).json(overall);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getPointTypes(req: Request, res: Response) {
    try {
      // JWT token'dan factoryId'yi al
      const user = (req as any).user;
      const factoryId = user?.factoryId || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { sortBy, sortOrder } = req.query;
      const scoreTypes = await this.scoreService.getScoreTypes(factoryId, sortBy as 'name' | 'scores', sortOrder as 'ASC' | 'DESC');
      res.status(200).json(scoreTypes);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async setPointTypes(req: Request, res: Response) {
    try {
      // JWT token'dan factoryId'yi al
      const user = (req as any).user;
      const factoryId = user?.factoryId || req.query.factoryId as string || req.body.factoryId;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      // Client 'scores' parametresi gönderiyor, 'point' değil
      const { name, scores } = req.body;
      
      if (!name || scores === undefined) {
        return res.status(400).json({ message: "name and scores are required" });
      }
      
      const scoreTypes = await this.scoreService.setScoreType(factoryId, name, Number(scores));
      res.status(200).json(scoreTypes);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async updatePointType(req: Request, res: Response) {
    try {
      // JWT token'dan factoryId'yi al
      const user = (req as any).user;
      const factoryId = user?.factoryId || req.query.factoryId as string || req.body.factoryId;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { id } = req.params;
      const { name, scores } = req.body;

      if (!name || scores === undefined) {
        return res.status(400).json({ message: "name and scores are required" });
      }

      const updatedScoreType = await this.scoreService.updateScoreType(factoryId, Number(id), name, Number(scores));
      res.status(200).json(updatedScoreType);
    } catch (error: any) {
      if (error.message === 'ScoreType not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: error.message });
    }
  }

  async deletePointType(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      
      console.log(`Soft deleting point type ${id} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.scoreService.softDeletePointType(factoryId, id);
      res.status(200).json({ message: "Point type soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting point type:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async createScoreLog(req: Request, res: Response) {
    try {
      // JWT token'dan factoryId'yi al
      const user = (req as any).user;
      const factoryId = user?.factoryId || req.query.factoryId as string || req.body.factoryId;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { userId, scoreTypeId, detail } = req.body;
      const result = await this.scoreService.createScoreLog(factoryId, userId, scoreTypeId, detail);
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }
      res.status(201).json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getScoreLogById(req: Request, res: Response) {
    try {
      // JWT token'dan factoryId'yi al
      const user = (req as any).user;
      const factoryId = user?.factoryId || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { id } = req.params;
      const result = await this.scoreService.getScoreLogById(factoryId, Number(id));
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }
      if (!result) {
        return res.status(404).json({ message: "Score log not found" });
      }
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getScoreLogsByUserId(req: Request, res: Response) {
    try {
      // JWT token'dan factoryId'yi al
      const user = (req as any).user;
      const factoryId = user?.factoryId || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { userId } = req.params;
      const result = await this.scoreService.getScoreLogsByUserId(factoryId, Number(userId));
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getScoreLogsByScoreTypeId(req: Request, res: Response) {
    try {
      // JWT token'dan factoryId'yi al
      const user = (req as any).user;
      const factoryId = user?.factoryId || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { scoreTypeId } = req.params;
      const result = await this.scoreService.getScoreLogsByScoreTypeId(factoryId, Number(scoreTypeId));
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateScoreLog(req: Request, res: Response) {
    try {
      // JWT token'dan factoryId'yi al
      const user = (req as any).user;
      const factoryId = user?.factoryId || req.query.factoryId as string;
      
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { id } = req.params;
      const updateData = req.body;
      const existingScoreLog = await this.scoreService.getScoreLogById(factoryId, Number(id));
      if (existingScoreLog instanceof Error) {
        return res.status(500).json({ error: existingScoreLog.message });
      }
      if (!existingScoreLog) {
        return res.status(404).json({ message: "Score log not found" });
      }

      Object.assign(existingScoreLog, updateData);
      const result = await this.scoreService.updateScoreLog(factoryId, existingScoreLog);
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteScoreLog(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      
      console.log(`Soft deleting score log ${id} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.scoreService.softDeleteScoreLog(factoryId, id);
      res.status(200).json({ message: "Score log soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting score log:', error);
      res.status(500).json({ error: error.message });
    }
  }
}
