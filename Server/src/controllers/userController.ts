import { Request, Response } from "express";
import { UserService } from "../services/userService";
import { AuthenticatedRequest } from "../middlewares/tokenMiddleware";

export class UserController {
  private userService: UserService;
  
  constructor() {
    this.userService = new UserService();
  }
  
  async register(req: Request, res: Response) {
    try {
      const factoryId = req.body.factoryId;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const result = await this.userService.register(
        factoryId,
        req.body.username,
        req.body.name,
        req.body.surname,
        req.body.password,
        req.body.role,
        req.body.email,
        req.body.image
      );
      return res.json(result);
    } catch (err: any) {
      return res.status(401).json({ message: err.message });
    }
  }

  async login(req: Request, res: Response) {
    try {      
      const result = await this.userService.login(
        req.body.username,
        req.body.password
      );
      return res.json(result);
    } catch (err: any) {
      return res.status(401).json({ message: err.message });
    }
  }

  async isLogin(req: Request, res: Response) {
    try {
      if((req as AuthenticatedRequest).user){
        return res.json((req as AuthenticatedRequest).user);
      }
      else {
        return res.status(401).json({ message: "Unauthorized" });
      }
    } catch (err: any) {
      return res.status(401).json({ message: err.message });
    }
  }

  async getUsersByFactoryId(req: Request, res: Response) {
    try {
      const { role, sortBy, sortOrder } = req.query;
      const factoryId = req.query.factoryId as string || req.body.factoryId;

      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const result = await this.userService.getUsersByFactoryId(
        factoryId,
        role as string | undefined,
        sortBy as 'username' | 'overallScore',
        sortOrder as 'ASC' | 'DESC'
      );
      return res.json(result);
    } catch (err: any) {
      return res.status(401).json({ message: err.message });
    }
  }

  async updateUserById(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      
      const factoryId = req.query.factoryId as string || req.body.factoryId;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      
      const result = await this.userService.updateUserById(userId, req.body);
      return res.json(result);
    } catch (err: any) {
      return res.status(401).json({ message: err.message });
    }
  }

  async deleteUser(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      
      console.log(`Soft deleting user ${id} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.userService.softDeleteUser(factoryId, id);
      res.status(200).json({ message: "User soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting user:', error);
      res.status(500).json({ error: error.message });
    }
  }
}
