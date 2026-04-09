import { Request, Response } from "express";
import { WorklogService } from "../services/worklogServices";
import { AuthenticatedRequest } from "../middlewares/tokenMiddleware";

export class WorklogController {
  private worklogService = new WorklogService();

  async createWorklog(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string || req.body.factoryId;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required from token" });
      }

      const { userId, machineId } = req.body;
      const worklog = await this.worklogService.createWorklog(factoryId, userId, machineId, new Date());
      if (worklog instanceof Error) {
        return res.status(500).json({ error: worklog.message });
      }
      res.status(201).json(worklog);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getWorklogById(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string || req.body.factoryId;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required from token" });
      }

      const { id } = req.params;
      const worklog = await this.worklogService.getWorklogById(factoryId, Number(id));
      if (worklog instanceof Error) {
        return res.status(500).json({ error: worklog.message });
      }
      if (!worklog) {
        return res.status(404).json({ message: "Worklog not found" });
      }
      res.status(200).json(worklog);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getWorklogsByUserId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string || req.body.factoryId;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required from token" });
      }

      const { userId } = req.params;
      const worklogs = await this.worklogService.getWorklogsByUserId(factoryId, Number(userId));
      if (worklogs instanceof Error) {
        return res.status(500).json({ error: worklogs.message });
      }
      res.status(200).json(worklogs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getWorklogsByMachineId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string || req.body.factoryId;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required from token" });
      }

      const { machineId } = req.params;
      const worklogs = await this.worklogService.getWorklogsByMachineId(factoryId, Number(machineId));
      if (worklogs instanceof Error) {
        return res.status(500).json({ error: worklogs.message });
      }
      res.status(200).json(worklogs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateWorklog(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string || req.body.factoryId;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required from token" });
      }

      // "/update" endpoint'i özellikle endTime tamamlama için kullanılıyor
      const { logId } = req.body;
      
      if (!logId) {
        return res.status(400).json({ message: "logId is required" });
      }

      // EndTime tamamlama için özel service method'unu kullan
      const worklog = await this.worklogService.completeWorklog(factoryId, Number(logId));
      if (worklog instanceof Error) {
        return res.status(500).json({ error: worklog.message });
      }
      res.status(200).json(worklog);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateWorklogGeneral(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string || req.body.factoryId;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required from token" });
      }

      // URL parametresinden id'yi al, eğer yoksa body'den logId'yi al
      const worklogId = req.params.id ? Number(req.params.id) : Number(req.body.logId);
      
      if (!worklogId) {
        return res.status(400).json({ message: "Worklog ID is required" });
      }

      const existingWorklog = await this.worklogService.getWorklogById(factoryId, worklogId);
      if (existingWorklog instanceof Error) {
        return res.status(500).json({ error: existingWorklog.message });
      }
      if (!existingWorklog) {
        return res.status(404).json({ message: "Worklog not found" });
      }

      // UpdateData'yı al
      const updateData = req.body;
      
      // Eğer endTime güncellemesi isteniyorsa, şu anki zamanı set et
      if (updateData.endTime === true || updateData.completeWork === true) {
        updateData.endTime = new Date();
      }
      
      // EndTime daha önceden set edilmişse güncelleme izni ver
      if (updateData.endTime && typeof updateData.endTime === 'string') {
        updateData.endTime = new Date(updateData.endTime);
      }

      // Mevcut worklog'a update data'yı merge et
      Object.assign(existingWorklog, updateData);
      
      const worklog = await this.worklogService.updateWorklog(factoryId, existingWorklog);
      if (worklog instanceof Error) {
        return res.status(500).json({ error: worklog.message });
      }
      res.status(200).json(worklog);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteWorklog(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      
      console.log(`Soft deleting worklog ${id} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.worklogService.softDeleteWorklog(factoryId, id);
      res.status(200).json({ message: "Worklog soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting worklog:', error);
      res.status(500).json({ error: error.message });
    }
  }
}
