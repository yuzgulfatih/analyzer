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
exports.AnswerRepository = void 0;
const answerEntity_1 = require("../entities/answerEntity");
const data_source_1 = require("../utils/data-source");
class AnswerRepository {
    constructor() {
        this.answerRepository = data_source_1.AppDataSource.getRepository(answerEntity_1.Answer);
    }
    // Kullanıcıya ait cevapları almak
    findByUser(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.answerRepository.find({
                where: { user: { id: userId } },
                relations: ['survey', 'question', 'option'], // İlişkili anket, soru ve seçenekler
            });
        });
    }
    // Anket ve soru ID'ye göre cevabı almak
    findBySurveyAndQuestion(questionId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.answerRepository.findOne({
                where: {
                    question: { id: questionId },
                },
                relations: ['option'], // Seçenek ile ilişkili veriyi de dahil et
            });
        });
    }
    submitAnswer(answerEntities) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log("answerEntities", answerEntities);
            return this.answerRepository.save(answerEntities);
        });
    }
}
exports.AnswerRepository = AnswerRepository;
