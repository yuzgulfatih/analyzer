"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnswerRouter = void 0;
const express_1 = require("express");
const answerController_1 = require("../controllers/answerController");
class AnswerRouter {
    constructor() {
        this.router = (0, express_1.Router)();
        this.answerController = new answerController_1.AnswerController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.post('/submit', this.answerController.submitAnswers.bind(this.answerController));
    }
    getRouter() {
        return this.router;
    }
}
exports.AnswerRouter = AnswerRouter;
