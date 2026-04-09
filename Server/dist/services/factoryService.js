"use strict";
// import { getRepository } from 'typeorm';
// import { Factory } from '../entities/factoryEntity';
// import { Survey } from '../entities/surveyEntity';
// export class FactoryService {
//   async addSurveyToFactory(factoryId: number, title: string): Promise<Survey> {
//     const factoryRepository = getRepository(Factory);
//     const surveyRepository = getRepository(Survey);
//     // Fabrikayı bul
//     const factory = await factoryRepository.findOne(factoryId, { relations: ['surveys'] });
//     if (!factory) {
//       throw new Error('Factory not found');
//     }
//     // Yeni anket oluştur
//     const newSurvey = surveyRepository.create({
//       title,
//       factory,
//     });
//     // Kaydet ve döndür
//     return await surveyRepository.save(newSurvey);
//   }
//   async getFactoryWithSurveys(factoryId: number): Promise<Factory> {
//     const factoryRepository = getRepository(Factory);
//     return await factoryRepository.findOne(factoryId, { relations: ['surveys'] });
//   }
// }
