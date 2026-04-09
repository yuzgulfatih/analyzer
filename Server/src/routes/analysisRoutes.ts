import { Router, Request, Response } from "express";
import { AnalysisController } from "../controllers/analysisController";
import { tokenMiddleware } from "../middlewares/tokenMiddleware";

export class AnalysisRouter {
  private router: Router;
  private analysisController: AnalysisController;

  constructor() {
    this.router = Router();
    this.analysisController = new AnalysisController();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    /**
     * @swagger
     * /analysis/comprehensive:
     *   get:
     *     summary: Get comprehensive production analysis including both work order and production data ID analytics
     *     tags: [Analysis]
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
     *     responses:
     *       200:
     *         description: Comprehensive production analysis
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/comprehensive", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getComprehensiveAnalysis(req, res);
    });

    /**
     * @swagger
     * /analysis/detailed:
     *   get:
     *     summary: Get detailed production records with filtering options
     *     tags: [Analysis]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: workOrderNumber
     *         schema:
     *           type: string
     *         description: Filter by specific work order number
     *       - in: query
     *         name: productionDataId
     *         schema:
     *           type: integer
     *         description: Filter by specific production data ID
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
     *     responses:
     *       200:
     *         description: Detailed production records
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/detailed", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getDetailedProduction(req, res);
    });

    // DEFECT ANALYSIS ENDPOINTS

    /**
     * @swagger
     * /analysis/defects/reason:
     *   get:
     *     summary: Get defect counts grouped by defect reason ID
     *     tags: [Defect Analysis]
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
     *     responses:
     *       200:
     *         description: Defect analysis by reason ID
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/defects/reason", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getDefectsByReasonId(req, res);
    });

    /**
     * @swagger
     * /analysis/defects/user:
     *   get:
     *     summary: Get defect counts grouped by user ID
     *     tags: [Defect Analysis]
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
     *     responses:
     *       200:
     *         description: Defect analysis by user ID
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/defects/user", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getDefectsByUserId(req, res);
    });

    /**
     * @swagger
     * /analysis/defects/comprehensive:
     *   get:
     *     summary: Get comprehensive defect analysis including both reason and user analytics
     *     tags: [Defect Analysis]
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
     *     responses:
     *       200:
     *         description: Comprehensive defect analysis
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/defects/comprehensive", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getComprehensiveDefectAnalysis(req, res);
    });

    /**
     * @swagger
     * /analysis/defects/detailed:
     *   get:
     *     summary: Get detailed defect records with filtering options
     *     tags: [Defect Analysis]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: defectReasonId
     *         schema:
     *           type: integer
     *         description: Filter by specific defect reason ID
     *       - in: query
     *         name: userId
     *         schema:
     *           type: integer
     *         description: Filter by specific user ID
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
     *     responses:
     *       200:
     *         description: Detailed defect records
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/defects/detailed", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getDetailedDefects(req, res);
    });

    // WASTE ANALYSIS ENDPOINTS

    /**
     * @swagger
     * /analysis/waste/customer:
     *   get:
     *     summary: Get waste amounts grouped by customer name ID
     *     tags: [Waste Analysis]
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
     *     responses:
     *       200:
     *         description: Waste analysis by customer name ID
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/waste/customer", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getWasteByCustomerNameId(req, res);
    });

    /**
     * @swagger
     * /analysis/waste/product:
     *   get:
     *     summary: Get waste amounts grouped by product code ID
     *     tags: [Waste Analysis]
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
     *     responses:
     *       200:
     *         description: Waste analysis by product code ID
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/waste/product", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getWasteByProductCodeId(req, res);
    });

    /**
     * @swagger
     * /analysis/waste/reason:
     *   get:
     *     summary: Get waste amounts grouped by waste reason ID
     *     tags: [Waste Analysis]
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
     *     responses:
     *       200:
     *         description: Waste analysis by reason ID
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/waste/reason", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getWasteByReasonId(req, res);
    });

    /**
     * @swagger
     * /analysis/waste/user:
     *   get:
     *     summary: Get waste amounts grouped by user ID
     *     tags: [Waste Analysis]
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
     *     responses:
     *       200:
     *         description: Waste analysis by user ID
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/waste/user", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getWasteByUserId(req, res);
    });

    /**
     * @swagger
     * /analysis/waste/comprehensive:
     *   get:
     *     summary: Get comprehensive waste analysis including customer, product, reason and user analytics
     *     tags: [Waste Analysis]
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
     *     responses:
     *       200:
     *         description: Comprehensive waste analysis
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/waste/comprehensive", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getComprehensiveWasteAnalysis(req, res);
    });

    /**
     * @swagger
     * /analysis/waste/detailed:
     *   get:
     *     summary: Get detailed waste records with filtering options
     *     tags: [Waste Analysis]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: customerNameId
     *         schema:
     *           type: integer
     *         description: Filter by specific customer name ID
     *       - in: query
     *         name: productCodeId
     *         schema:
     *           type: integer
     *         description: Filter by specific product code ID
     *       - in: query
     *         name: wasteReasonId
     *         schema:
     *           type: integer
     *         description: Filter by specific waste reason ID
     *       - in: query
     *         name: userId
     *         schema:
     *           type: integer
     *         description: Filter by specific user ID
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
     *     responses:
     *       200:
     *         description: Detailed waste records
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/waste/detailed", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getDetailedWastes(req, res);
    });

    /**
     * @swagger
     * /analysis/waste/customer/{customerNameId}/products:
     *   get:
     *     summary: Get product code breakdown for specific customer (hierarchical view)
     *     tags: [Waste Analysis]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: customerNameId
     *         required: true
     *         schema:
     *           type: integer
     *         description: Customer name ID to get product breakdown for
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
     *     responses:
     *       200:
     *         description: Customer summary with product code breakdown
     *       400:
     *         description: Invalid customerNameId
     *       401:
     *         description: Unauthorized - Token required
     */
    this.router.get("/waste/customer/:customerNameId/products", tokenMiddleware, async (req: Request, res: Response) => {
      await this.analysisController.getCustomerProductBreakdown(req, res);
    });
  }

  public getRouter(): Router {
    return this.router;
  }
} 