import { Router, Request, Response } from 'express';
import { QrCodeController } from '../controllers/qrCodeController';

export class QrCodeRouter {
  private router: Router;
  private qrCodeController: QrCodeController;

  constructor() {
    this.router = Router();
    this.qrCodeController = new QrCodeController();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // Create QR code
    this.router.post('/generate', async (req: Request, res: Response) => {
      await this.qrCodeController.createQrCode(req, res);
    });

    // Redirect to URL
    this.router.get('/redirect/:id', async (req: Request, res: Response) => {
      await this.qrCodeController.redirectToUrl(req, res);
    });

    // Get QR code by ID
    this.router.get('/:id', async (req: Request, res: Response) => {
      await this.qrCodeController.getQrCodeById(req, res);
    });

    // Get QR codes by survey ID
    this.router.get('/survey/:surveyId', async (req: Request, res: Response) => {
      await this.qrCodeController.getQrCodesBySurveyId(req, res);
    });

    // Update QR code
    this.router.put('/:id', async (req: Request, res: Response) => {
      await this.qrCodeController.updateQrCode(req, res);
    });

    // Delete QR code
    this.router.delete('/:id', async (req: Request, res: Response) => {
      await this.qrCodeController.deleteQrCode(req, res);
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}