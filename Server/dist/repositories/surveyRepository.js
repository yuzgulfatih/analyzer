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
exports.SurveyRepository = void 0;
const surveyEntity_1 = require("../entities/surveyEntity");
const data_source_1 = require("../utils/data-source");
class SurveyRepository {
    constructor() {
        this.surveyRepository = data_source_1.AppDataSource.getRepository(surveyEntity_1.Survey);
    }
    // Anketleri fabrikaya göre listelemek (Factory ile ilişkilendirilmiş)
    findByFactory(factoryId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.surveyRepository.find({
                where: { factory: { id: factoryId } },
                relations: ['questions', 'questions.options'], // İlişkili soruları ve seçenekleri dahil et
            });
        });
    }
    saveSurvey(survey) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.surveyRepository.save(survey);
        });
    }
    getAllSurveys() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.surveyRepository.find({
                    relations: ['factory', 'questions', 'questions.options'], // Anketle ilgili ilişkili verileri dahil et
                });
            }
            catch (error) {
                console.log("errr", error);
                return [];
            }
        });
    }
    getSurveyById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.surveyRepository.findOne({
                where: { id },
                relations: ['factory', 'questions', 'questions.options'],
            });
        });
    }
}
exports.SurveyRepository = SurveyRepository;
