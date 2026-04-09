import { Request, Response } from 'express';
import { SurveyService } from '../services/surveyServices';
import { QrCodeService } from '../services/qrCodeService';

export class QrCodeController {
  private qrCodeService = new QrCodeService();

  async createQrCode(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string || req.body.factoryId;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { url, surveyId } = req.body;
      const qrCode = await this.qrCodeService.createSurvey(factoryId, url, surveyId);
      res.status(201).json(qrCode);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async redirectToUrl(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { id } = req.params;
      const url = await this.qrCodeService.redirectToUrl(factoryId, id);
      res.status(200).json(url);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getQrCodeById(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { id } = req.params;
      const qrCode = await this.qrCodeService.getQrCodeById(factoryId, Number(id));
      if (!qrCode) {
        return res.status(404).json({ message: "QR Code not found" });
      }
      res.status(200).json(qrCode);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getQrCodesBySurveyId(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { surveyId } = req.params;
      const qrCodes = await this.qrCodeService.getQrCodesBySurveyId(factoryId, surveyId);
      res.status(200).json(qrCodes);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateQrCode(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }

      const { id } = req.params;
      const updateData = req.body;
      const qrCode = await this.qrCodeService.updateQrCode(factoryId, Number(id), updateData);
      if (!qrCode) {
        return res.status(404).json({ message: "QR Code not found" });
      }
      res.status(200).json(qrCode);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteQrCode(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      
      console.log(`Soft deleting QR code ${id} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.qrCodeService.softDeleteQrCode(factoryId, id);
      res.status(200).json({ message: "QR code soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting QR code:', error);
      res.status(500).json({ error: error.message });
    }
  }
}
