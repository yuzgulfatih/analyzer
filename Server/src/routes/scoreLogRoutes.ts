import { Router, Request, Response } from 'express';
import { ScoreController } from '../controllers/scoreController';
import { tokenMiddleware } from '../middlewares/tokenMiddleware';

export class ScoreLogRouter {
    private router: Router;
    private scoreController: ScoreController;

    constructor() {
        this.router = Router();
        this.scoreController = new ScoreController();
        this.initializeRoutes();
    }

    private initializeRoutes() {
        // Assign scores to user
        this.router.post('/points/assign',tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.assignScores(req, res);
        });

        // Get user logs
        this.router.get('/points/:userId/logs', tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.getUserLogs(req, res);
        });

        // Get overall score
        this.router.get('/points/:userId/score', tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.getOverallScore(req, res);
        });

        // Get score types
        this.router.get('/points/types', tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.getPointTypes(req, res);
        });

        // Set score type
        this.router.post('/points/types', tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.setPointTypes(req, res);
        });

        // Update score type
        this.router.put('/points/types/:id', tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.updatePointType(req, res);
        });

        // Delete score type
        this.router.delete('/points/types/:id', tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.deletePointType(req, res);
        });

        // Create score log
        this.router.post('/points/logs',tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.createScoreLog(req, res);
        });

        // Get score log by ID
        this.router.get('/points/logs/:id', tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.getScoreLogById(req, res);
        });

        // Get score logs by user ID
        this.router.get('/points/logs/user/:userId', tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.getScoreLogsByUserId(req, res);
        });

        // Get score logs by score type ID
        this.router.get('/points/logs/type/:scoreTypeId', tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.getScoreLogsByScoreTypeId(req, res);
        });

        // Update score log
        this.router.put('/points/logs/:id', tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.updateScoreLog(req, res);
        });

        // Delete score log
        this.router.delete('/points/logs/:id', tokenMiddleware, async (req: Request, res: Response) => {
            await this.scoreController.deleteScoreLog(req, res);
        });
    }

    public getRouter(): Router {
        return this.router;
    }
}