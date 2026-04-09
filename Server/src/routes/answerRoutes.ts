import { Router, Request, Response } from 'express';
import { AnswerController } from '../controllers/answerController';
import { tokenMiddleware } from '../middlewares/tokenMiddleware';

export class AnswerRouter {
  private router: Router;
  private answerController: AnswerController;

  constructor() {
    this.router = Router();
    this.answerController = new AnswerController();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post('/submit', tokenMiddleware, async (req: Request, res: Response) => {
      await this.answerController.createAnswer(req, res);
    });
    
    this.router.get('/user/:userId', tokenMiddleware, async (req: Request, res: Response) => {
      await this.answerController.getAnswersByUserId(req, res);
    });
    
    this.router.get('/question/:questionId',tokenMiddleware, async (req: Request, res: Response) => {
      await this.answerController.getAnswersByQuestionId(req, res);
    });
    
    this.router.post('/user/production',tokenMiddleware, async (req: Request, res: Response) => {
      await this.answerController.getUserProductionCount(req, res);
    });
    
    this.router.post('/machine/production',tokenMiddleware, async (req: Request, res: Response) => {
      await this.answerController.getMachineProductionCounts(req, res);
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}