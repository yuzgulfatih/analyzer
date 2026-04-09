"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QrCodeRouter = void 0;
const express_1 = require("express");
const qrCodeController_1 = require("../controllers/qrCodeController");
class QrCodeRouter {
    constructor() {
        this.router = (0, express_1.Router)();
        this.qrCodeController = new qrCodeController_1.QrCodeController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.post('/generate', this.qrCodeController.createQrCode.bind(this.qrCodeController));
        this.router.get('/redirect/:id', this.qrCodeController.redirectToUrl.bind(this.qrCodeController));
    }
    getRouter() {
        return this.router;
    }
}
exports.QrCodeRouter = QrCodeRouter;
