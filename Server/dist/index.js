"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const data_source_1 = require("./utils/data-source");
const answerRoutes_1 = require("./routes/answerRoutes");
const surveyRoutes_1 = require("./routes/surveyRoutes");
const qrCodeRoutes_1 = require("./routes/qrCodeRoutes");
const userRoutes_1 = require("./routes/userRoutes");
// Uygulama başlatılmadan önce veritabanı bağlantısını kuruyoruz
try {
    data_source_1.AppDataSource.initialize()
        .then(() => {
        console.log('Data Source has been initialized!');
        const app = (0, express_1.default)();
        app.use(express_1.default.json());
        // Route'ları ekliyoruz
        const surveyRouter = new surveyRoutes_1.SurveyRouter();
        app.use('/surveys', surveyRouter.getRouter());
        const answerRouter = new answerRoutes_1.AnswerRouter();
        app.use('/answers', answerRouter.getRouter());
        const qrCodeRouter = new qrCodeRoutes_1.QrCodeRouter();
        app.use('/qrCode', qrCodeRouter.getRouter());
        const userRouter = new userRoutes_1.UserRouter();
        app.use('/user', userRouter.getRouter());
        // Uygulamayı başlatıyoruz
        app.listen(3000, () => {
            console.log('Server is running on port 3000');
        });
    })
        .catch((error) => {
        console.error('Error during Data Source initialization', error);
    });
}
catch (err) {
    console.log(err);
}
