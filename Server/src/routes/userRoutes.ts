import { Router } from "express";
import { roleMiddleware } from "../middlewares/roleMiddleware";
import { UserController } from "../controllers/userController";
import { tokenMiddleware } from "../middlewares/tokenMiddleware";

export class UserRouter {
    private router: Router;
    private userController: UserController;

    constructor() {
        this.router = Router();
        this.userController = new UserController();
        this.initializeRoutes()
    }

    private initializeRoutes() {
        this.router.post("/register", async (req, res) => {await this.userController.register(req, res)});
        this.router.post("/login", async (req, res) => {await this.userController.login(req, res)});
        this.router.put("/updateUser/:userId", tokenMiddleware,async (req, res) => {await this.userController.updateUserById(req, res)});
        this.router.delete("/deleteUser/:userId", tokenMiddleware,async (req, res) => {await this.userController.deleteUser(req, res)});
        /**
         * @swagger
         * /:
         *   get:
         *     summary: Tüm kullanıcıları getir
         *     description: Sistemdeki tüm kullanıcıları getirir.
         *     responses:
         *       200:
         *         description: Başarılı işlem.
         */
        this.router.get("/isLogin", tokenMiddleware, async (req, res) => {await this.userController.isLogin(req, res)});
        this.router.get("/users", tokenMiddleware, async (req, res) => {await this.userController.getUsersByFactoryId(req, res)});
        this.router.get("/admin", tokenMiddleware, roleMiddleware(["admin"]), (req, res) => {
            res.send("Admin Page: Sadece admin erişebilir.");
        });
        this.router.get("/public", (req, res) => {res.send("Public Page: Herkes erişebilir.")});
    }


    public getRouter(): Router {
        return this.router;
    }
}