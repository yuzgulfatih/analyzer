import { Router, Request, Response } from 'express';
import { SurveyController } from '../controllers/surveyController';
import { tokenMiddleware } from '../middlewares/tokenMiddleware';
import { roleMiddleware } from '../middlewares/roleMiddleware';

export class SurveyRouter {
  private router: Router;
  private surveyController: SurveyController;

  constructor() {
    this.router = Router();
    this.surveyController = new SurveyController();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // Create a new survey
    this.router.post('/',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.createSurvey(req, res);
    });

    // Sync factory database schema
    this.router.post('/sync-factory-db',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.syncFactoryDatabase(req, res);
    });
    
    // Get survey by factory ID
    this.router.get('/', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.getSurveyByFactoryId(req, res);
    });
    
    // Get all surveys - with sorting
    this.router.get('/all',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.getAllSurveys(req, res);
    });
    
    // Get survey by ID
    this.router.get('/:id',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.getSurveyById(req, res);
    });
    
    // Add questions to survey
    this.router.post('/addQuestionToSurvey/:id',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.addQuestionToSurvey(req, res);
    });
    
    // Add options to question
    this.router.post('/addOptionToQuestion/:id',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.addOptionToQuestion(req, res);
    });
    
    // Add multiple questions to survey
    this.router.post('/addMultipleQuestionToSurvey/:id',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.addMultipleQuestionToSurvey(req, res);
    });
    
    // Delete a survey
    this.router.delete('/:id',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.deleteSurvey(req, res);
    });
    
    // Delete a question
    this.router.delete('/question/:questionId',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.deleteQuestion(req, res);
    });
    
    // Delete an option
    this.router.delete('/option/:optionId',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.deleteOption(req, res);
    });
    
    // Get survey responders
    this.router.get('/:id/responders',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.getSurveyResponders(req, res);
    });
    
    // Get answers for a specific question in a survey (optimized endpoint)
    this.router.get('/:surveyId/questions/:questionId/answers', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.getSurveyQuestionAnswers(req, res);
    });
    
    // Get answers by survey and user
    this.router.get('/:id/users/:userId/answers', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.getUserSurveyAnswers(req, res);
    });
    
    // Delete all answers from a specific user for a specific survey
    this.router.delete('/:surveyId/users/answers',tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.deleteUserSurveyAnswers(req, res);
    });
    
    // Delete a specific user's answer to a specific question
    this.router.delete('/question/:questionId/users/answer', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.deleteUserQuestionAnswer(req, res);
    });
    
    // Update a survey's title
    this.router.put('/:id/title', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.updateSurveyTitle(req, res);
    });
    
    // Update question with options
    this.router.put('/questions/:questionId', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.updateQuestion(req, res);
    });

    // Parent-child option routes
    
    // Add child option to parent option
    this.router.post('/options/:parentOptionId/children', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.addChildOption(req, res);
    });
    
    // Get child options of a parent option
    this.router.get('/options/:parentOptionId/children', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.getChildOptions(req, res);
    });
    
    // Get parent option of a child option
    this.router.get('/options/:childOptionId/parent', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.getParentOption(req, res);
    });
    
    // Remove child option
    this.router.delete('/options/:childOptionId/child', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.removeChildOption(req, res);
    });
    
    // Get options with children for a question
    this.router.get('/questions/:questionId/options-with-children', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.getOptionsWithChildren(req, res);
    });
    
    // Update option hierarchy for a question
    this.router.put('/questions/:questionId/option-hierarchy', tokenMiddleware, async (req: Request, res: Response) => {
      await this.surveyController.updateOptionHierarchy(req, res);
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}


