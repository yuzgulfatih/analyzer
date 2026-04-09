import { Repository, FindOptionsRelations } from 'typeorm';
import { ScoreLog } from '../entities/scoreLogEntity';
import { BaseRepository } from './baseRepository';

export class ScoreLogRepository extends BaseRepository<ScoreLog> {
  protected entity = ScoreLog;

  constructor(factoryId: string) {
    super(factoryId);
  }

  async getScoreLogsByUserId(userId: number) {
    return this.findAll(
      { userId } as any,
      { scoreType: true },
      { date: 'DESC' } as any
    );
  }

  async getScoreLogsByScoreTypeId(scoreTypeId: number) {
    return this.findAll(
      { scoreType: { id: scoreTypeId } } as any,
      { scoreType: true },
      { date: 'DESC' } as any
    );
  }
}
