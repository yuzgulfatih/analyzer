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
exports.SurveyService = void 0;
const optionsEntity_1 = require("../entities/optionsEntity");
const questionsEntity_1 = require("../entities/questionsEntity");
const surveyEntity_1 = require("../entities/surveyEntity");
const optionRepository_1 = require("../repositories/optionRepository");
const questionRepository_1 = require("../repositories/questionRepository");
const surveyRepository_1 = require("../repositories/surveyRepository");
class SurveyService {
    constructor() {
        this.surveyRepository = new surveyRepository_1.SurveyRepository;
        this.questionRepository = new questionRepository_1.QuestionRepository;
        this.optionRepository = new optionRepository_1.OptionRepository;
    }
    // Yeni anket oluşturma
    createSurvey(title, factoryId) {
        return __awaiter(this, void 0, void 0, function* () {
            const survey = new surveyEntity_1.Survey();
            survey.title = title;
            survey.factory = { id: factoryId }; // Fabrikaya ait ID
            return this.surveyRepository.saveSurvey(survey);
        });
    }
    // Tüm anketleri listeleme
    getAllSurveys() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.surveyRepository.getAllSurveys();
            }
            catch (error) {
                console.log("ERROR", error);
                return [];
            }
        });
    }
    // ID'ye göre bir anketi bulma
    getSurveyById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.surveyRepository.getSurveyById(id);
        });
    }
    addMultipleQuestionToSurvey(surveyId, questions) {
        return __awaiter(this, void 0, void 0, function* () {
            const survey = yield this.surveyRepository.getSurveyById(surveyId);
            if (!survey) {
                throw new Error('Survey not found');
            }
            questions.map((newQuestion) => __awaiter(this, void 0, void 0, function* () {
                const question = new questionsEntity_1.Question();
                question.survey = survey;
                question.type = newQuestion.type;
                question.questionText = newQuestion.questionText;
                yield this.questionRepository.create(question);
                if (newQuestion.type === 'multiple_choice' && newQuestion.options && newQuestion.options.length > 0) {
                    const optionEntities = newQuestion.options.map((newOption) => {
                        const option = new optionsEntity_1.Option();
                        option.optionText = newOption.optionText;
                        option.question = question;
                    });
                    yield this.optionRepository.create(optionEntities);
                }
            }));
            return survey;
        });
    }
    addQuestionToSurvey(id, questionText, type, options) {
        return __awaiter(this, void 0, void 0, function* () {
            const survey = yield this.surveyRepository.getSurveyById(id);
            if (!survey) {
                throw new Error('Survey not found');
            }
            const question = new questionsEntity_1.Question();
            question.survey = survey;
            question.type = type;
            question.questionText = questionText;
            const savedQuestion = this.questionRepository.create(question);
            if (type === 'multiple_choice' && options && options.length > 0) {
                const optionEntities = options.map((optionText) => {
                    const option = new optionsEntity_1.Option();
                    option.optionText = optionText;
                    option.question = question;
                });
                yield this.optionRepository.create(optionEntities);
            }
            return savedQuestion;
        });
    }
    addOptionToQuestion(id, optionText) {
        return __awaiter(this, void 0, void 0, function* () {
            const question = yield this.questionRepository.getQuestionById(id);
            if (!question) {
                throw new Error('Question not found');
            }
            const option = new optionsEntity_1.Option();
            option.optionText = optionText;
            option.question = question;
            return this.optionRepository.create([option]);
        });
    }
}
exports.SurveyService = SurveyService;
