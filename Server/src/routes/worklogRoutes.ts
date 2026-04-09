import { Router, Request, Response } from "express";
import { WorklogController } from "../controllers/worklogController";
import { tokenMiddleware } from "../middlewares/tokenMiddleware";

export class WorkLogRouter {
  private router: Router;
  private workLogController: WorklogController;

  constructor() {
    this.router = Router();
    this.workLogController = new WorklogController();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // Create a new worklog
    this.router.post("/create", tokenMiddleware, async (req: Request, res: Response) => {
      await this.workLogController.createWorklog(req, res);
    });

    // Update worklog end time (complete worklog)
    this.router.put("/update", tokenMiddleware, async (req: Request, res: Response) => {
      await this.workLogController.updateWorklog(req, res);
    });

    // Get user logs
    this.router.get("/logs/:userId", tokenMiddleware, async (req: Request, res: Response) => {
      await this.workLogController.getWorklogsByUserId(req, res);
    });

    // Get worklog by ID
    this.router.get("/:id", tokenMiddleware, async (req: Request, res: Response) => {
      await this.workLogController.getWorklogById(req, res);
    });

    // Get worklogs by machine ID
    this.router.get("/machine/:machineId", tokenMiddleware, async (req: Request, res: Response) => {
      await this.workLogController.getWorklogsByMachineId(req, res);
    });

    // Delete worklog
    this.router.delete("/:id", tokenMiddleware, async (req: Request, res: Response) => {
      await this.workLogController.deleteWorklog(req, res);
    });

    // Update worklog (general update)
    this.router.put("/:id", tokenMiddleware, async (req: Request, res: Response) => {
      await this.workLogController.updateWorklogGeneral(req, res);
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}
