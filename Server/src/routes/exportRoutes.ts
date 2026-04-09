import { Router, Request, Response } from "express";
import { ExportController } from "../controllers/exportController";
import { tokenMiddleware } from "../middlewares/tokenMiddleware";

export class ExportRouter {
  private router: Router;
  private exportController: ExportController;

  constructor() {
    this.router = Router();
    this.exportController = new ExportController();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    /**
     * @swagger
     * /export/waste:
     *   get:
     *     summary: Export waste raw data to Excel with column selection
     *     tags: [Export]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: startDate
     *         schema:
     *           type: string
     *           format: date
     *         description: Start date for filtering (YYYY-MM-DD)
     *       - in: query
     *         name: endDate
     *         schema:
     *           type: string
     *           format: date
     *         description: End date for filtering (YYYY-MM-DD)
     *       - in: query
     *         name: columns
     *         schema:
     *           type: string
     *         description: Comma-separated list of columns to export (e.g., "id,customerName,wasteAmount")
     *         example: "id,customerName,productCode,wasteReason,wasteAmount,userId,createDate"
     *     responses:
     *       200:
     *         description: Excel file download with selected columns
     *         content:
     *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
     *             schema:
     *               type: string
     *               format: binary
     *       401:
     *         description: Unauthorized - Token required
     *       500:
     *         description: Server error
     */
    this.router.get("/waste", tokenMiddleware, async (req: Request, res: Response) => {
      await this.exportController.exportWasteData(req, res);
    });

    /**
     * @swagger
     * /export/production:
     *   get:
     *     summary: Export production raw data to Excel with column selection
     *     tags: [Export]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: startDate
     *         schema:
     *           type: string
     *           format: date
     *         description: Start date for filtering (YYYY-MM-DD)
     *       - in: query
     *         name: endDate
     *         schema:
     *           type: string
     *           format: date
     *         description: End date for filtering (YYYY-MM-DD)
     *       - in: query
     *         name: columns
     *         schema:
     *           type: string
     *         description: Comma-separated list of columns to export (e.g., "id,workOrderNumber,productionQuantity")
     *         example: "id,workOrderNumber,productionDataText,productionQuantity,userId,createDate"
     *     responses:
     *       200:
     *         description: Excel file download with selected columns
     *         content:
     *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
     *             schema:
     *               type: string
     *               format: binary
     *       401:
     *         description: Unauthorized - Token required
     *       500:
     *         description: Server error
     */
    this.router.get("/production", tokenMiddleware, async (req: Request, res: Response) => {
      await this.exportController.exportProductionData(req, res);
    });

    /**
     * @swagger
     * /export/defects:
     *   get:
     *     summary: Export defect raw data to Excel with column selection
     *     tags: [Export]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: startDate
     *         schema:
     *           type: string
     *           format: date
     *         description: Start date for filtering (YYYY-MM-DD)
     *       - in: query
     *         name: endDate
     *         schema:
     *           type: string
     *           format: date
     *         description: End date for filtering (YYYY-MM-DD)
     *       - in: query
     *         name: columns
     *         schema:
     *           type: string
     *         description: Comma-separated list of columns to export (e.g., "id,defectReasonText,timeSpentMinutes")
     *         example: "id,defectReasonText,timeSpentMinutes,userId,createDate"
     *     responses:
     *       200:
     *         description: Excel file download with selected columns
     *         content:
     *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
     *             schema:
     *               type: string
     *               format: binary
     *       401:
     *         description: Unauthorized - Token required
     *       500:
     *         description: Server error
     */
    this.router.get("/defects", tokenMiddleware, async (req: Request, res: Response) => {
      await this.exportController.exportDefectData(req, res);
    });
  }

  public getRouter(): Router {
    return this.router;
  }
} 