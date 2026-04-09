"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
const typeorm_1 = require("typeorm");
const surveyEntity_1 = require("../entities/surveyEntity");
const answerEntity_1 = require("../entities/answerEntity");
const factoryEntity_1 = require("../entities/factoryEntity");
const optionsEntity_1 = require("../entities/optionsEntity");
const qrCodeEntity_1 = require("../entities/qrCodeEntity");
const questionsEntity_1 = require("../entities/questionsEntity");
const userEntity_1 = require("../entities/userEntity");
// export const AppDataSource = new DataSource({
//   type: 'postgres',
//   host: 'localhost', // PostgreSQL host adresi
//   port: 5432, // PostgreSQL portu (genellikle 5432)
//   username: 'postgres', // PostgreSQL kullanıcı adı
//   password: '1234Qwer', // PostgreSQL kullanıcı şifresi
//   database: 'analyzer', // Kullanmak istediğiniz veritabanı adı
//   synchronize: true, // Gerçek zamanlı schema güncelleme
//   logging: false, // Konsola SQL sorguları yazdırmak
//   entities: ["../entities/**/*.ts"] // Kullanılacak entity'ler
// });
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    host: '165.22.95.181', // PostgreSQL host adresi
    port: 5432, // PostgreSQL portu (genellikle 5432)
    username: 'postgres', // PostgreSQL kullanıcı adı
    password: '20analyzer16', // PostgreSQL kullanıcı şifresi
    database: 'analyzer', // Kullanmak istediğiniz veritabanı adı
    synchronize: true, // Gerçek zamanlı schema güncelleme
    logging: true, // Konsola SQL sorguları yazdırmak
    entities: [surveyEntity_1.Survey, answerEntity_1.Answer, factoryEntity_1.Factory, optionsEntity_1.Option, qrCodeEntity_1.QrCode, questionsEntity_1.Question, userEntity_1.User] // Kullanılacak entity'ler
});
