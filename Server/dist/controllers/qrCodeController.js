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
exports.QrCodeController = void 0;
const qrCodeService_1 = require("../services/qrCodeService");
class QrCodeController {
    constructor() {
        this.qrCodeService = new qrCodeService_1.QrCodeService();
    }
    createQrCode(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { url, surveyId } = req.body;
            const qrCode = yield this.qrCodeService.createSurvey(url, surveyId);
            res.status(201).json(qrCode);
        });
    }
    redirectToUrl(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { id } = req.params;
            const url = yield this.qrCodeService.redirectToUrl(id);
            res.status(201).json(url);
        });
    }
}
exports.QrCodeController = QrCodeController;
