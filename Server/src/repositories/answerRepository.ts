import { Repository } from 'typeorm';
import { Answer } from '../entities/answerEntity';
import { BaseRepository } from './baseRepository';
import { surveyTableMappingUtil } from '../utils/surveyTableMappingUtil';
import { WasteRepository } from './wasteRepository';
import { ProductionRepository } from './productionRepository';
import { DefectRepository } from './defectRepository';
import { OptionRepository } from './optionRepository';

export class AnswerRepository extends BaseRepository<Answer> {
    protected entity = Answer;

    constructor(factoryId: string) {
        super(factoryId);
    }

    async saveAnswer(answer: Answer) {
        return this.save(answer);
    }

    async findAnswerById(id: number) {
        return this.findById(id);
    }

    async getAnswersBySurveyId(surveyId: number) {
        const result = await this.findAll(
            { question: { survey: { id: surveyId } } } as any,
            { user: true, question: true, option: true } as any
        );
        return Array.isArray(result) ? result : result.data;
    }

    async getAnswersByUserId(userId: number) {
        const result = await this.findAll(
            { userId: userId } as any,
            { survey: true, question: true, option: true } as any
        );
        return Array.isArray(result) ? result : result.data;
    }

    async deleteAnswer(id: number) {
        try {
            const answer = await this.findById(id);
            if (!answer) {
                throw new Error(`Answer with ID ${id} not found`);
            }
            return this.delete(id);
        } catch (error) {
            console.error(`Error deleting answer with ID ${id}:`, error);
            throw error;
        }
    }

    async findByUser(userId: number) {
        const result = await this.findAll(
            { userId: userId } as any,
            { question: true, 'question.survey': true, option: true } as any
        );
        return Array.isArray(result) ? result : result.data;
    }

    async findByQuestionId(questionId: number) {
        const result = await this.findAll(
            { question: { id: questionId } } as any,
            { question: true, 'question.survey': true, option: true } as any
        );
        return Array.isArray(result) ? result : result.data;
    }

    async findBySurveyAndQuestion(questionId: number) {
        const repository = await this.getRepository();
        return repository.findOne({
            where: { question: { id: questionId } } as any,
            relations: { option: true }
        });
    }

    async submitAnswer(answerEntities: Answer[]) {
        if (answerEntities.length === 0) return [];
        return this.createMany(answerEntities);
    }

    async deleteAnswersBySurveyId(surveyId: number) {
        const result = await this.findAll(
            { question: { survey: { id: surveyId } } } as any
        );
        const answers = Array.isArray(result) ? result : result.data;
        if (answers.length === 0) {
            return [];
        }
        return this.deleteMany(answers.map((a: Answer) => a.id));
    }

    async deleteAnswersByQuestionId(questionId: number) {
        const result = await this.findAll(
            { question: { id: questionId } } as any
        );
        const answers = Array.isArray(result) ? result : result.data;
        if (answers.length === 0) {
            return [];
        }
        return this.deleteMany(answers.map((a: Answer) => a.id));
    }

    async deleteAnswersByOptionId(optionId: number) {
        const result = await this.findAll(
            { option: { id: optionId } } as any
        );
        const answers = Array.isArray(result) ? result : result.data;
        if (answers.length === 0) {
            return [];
        }
        return this.deleteMany(answers.map((a: Answer) => a.id));
    }

    async getDailyUserStats(userId: number, questionId: number) {
        const repository = await this.getRepository();
        const rawData = await repository.createQueryBuilder('answer')
            .select([
                "TO_CHAR(answer.createDate, 'Dy') AS day",
                "SUM(CAST(answer.answerText AS NUMERIC)) AS count",
                "machine.name AS machineName",
                "COALESCE(FLOOR(SUM(EXTRACT(EPOCH FROM (work_log.\"endTime\" - work_log.\"startTime\")) / 3600)), 0) || ' saat ' || " +
                "COALESCE(FLOOR(SUM(EXTRACT(EPOCH FROM (work_log.\"endTime\" - work_log.\"startTime\")) / 60) % 60), 0) || ' dakika' AS totalTime"
            ])
            .leftJoin("machine", "machine", "machine.id = answer.machineId")
            .leftJoin("work_log", "work_log", "work_log.\"userId\" = answer.\"userId\" AND work_log.\"machineId\" = answer.\"machineId\" AND DATE(work_log.\"startTime\") = CURRENT_DATE - INTERVAL '1 day'")
            .where('answer.userId = :userId', { userId })
            .andWhere('answer.questionId = :questionId', { questionId })
            .andWhere('answer.answerText ~ E\'^[0-9]+$\'')
            .andWhere("DATE(answer.createDate) = CURRENT_DATE - INTERVAL '1 day'")
            .groupBy("day, machine.name")
            .getRawMany();

        return rawData;
    }

    async getWeeklyUserStats(userId: number, questionId: number) {
        const repository = await this.getRepository();
        const rawData = await repository.createQueryBuilder('answer')
            .select([
                "TO_CHAR(answer.createDate, 'Dy') AS day",
                "SUM(CAST(answer.answerText AS NUMERIC)) AS count"
            ])
            .where('answer.userId = :userId', { userId })
            .andWhere('answer.questionId = :questionId', { questionId })
            .andWhere('answer.answerText ~ E\'^[0-9]+$\'')
            .andWhere("answer.createDate >= CURRENT_DATE - INTERVAL '7 days'")
            .groupBy("day")
            .getRawMany();

        return rawData;
    }

    async getMonthlyUserStats(userId: number, questionId: number) {
        const repository = await this.getRepository();
        const rawData = await repository.createQueryBuilder('answer')
            .select([
                "CEIL(EXTRACT('DAY' FROM answer.createDate - date_trunc('month', answer.createDate)) / 7.0) AS week",
                "SUM(CAST(answer.answerText AS NUMERIC)) AS count"
            ])
            .where('answer.userId = :userId', { userId })
            .andWhere('answer.questionId = :questionId', { questionId })
            .andWhere('answer.answerText ~ E\'^[0-9]+$\'')
            .andWhere("answer.createDate >= date_trunc('month', CURRENT_DATE)")
            .groupBy("week")
            .getRawMany();

        return rawData;
    }

    async getWeeklyMachineStats(machineId: number) {
        const repository = await this.getRepository();
        const rawData = await repository.createQueryBuilder('answer')
            .select([
                "TO_CHAR(answer.createDate, 'Dy') AS day",
                "SUM(CAST(answer.answerText AS NUMERIC)) AS count"
            ])
            .where('answer.machineId = :machineId', { machineId })
            .andWhere('answer.answerText ~ E\'^[0-9]+$\'')
            .andWhere("answer.createDate >= CURRENT_DATE - INTERVAL '7 days'")
            .groupBy("day")
            .getRawMany();

        return rawData;
    }

    async getMonthlyMachineStats(machineId: number) {
        const repository = await this.getRepository();
        const rawData = await repository.createQueryBuilder('answer')
            .select([
                "CEIL(EXTRACT('DAY' FROM answer.createDate - date_trunc('month', answer.createDate)) / 7.0) AS week",
                "SUM(CAST(answer.answerText AS NUMERIC)) AS count"
            ])
            .where('answer.machineId = :machineId', { machineId })
            .andWhere('answer.answerText ~ E\'^[0-9]+$\'')
            .andWhere("answer.createDate >= date_trunc('month', CURRENT_DATE)")
            .groupBy("week")
            .getRawMany();

        return rawData;
    }

    async getDailyMachineStats(machineId: number) {
        const repository = await this.getRepository();
        const rawData = await repository.createQueryBuilder('answer')
            .select([
                "TO_CHAR(answer.createDate, 'Dy') AS day",
                "SUM(CAST(answer.answerText AS NUMERIC)) AS count"
            ])
            .where('answer.machineId = :machineId', { machineId })
            .andWhere('answer.answerText ~ E\'^[0-9]+$\'')
            .andWhere("DATE(answer.createDate) = CURRENT_DATE - INTERVAL '1 day'")
            .groupBy("day")
            .getRawMany();

        return rawData;
    }

    async getUserSurveyAnswers(userId: number, surveyId: number) {
        try {
            // First check if this survey has a specialized table
            const shouldRedirect = surveyTableMappingUtil.shouldRedirectToSpecialTable(surveyId);
            const targetTable = surveyTableMappingUtil.getTargetTable(surveyId);
            
            if (shouldRedirect && targetTable !== 'answer') {
                console.log(`Survey ${surveyId} should be checked in specialized table: ${targetTable}`);
                
                // Try to get answers from specialized table first
                const specializedAnswers = await this.getAnswersFromSpecializedTable(userId, surveyId, targetTable);
                
                if (specializedAnswers && specializedAnswers.length > 0) {
                    console.log(`Found ${specializedAnswers.length} answers in specialized table ${targetTable}`);
                    return specializedAnswers;
                }
                
                console.log(`No answers found in specialized table ${targetTable}, checking general answer table`);
            }
            
            // Fallback to general answer table
            const repository = await this.getRepository();
            return await repository.createQueryBuilder('answer')
                .innerJoin('answer.question', 'question')
                .innerJoin('question.survey', 'survey')
                .leftJoin('answer.option', 'option')
                .leftJoin('question.options', 'question_options')
                .where('answer.userId = :userId', { userId })
                .andWhere('survey.id = :surveyId', { surveyId })
                .select([
                    'answer.id',
                    'answer.answerText',
                    'answer.createDate',
                    'question.id',
                    'question.questionText',
                    'question.type',
                    'option.id',
                    'option.optionText'
                ])
                .orderBy('question.id', 'ASC')
                .getMany();
        } catch (error: any) {
            console.error('Error fetching user survey answers:', error);
            throw new Error(`Failed to fetch user survey answers: ${error.message}`);
        }
    }

    private async getAnswersFromSpecializedTable(userId: number, surveyId: number, targetTable: string): Promise<any[]> {
        try {
            const factoryId = this.factoryId;
            
            switch (targetTable) {
                case 'waste':
                    return await this.getWasteAnswers(factoryId, userId, surveyId);
                case 'production':
                    return await this.getProductionAnswers(factoryId, userId, surveyId);
                case 'defect':
                    return await this.getDefectAnswers(factoryId, userId, surveyId);
                default:
                    console.warn(`Unknown specialized table: ${targetTable}`);
                    return [];
            }
        } catch (error: any) {
            console.error(`Error fetching answers from specialized table ${targetTable}:`, error);
            return [];
        }
    }

    private async getWasteAnswers(factoryId: string, userId: number, surveyId: number): Promise<any[]> {
        try {
            const wasteRepository = new WasteRepository(factoryId);
            const wasteRecords = await wasteRepository.getWasteByUser(userId);
            const records = Array.isArray(wasteRecords) ? wasteRecords : wasteRecords.data;
            
            if (!records || records.length === 0) {
                return [];
            }

            // Convert waste records to answer format
            const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
            if (!fieldMapping) {
                return [];
            }

            const answers = [];
            
            for (const wasteRecord of records) {
                // Map each field to its corresponding question
                for (const [fieldName, fieldConfig] of Object.entries(fieldMapping)) {
                    const questionId = fieldConfig.questionId;
                    const value = (wasteRecord as any)[fieldName];
                    
                    if (value !== undefined && value !== null) {
                        const answer = {
                            id: `waste_${wasteRecord.id}_${questionId}`,
                            answerText: fieldConfig.type === 'option' ? '' : String(value),
                            createDate: wasteRecord.createDate,
                            question: {
                                id: questionId,
                                questionText: fieldConfig.description,
                                type: this.mapFieldTypeToQuestionType(fieldConfig.type)
                            },
                            option: fieldConfig.type === 'option' ? {
                                id: value,
                                optionText: await this.getOptionText(factoryId, value)
                            } : null
                        };
                        answers.push(answer);
                    }
                }
            }
            
            return answers;
        } catch (error: any) {
            console.error('Error fetching waste answers:', error);
            return [];
        }
    }

    private async getProductionAnswers(factoryId: string, userId: number, surveyId: number): Promise<any[]> {
        try {
            const productionRepository = new ProductionRepository(factoryId);
            const productionRecords = await productionRepository.getProductionByUser(userId);
            const records = Array.isArray(productionRecords) ? productionRecords : productionRecords.data;
            
            if (!records || records.length === 0) {
                return [];
            }

            // Convert production records to answer format
            const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
            if (!fieldMapping) {
                return [];
            }

            const answers = [];
            
            for (const productionRecord of records) {
                // Map each field to its corresponding question
                for (const [fieldName, fieldConfig] of Object.entries(fieldMapping)) {
                    const questionId = fieldConfig.questionId;
                    const value = (productionRecord as any)[fieldName];
                    
                    if (value !== undefined && value !== null) {
                        const answer = {
                            id: `production_${productionRecord.id}_${questionId}`,
                            answerText: fieldConfig.type === 'option' ? '' : String(value),
                            createDate: productionRecord.createDate,
                            question: {
                                id: questionId,
                                questionText: fieldConfig.description,
                                type: this.mapFieldTypeToQuestionType(fieldConfig.type)
                            },
                            option: fieldConfig.type === 'option' ? {
                                id: value,
                                optionText: await this.getOptionText(factoryId, value)
                            } : null
                        };
                        answers.push(answer);
                    }
                }
            }
            
            return answers;
        } catch (error: any) {
            console.error('Error fetching production answers:', error);
            return [];
        }
    }

    private async getDefectAnswers(factoryId: string, userId: number, surveyId: number): Promise<any[]> {
        try {
            const defectRepository = new DefectRepository(factoryId);
            const defectRecords = await defectRepository.getDefectsByUser(userId);
            const records = Array.isArray(defectRecords) ? defectRecords : defectRecords.data;
            
            if (!records || records.length === 0) {
                return [];
            }

            // Convert defect records to answer format
            const fieldMapping = surveyTableMappingUtil.getFieldMapping(surveyId);
            if (!fieldMapping) {
                return [];
            }

            const answers = [];
            
            for (const defectRecord of records) {
                // Map each field to its corresponding question
                for (const [fieldName, fieldConfig] of Object.entries(fieldMapping)) {
                    const questionId = fieldConfig.questionId;
                    const value = (defectRecord as any)[fieldName];
                    
                    if (value !== undefined && value !== null) {
                        const answer = {
                            id: `defect_${defectRecord.id}_${questionId}`,
                            answerText: fieldConfig.type === 'option' ? '' : String(value),
                            createDate: defectRecord.createDate,
                            question: {
                                id: questionId,
                                questionText: fieldConfig.description,
                                type: this.mapFieldTypeToQuestionType(fieldConfig.type)
                            },
                            option: fieldConfig.type === 'option' ? {
                                id: value,
                                optionText: await this.getOptionText(factoryId, value)
                            } : null
                        };
                        answers.push(answer);
                    }
                }
            }
            
            return answers;
        } catch (error: any) {
            console.error('Error fetching defect answers:', error);
            return [];
        }
    }

    private mapFieldTypeToQuestionType(fieldType: string): string {
        switch (fieldType) {
            case 'option':
                return 'multiple_choice';
            case 'numeric':
                return 'numeric';
            case 'datetime':
                return 'datetime';
            case 'text':
                return 'text';
            default:
                return 'text';
        }
    }

    private async getOptionText(factoryId: string, optionId: number): Promise<string> {
        try {
            const optionRepository = new OptionRepository(factoryId);
            const option = await optionRepository.findById(optionId);
            return option ? option.optionText : `Option ${optionId}`;
        } catch (error) {
            console.error('Error fetching option text:', error);
            return `Option ${optionId}`;
        }
    }

    async deleteUserSurveyAnswers(userId: number, surveyId: number) {
        try {
            const result = await this.findAll(
                {
                    userId: userId,
                    question: { survey: { id: surveyId } }
                } as any
            );
            const answers = Array.isArray(result) ? result : result.data;

            if (answers.length === 0) {
                return { affected: 0 };
            }

            await this.deleteMany(answers.map((a: Answer) => a.id));
            return { affected: answers.length };
        } catch (error: any) {
            console.error('Error deleting user survey answers:', error);
            throw new Error(`Failed to delete user survey answers: ${error.message}`);
        }
    }

    async deleteUserQuestionAnswer(userId: number, questionId: number) {
        try {
            const repository = await this.getRepository();
            const answer = await repository.findOne({
                where: {
                    userId: userId,
                    question: { id: questionId }
                } as any
            });

            if (!answer) {
                return { affected: 0 };
            }

            await this.delete(answer.id);
            return { affected: 1 };
        } catch (error: any) {
            console.error('Error deleting user question answer:', error);
            throw new Error(`Failed to delete user question answer: ${error.message}`);
        }
    }
}
