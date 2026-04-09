import express from 'express';
import cors from 'cors';

import { AppDataSource } from './utils/data-source';
import { AnswerRouter } from './routes/answerRoutes';
import { SurveyRouter } from './routes/surveyRoutes';
import { QrCodeRouter } from './routes/qrCodeRoutes';
import { UserRouter } from './routes/userRoutes';
import { WorkLogRouter } from './routes/worklogRoutes';
import { MachineRouter } from './routes/machineRoutes';
import { ScoreLogRouter } from './routes/scoreLogRoutes';
import { AnalysisRouter } from './routes/analysisRoutes';
import { ExportRouter } from './routes/exportRoutes';
import swaggerDocs from './utils/swagger';
import { modbusClient } from './utils/modbusClient';
import { startMachineDataLogging } from './services/machinePerformanceService';

// Uygulama başlatılmadan önce veritabanı bağlantısını kuruyoruz
try{
AppDataSource.initialize()
  .then(async () => {
    console.log('Data Source has been initialized!');
    
    const app = express();
    app.use(express.json());
    app.use(cors());
    const MODBUS_HOST =  "127.0.0.1";
    const MODBUS_PORT =  5020;
    try {
      await modbusClient.connectTCP(MODBUS_HOST, { port: MODBUS_PORT });
      console.log(`Modbus TCP Bağlandı: ${MODBUS_HOST}:${MODBUS_PORT}`);
      startMachineDataLogging("1",1)
    } catch (error) {
      console.error("Modbus Bağlantı Hatası:", error);
    }

    // Route'ları ekliyoruz
    const surveyRouter = new SurveyRouter();
    app.use('/surveys', surveyRouter.getRouter());
    const answerRouter = new AnswerRouter();
    app.use('/answers', answerRouter.getRouter());
    const qrCodeRouter = new QrCodeRouter();
    app.use('/qrCode', qrCodeRouter.getRouter());
    const userRouter = new UserRouter();
    app.use('/user', userRouter.getRouter());
    const worklogRouter = new WorkLogRouter();
    app.use('/worklog', worklogRouter.getRouter());
    const machineRouter = new MachineRouter();
    app.use('/machine', machineRouter.getRouter());
    const scoreLogRouter = new ScoreLogRouter();
    app.use('/scorelog', scoreLogRouter.getRouter());
    const analysisRouter = new AnalysisRouter();
    app.use('/analysis', analysisRouter.getRouter());
    const exportRouter = new ExportRouter();
    app.use('/export', exportRouter.getRouter());

    swaggerDocs(app);

    // Uygulamayı başlatıyoruz
    app.listen(3000, () => {
      console.log('Server is running on port 3000');
    });
  })
  .catch((error) => {
    console.error('Error during Data Source initialization', error);
  });
} catch(err){console.log(err)}