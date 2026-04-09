import { DataSource, Repository, EntityTarget, ObjectLiteral, IsNull } from 'typeorm';
import { Survey } from '../entities/surveyEntity';
import { Answer } from '../entities/answerEntity';
import { Factory } from '../entities/factoryEntity';
import { Option } from '../entities/optionsEntity';
import { QrCode } from '../entities/qrCodeEntity';
import { Question } from '../entities/questionsEntity';
import { User } from '../entities/userEntity';
import { WorkLog } from '../entities/workLogEntity';
import { Machine } from '../entities/machineEntity';
import { ScoreLog } from '../entities/scoreLogEntity';
import { ScoreType } from '../entities/scoreTypeEntity';
import { MachinePerformanceMetrics } from '../entities/machinePerformanceMetricsEntity';
import { Waste } from '../entities/wasteEntity';
import { Production } from '../entities/productionEntity';
import { Defect } from '../entities/defectEntity';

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

// Ana veritabanı bağlantısı
export const AppDataSource = new DataSource({
    type: 'postgres',
    host: '165.22.95.181',
    port: 5432,
    username: 'postgres',
    password: '20analyzer16',
    database: 'analyzer',
    synchronize: true,
    logging: false,
    entities: [Survey, Answer, Factory, Option, QrCode, Question, User, WorkLog, Machine, ScoreLog, ScoreType, MachinePerformanceMetrics]
});

// Factory-spesifik veritabanı bağlantıları için Map
const factoryConnections = new Map<string, DataSource>();

const dataSources: { [key: string]: DataSource } = {};

// Factory veritabanı bağlantısı oluşturma fonksiyonu
export async function getFactoryDataSource(factoryId: string): Promise<DataSource> {
    if (dataSources[factoryId]) {
        return dataSources[factoryId];
    }

    const dataSource = new DataSource({
        type: 'postgres',
        host: '165.22.95.181',
        port: 5432,
        username: 'postgres',
        password: '20analyzer16',
        database: `factory_${factoryId}`,
        synchronize: true,
        logging: false,
        entities: [Survey, Question, Option, Answer, Machine, WorkLog, ScoreLog, ScoreType, Factory, QrCode, Waste, Production, Defect],
        migrations: [],
        subscribers: [],
    });

    await dataSource.initialize();
    dataSources[factoryId] = dataSource;
    return dataSource;
}

// Mevcut answer kayıtlarındaki surveyId'leri güncelleme fonksiyonu
export async function updateAnswerSurveyIds(factoryId: string): Promise<void> {
    const dataSource = await getFactoryDataSource(factoryId);
    const answerRepository = dataSource.getRepository(Answer);
    
    // SurveyId'si null olan answer'ları getir
    const answersToUpdate = await answerRepository.find({
        where: { surveyId: IsNull() },
        relations: ['question', 'question.survey']
    });
    
    console.log(`Found ${answersToUpdate.length} answers to update for factory ${factoryId}`);
    
    // Her answer'ı güncelle
    for (const answer of answersToUpdate) {
        if (answer.question?.survey?.id) {
            answer.surveyId = answer.question.survey.id;
            await answerRepository.save(answer);
        }
    }
    
    console.log(`Updated answer surveyIds for factory ${factoryId}`);
}

// Factory veritabanı bağlantısını force sync etme fonksiyonu
export async function forceSyncFactoryDatabase(factoryId: string): Promise<void> {
    // Mevcut connection'ı kapat
    if (dataSources[factoryId]) {
        await dataSources[factoryId].destroy();
        delete dataSources[factoryId];
    }

    // Yeni connection'ı sync ile oluştur
    const dataSource = new DataSource({
        type: 'postgres',
        host: '165.22.95.181',
        port: 5432,
        username: 'postgres',
        password: '20analyzer16',
        database: `factory_${factoryId}`,
        synchronize: true,
        logging: false, // Logging kapalı
        entities: [Survey, Question, Option, Answer, Machine, WorkLog, ScoreLog, ScoreType, Factory, QrCode, Waste, Production, Defect],
        dropSchema: false, // Schema'yı silme, sadece sync et
        migrations: [],
        subscribers: [],
    });

    await dataSource.initialize();
    dataSources[factoryId] = dataSource;
    
    // Sync'ten sonra mevcut answer kayıtlarını güncelle
    await updateAnswerSurveyIds(factoryId);
    
    console.log(`Factory ${factoryId} database synchronized successfully`);
}

// Tüm factory bağlantılarını kapatma fonksiyonu
export async function closeAllFactoryConnections(): Promise<void> {
    for (const connection of factoryConnections.values()) {
        if (connection.isInitialized) {
            await connection.destroy();
        }
    }
    factoryConnections.clear();
}

// Repository factory fonksiyonu
export async function getRepository<T extends ObjectLiteral>(entity: EntityTarget<T>, factoryId?: string): Promise<Repository<T>> {
    if (factoryId) {
        const factoryDataSource = await getFactoryDataSource(factoryId);
        return factoryDataSource.getRepository(entity);
    }
    return AppDataSource.getRepository(entity);
}
