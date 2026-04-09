import { Repository } from 'typeorm';
import { Factory } from '../entities/factoryEntity';
import { BaseRepository } from './baseRepository';

export class FactoryRepository extends BaseRepository<Factory> {
  protected entity = Factory;

  constructor(factoryId: string) {
    super(factoryId);
  }

  async createFactory(factoryData: Partial<Factory>): Promise<Factory> {
    const factory = new Factory();
    Object.assign(factory, factoryData);
    return await this.save(factory);
  }

  async getFactoryById(id: number): Promise<Factory | null> {
    return await this.findById(id);
  }

  async getFactoryByName(name: string): Promise<Factory | null> {
    const repository = await this.getRepository();
    return repository.findOne({ where: { name } });
  }
}
