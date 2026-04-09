"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SurveyRouter = void 0;
const express_1 = require("express");
const surveyController_1 = require("../controllers/surveyController");
class SurveyRouter {
    constructor() {
        this.router = (0, express_1.Router)();
        this.surveyController = new surveyController_1.SurveyController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.post('/create', this.surveyController.createSurvey.bind(this.surveyController));
        this.router.get('/', this.surveyController.getAllSurveys.bind(this.surveyController));
        this.router.get('/:id', this.surveyController.getSurveyById.bind(this.surveyController));
        this.router.post('/addQuestionToSurvey/:id', this.surveyController.addQuestionToSurvey.bind(this.surveyController));
        this.router.post('/addOptionToQuestion/:id', this.surveyController.addOptionToQuestion.bind(this.surveyController));
        this.router.post('/addMultipleQuestionToSurvey/:id', this.surveyController.addMultipleQuestionToSurvey.bind(this.surveyController)); //TODO
    }
    getRouter() {
        return this.router;
    }
}
exports.SurveyRouter = SurveyRouter;
