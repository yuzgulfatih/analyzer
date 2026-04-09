import { ScoreType } from '../entities/scoreTypeEntity';
import { ScoreLogRepository } from '../repositories/scoreLogRepository';
import { ScoreTypeRepository } from '../repositories/scoreTypeRepository';
import { UserRepository } from '../repositories/userRepository';
import { ScoreLog } from '../entities/scoreLogEntity';

export class ScoreService {
  private scoreTypeRepository: ScoreTypeRepository;
  private scoreLogRepository: ScoreLogRepository;
  private userRepository: UserRepository;

  constructor() {
    this.scoreTypeRepository = new ScoreTypeRepository('');
    this.scoreLogRepository = new ScoreLogRepository('');
    this.userRepository = new UserRepository('');
  }

  async assignScores(factoryId: string, userId: number, scoreTypeId: number, detail: string) {
    const mainUserRepository = new UserRepository(''); // Ana veritabanından kullanıcı bilgisi
    const scoreTypeRepository = new ScoreTypeRepository(factoryId);
    const scoreLogRepository = new ScoreLogRepository(factoryId);
    
    const user = await mainUserRepository.findById(userId);
    if (!user) throw new Error('User not found');

    const scoreType = await scoreTypeRepository.findById(scoreTypeId);
    if (!scoreType) throw new Error('PointType not found');

    // Create score log
    const scoreLog = new ScoreLog();
    scoreLog.userId = userId;
    scoreLog.scoreType = { id: scoreTypeId } as any;
    scoreLog.detail = detail;
    const log = await scoreLogRepository.create(scoreLog);

    // Update user's total score
    user.overallScore += scoreType.scores;
    await mainUserRepository.save(user);

    return log;
  }

  async getUserLogs(factoryId: string, userId: number, scoreFilter?: 'positive' | 'negative') {
    const scoreLogRepository = new ScoreLogRepository(factoryId);
    return scoreLogRepository.getScoreLogsByUserId(userId);
  }

  async getOverallScore(factoryId: string, userId: number) {
    const mainUserRepository = new UserRepository(''); // Ana veritabanından kullanıcı bilgisi
    const user = await mainUserRepository.findById(userId);
    if (!user) throw new Error('User not found');
    return { userId, overallScore: user.overallScore };
  }

  async getScoreTypes(factoryId: string, sortBy?: 'name' | 'scores', sortOrder?: 'ASC' | 'DESC') {
    const scoreTypeRepository = new ScoreTypeRepository(factoryId);
    const result = await scoreTypeRepository.findAll(
      undefined,
      undefined,
      sortBy ? { [sortBy]: sortOrder || 'ASC' } : undefined
    );
    return result;
  }

  async setScoreType(factoryId: string, name: string, point: number) {
    const scoreTypeRepository = new ScoreTypeRepository(factoryId);
    const scoreType = new ScoreType();
    scoreType.factoryId = Number(factoryId);
    scoreType.scores = point;
    scoreType.name = name;
    return await scoreTypeRepository.save(scoreType);
  }

  async updateScoreType(factoryId: string, scoreTypeId: number, name: string, point: number) {
    const scoreTypeRepository = new ScoreTypeRepository(factoryId);
    
    // Önce scoreType'ın var olduğunu kontrol et
    const existingScoreType = await scoreTypeRepository.findById(scoreTypeId);
    if (!existingScoreType) {
      throw new Error('ScoreType not found');
    }

    // Update verisini hazırla
    const updateData = {
      name: name,
      scores: point
    };

    return await scoreTypeRepository.update(scoreTypeId, updateData);
  }

  async deleteScoreType(factoryId: string, scoreTypeId: number) {
    const scoreTypeRepository = new ScoreTypeRepository(factoryId);
    
    // Önce scoreType'ın var olduğunu kontrol et
    const existingScoreType = await scoreTypeRepository.findById(scoreTypeId);
    if (!existingScoreType) {
      throw new Error('ScoreType not found');
    }

    // İlgili score log'ları kontrol et - eğer kullanılmışsa silmeyi engelleyebiliriz
    const scoreLogRepository = new ScoreLogRepository(factoryId);
    const relatedLogs = await scoreLogRepository.findAll({ scoreType: { id: scoreTypeId } } as any);
    const logs = Array.isArray(relatedLogs) ? relatedLogs : relatedLogs.data;
    
    if (logs && logs.length > 0) {
      throw new Error('Cannot delete ScoreType. It has related score logs.');
    }

    return await scoreTypeRepository.delete(scoreTypeId);
  }

  async createScoreLog(factoryId: string, userId: number, scoreTypeId: number, detail: string): Promise<ScoreLog | Error> {
    try {
      const scoreLogRepository = new ScoreLogRepository(factoryId);
      const scoreLog = new ScoreLog();
      scoreLog.userId = userId;
      scoreLog.scoreType = { id: scoreTypeId } as any;
      scoreLog.detail = detail;
      return await scoreLogRepository.create(scoreLog);
    } catch (error: any) {
      console.error('Error creating score log:', error);
      return new Error(`Failed to create score log: ${error.message}`);
    }
  }

  async getScoreLogById(factoryId: string, id: number): Promise<ScoreLog | null | Error> {
    try {
      const scoreLogRepository = new ScoreLogRepository(factoryId);
      return await scoreLogRepository.findById(id);
    } catch (error: any) {
      console.error('Error getting score log:', error);
      return new Error(`Failed to get score log: ${error.message}`);
    }
  }

  async getScoreLogsByUserId(factoryId: string, userId: number): Promise<ScoreLog[] | Error> {
    try {
      const scoreLogRepository = new ScoreLogRepository(factoryId);
      const result = await scoreLogRepository.findAll({ userId } as any);
      return Array.isArray(result) ? result : result.data;
    } catch (error: any) {
      console.error('Error getting score logs by user ID:', error);
      return new Error(`Failed to get score logs: ${error.message}`);
    }
  }

  async getScoreLogsByScoreTypeId(factoryId: string, scoreTypeId: number): Promise<ScoreLog[] | Error> {
    try {
      const scoreLogRepository = new ScoreLogRepository(factoryId);
      const result = await scoreLogRepository.findAll({ scoreType: { id: scoreTypeId } } as any);
      return Array.isArray(result) ? result : result.data;
    } catch (error: any) {
      console.error('Error getting score logs by score type ID:', error);
      return new Error(`Failed to get score logs: ${error.message}`);
    }
  }

  async deleteScoreLog(factoryId: string, id: number): Promise<ScoreLog | null | Error> {
    try {
      const scoreLogRepository = new ScoreLogRepository(factoryId);
      const scoreLog = await scoreLogRepository.findById(id);
      if (!scoreLog) {
        return null;
      }
      return await scoreLogRepository.delete(id);
    } catch (error: any) {
      console.error('Error deleting score log:', error);
      return new Error(`Failed to delete score log: ${error.message}`);
    }
  }

  async softDeleteScoreLog(factoryId: string, id: number): Promise<ScoreLog | null | Error> {
    try {
      const scoreLogRepository = new ScoreLogRepository(factoryId);
      const scoreLog = await scoreLogRepository.findById(id);
      if (!scoreLog) {
        return null;
      }
      console.log(`Soft deleting score log ${id} - setting isActive = false`);
      await scoreLogRepository.update(id, { isActive: false });
      return scoreLog;
    } catch (error: any) {
      console.error('Error soft deleting score log:', error);
      return new Error(`Failed to soft delete score log: ${error.message}`);
    }
  }

  async softDeletePointType(factoryId: string, id: number): Promise<any> {
    try {
      const scoreTypeRepository = new ScoreTypeRepository(factoryId);
      const scoreType = await scoreTypeRepository.findById(id);
      if (!scoreType) {
        throw new Error('Score type not found');
      }
      console.log(`Soft deleting score type ${id} - setting isActive = false`);
      await scoreTypeRepository.update(id, { isActive: false });
      return scoreType;
    } catch (error: any) {
      console.error('Error soft deleting score type:', error);
      throw error;
    }
  }

  async updateScoreLog(factoryId: string, scoreLog: ScoreLog): Promise<ScoreLog | Error> {
    try {
      const scoreLogRepository = new ScoreLogRepository(factoryId);
      return await scoreLogRepository.save(scoreLog);
    } catch (error: any) {
      console.error('Error updating score log:', error);
      return new Error(`Failed to update score log: ${error.message}`);
    }
  }
}
