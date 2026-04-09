"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRouter = void 0;
const express_1 = require("express");
const roleMiddleware_1 = require("../middlewares/roleMiddleware");
const userController_1 = require("../controllers/userController");
const tokenMiddleware_1 = require("../middlewares/tokenMiddleware");
class UserRouter {
    constructor() {
        this.router = (0, express_1.Router)();
        this.userController = new userController_1.UserController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.post("/register", (req, res) => __awaiter(this, void 0, void 0, function* () { yield this.userController.register(req, res); }));
        this.router.post("/login", (req, res) => __awaiter(this, void 0, void 0, function* () { yield this.userController.login(req, res); }));
        this.router.get("/admin", tokenMiddleware_1.tokenMiddleware, (0, roleMiddleware_1.roleMiddleware)(["admin"]), (req, res) => {
            res.send("Admin Page: Sadece admin erişebilir.");
        });
        this.router.get("/public", (req, res) => { res.send("Public Page: Herkes erişebilir."); });
    }
    getRouter() {
        return this.router;
    }
}
exports.UserRouter = UserRouter;
