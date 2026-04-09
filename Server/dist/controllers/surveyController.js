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
exports.SurveyController = void 0;
const surveyServices_1 = require("../services/surveyServices");
class SurveyController {
    constructor() {
        this.surveyService = new surveyServices_1.SurveyService();
    }
    createSurvey(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { title, factoryId } = req.body;
            const survey = yield this.surveyService.createSurvey(title, factoryId);
            res.status(201).json(survey);
        });
    }
    getAllSurveys(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const surveys = yield this.surveyService.getAllSurveys();
            res.json(surveys);
        });
    }
    getSurveyById(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const survey = yield this.surveyService.getSurveyById(+req.params.id);
            res.json(survey);
        });
    }
    addQuestionToSurvey(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { questionText, type, options } = req.body;
            const surveyId = +req.params.id;
            const question = yield this.surveyService.addQuestionToSurvey(surveyId, questionText, type, options);
            res.status(201).json(question);
        });
    }
    addMultipleQuestionToSurvey(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { questions } = req.body;
            const surveyId = +req.params.id;
            const question = yield this.surveyService.addMultipleQuestionToSurvey(surveyId, questions);
            res.status(201).json(question);
        });
    }
    addOptionToQuestion(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { optionText } = req.body;
            const questionId = +req.params.id;
            const option = yield this.surveyService.addOptionToQuestion(questionId, optionText);
            res.status(201).json(option);
        });
    }
}
exports.SurveyController = SurveyController;
