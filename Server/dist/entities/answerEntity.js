"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Answer = void 0;
const typeorm_1 = require("typeorm");
const userEntity_1 = require("./userEntity");
const optionsEntity_1 = require("./optionsEntity");
const questionsEntity_1 = require("./questionsEntity");
let Answer = class Answer {
};
exports.Answer = Answer;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Answer.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => userEntity_1.User, (user) => user.answers),
    __metadata("design:type", userEntity_1.User)
], Answer.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => questionsEntity_1.Question, (question) => question.answers),
    __metadata("design:type", questionsEntity_1.Question)
], Answer.prototype, "question", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], Answer.prototype, "optionId", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { nullable: true }),
    __metadata("design:type", String)
], Answer.prototype, "answerText", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => optionsEntity_1.Option, (option) => option.id, { nullable: true }),
    __metadata("design:type", optionsEntity_1.Option)
], Answer.prototype, "option", void 0);
exports.Answer = Answer = __decorate([
    (0, typeorm_1.Entity)()
], Answer);
