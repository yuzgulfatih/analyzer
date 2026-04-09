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
exports.AnswerService = void 0;
const answerEntity_1 = require("../entities/answerEntity");
const answerRepository_1 = require("../repositories/answerRepository");
class AnswerService {
    constructor() {
        this.answerRepository = new answerRepository_1.AnswerRepository;
    }
    // Kullanıcının cevabını kaydetme
    submitAnswer(userId, surveyId, answers) {
        return __awaiter(this, void 0, void 0, function* () {
            const answerEntities = answers.map((ans) => {
                const answer = new answerEntity_1.Answer();
                answer.user = { id: userId }; // Kullanıcıyı ilişkilendiriyoruz
                answer.question = { id: ans.questionId }; // Soruyu ilişkilendiriyoruz
                answer.optionId = ans.optionId ? ans.optionId : null; // Seçenek varsa ilişkilendir
                answer.answerText = ans.answerText || ""; // Açık uçlu cevaplar
                return answer;
            });
            // Cevapları veritabanına kaydediyoruz
            return this.answerRepository.submitAnswer(answerEntities);
        });
    }
    // Kullanıcının verdiği cevapları listeleme
    getAnswersByUser(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.answerRepository.findByUser(userId);
        });
    }
}
exports.AnswerService = AnswerService;
