import { Request, Response } from "express";
import { AnalysisService } from "../services/analysisService";
import { AuthenticatedRequest } from "../middlewares/tokenMiddleware";

export class AnalysisController {
  private analysisService = new AnalysisService();

  // Helper method to parse date parameters
  private parseDate(dateString: string | undefined): Date | undefined {
    if (!dateString) return undefined;
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? undefined : date;
  }

  async getProductionByWorkOrder(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getProductionByWorkOrder(factoryId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result,
        filters: {
          startDate: startDate || null,
          endDate: endDate || null
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getProductionByDataId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getProductionByDataId(factoryId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result,
        filters: {
          startDate: startDate || null,
          endDate: endDate || null
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getComprehensiveAnalysis(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getComprehensiveAnalysis(factoryId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getDetailedProduction(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const workOrderNumber = req.query.workOrderNumber as string;
      const productionDataId = req.query.productionDataId ? parseInt(req.query.productionDataId as string) : undefined;
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getDetailedProduction(
        factoryId, 
        workOrderNumber, 
        productionDataId, 
        startDate, 
        endDate
      );
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result,
        filters: {
          workOrderNumber: workOrderNumber || null,
          productionDataId: productionDataId || null,
          startDate: startDate || null,
          endDate: endDate || null
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // DEFECT ANALYSIS METHODS

  async getDefectsByReasonId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getDefectsByReasonId(factoryId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result,
        filters: {
          startDate: startDate || null,
          endDate: endDate || null
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getDefectsByUserId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getDefectsByUserId(factoryId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result,
        filters: {
          startDate: startDate || null,
          endDate: endDate || null
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getComprehensiveDefectAnalysis(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getComprehensiveDefectAnalysis(factoryId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getDetailedDefects(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const defectReasonId = req.query.defectReasonId ? parseInt(req.query.defectReasonId as string) : undefined;
      const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getDetailedDefects(
        factoryId, 
        defectReasonId, 
        userId, 
        startDate, 
        endDate
      );
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result,
        filters: {
          defectReasonId: defectReasonId || null,
          userId: userId || null,
          startDate: startDate || null,
          endDate: endDate || null
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // WASTE ANALYSIS METHODS

  async getWasteByCustomerNameId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getWasteByCustomerNameId(factoryId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result,
        filters: {
          startDate: startDate || null,
          endDate: endDate || null
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getWasteByProductCodeId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getWasteByProductCodeId(factoryId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result,
        filters: {
          startDate: startDate || null,
          endDate: endDate || null
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getWasteByReasonId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getWasteByReasonId(factoryId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result,
        filters: {
          startDate: startDate || null,
          endDate: endDate || null
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getWasteByUserId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getWasteByUserId(factoryId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result,
        filters: {
          startDate: startDate || null,
          endDate: endDate || null
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getComprehensiveWasteAnalysis(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getComprehensiveWasteAnalysis(factoryId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getDetailedWastes(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const customerNameId = req.query.customerNameId ? parseInt(req.query.customerNameId as string) : undefined;
      const productCodeId = req.query.productCodeId ? parseInt(req.query.productCodeId as string) : undefined;
      const wasteReasonId = req.query.wasteReasonId ? parseInt(req.query.wasteReasonId as string) : undefined;
      const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getDetailedWastes(
        factoryId, 
        customerNameId, 
        productCodeId,
        wasteReasonId,
        userId, 
        startDate, 
        endDate
      );
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result,
        filters: {
          customerNameId: customerNameId || null,
          productCodeId: productCodeId || null,
          wasteReasonId: wasteReasonId || null,
          userId: userId || null,
          startDate: startDate || null,
          endDate: endDate || null
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getCustomerProductBreakdown(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const customerNameId = parseInt(req.params.customerNameId);
      if (!customerNameId || isNaN(customerNameId)) {
        return res.status(400).json({ error: "Valid customerNameId is required" });
      }

      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);

      const result = await this.analysisService.getCustomerProductBreakdown(factoryId, customerNameId, startDate, endDate);
      
      if (result instanceof Error) {
        return res.status(500).json({ error: result.message });
      }

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
} 