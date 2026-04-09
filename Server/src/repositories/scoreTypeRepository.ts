import { Repository, FindOptionsWhere, FindOptionsRelations, FindOptionsOrder } from 'typeorm';
import { AppDataSource } from '../utils/data-source';
import { ScoreType } from '../entities/scoreTypeEntity';
import { BaseRepository } from './baseRepository';

export class ScoreTypeRepository extends BaseRepository<ScoreType> {
  protected entity = ScoreType;

  constructor(factoryId: string) {
    super(factoryId);
  }

  async findAll(where?: FindOptionsWhere<ScoreType>, relations?: FindOptionsRelations<ScoreType>, order?: FindOptionsOrder<ScoreType>) {
    const repository = await this.getRepository();
    const query = repository.createQueryBuilder('scoreType')
      .where('scoreType.factoryId = :factoryId', { factoryId: Number(this.factoryId) });

    if (where) {
      Object.entries(where).forEach(([key, value]) => {
        query.andWhere(`scoreType.${key} = :${key}`, { [key]: value });
      });
    }

    if (order) {
      Object.entries(order).forEach(([key, value]) => {
        query.orderBy(`scoreType.${key}`, value as 'ASC' | 'DESC');
      });
    }

    return query.getMany();
  }

  async findById(id: number): Promise<ScoreType | null> {
    return super.findById(id);
  }

  async save(score: ScoreType): Promise<ScoreType> {
    return super.save(score);
  }

  async delete(id: number): Promise<ScoreType | null> {
    const scoreType = await this.findById(id);
    if (!scoreType) {
      return null;
    }
    return super.delete(id);
  }

  async update(id: number, updateData: Partial<ScoreType>): Promise<ScoreType | null> {
    const scoreType = await this.findById(id);
    if (!scoreType) {
      return null;
    }
    Object.assign(scoreType, updateData);
    return await this.save(scoreType);
  }
}
