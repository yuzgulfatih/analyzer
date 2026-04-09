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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QrCodeService = void 0;
const qrCodeEntity_1 = require("../entities/qrCodeEntity");
const qrCodeRepository_1 = require("../repositories/qrCodeRepository");
const qrcode_1 = __importDefault(require("qrcode"));
class QrCodeService {
    constructor() {
        this.qrCodeRepository = new qrCodeRepository_1.QrCodeRepository;
    }
    // Yeni anket oluşturma
    createSurvey(url, surveyId) {
        return __awaiter(this, void 0, void 0, function* () {
            const qrCodeImage = yield qrcode_1.default.toDataURL(url);
            const qrCode = new qrCodeEntity_1.QrCode();
            qrCode.url = url;
            qrCode.qrCodeImage = qrCodeImage;
            qrCode.surveyId = surveyId;
            return this.qrCodeRepository.createQrCode(qrCode);
        });
    }
    redirectToUrl(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const qrCode = yield this.qrCodeRepository.getRedirectUrl(id);
            if (!qrCode) {
                return null;
            }
            return qrCode.url;
        });
    }
}
exports.QrCodeService = QrCodeService;
