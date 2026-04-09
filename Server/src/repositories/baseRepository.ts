import { Repository, ObjectLiteral, FindOptionsWhere, FindOptionsRelations, FindOptionsOrder, SelectQueryBuilder, DeepPartial } from 'typeorm';
import { getRepository } from '../utils/data-source';

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface EntityWithId {
  id: number;
}

export abstract class BaseRepository<T extends ObjectLiteral & EntityWithId> {
  protected factoryId: string;
  protected abstract entity: new () => T;

  constructor(factoryId: string) {
    this.factoryId = factoryId;
    console.log(`[BaseRepository] Created for factoryId: ${factoryId}`);
  }

  protected async getRepository(): Promise<Repository<T>> {
    console.log(`[BaseRepository] getRepository called for factoryId: ${this.factoryId}, entity: ${this.entity.name}`);
    const repo = await getRepository(this.entity, this.factoryId);
    console.log(`[BaseRepository] Repository created for database: factory_${this.factoryId}`);
    return repo;
  }

  protected createQueryBuilder(alias: string = 'entity'): Promise<SelectQueryBuilder<T>> {
    return this.getRepository().then(repo => repo.createQueryBuilder(alias));
  }

  async create(entity: T): Promise<T> {
    const repository = await this.getRepository();
    return repository.save(entity);
  }

  async createMany(entities: DeepPartial<T>[]): Promise<T[]> {
    const repository = await this.getRepository();
    return repository.save(entities);
  }

  async findById(id: number, relations?: FindOptionsRelations<T>): Promise<T | null> {
    const repository = await this.getRepository();
    const where: FindOptionsWhere<T> = { id } as FindOptionsWhere<T>;
    return repository.findOne({
      where,
      relations,
    });
  }

  async findAll(
    where?: FindOptionsWhere<T>,
    relations?: FindOptionsRelations<T>,
    order?: FindOptionsOrder<T>,
    pagination?: PaginationOptions
  ): Promise<PaginatedResult<T> | T[]> {
    console.log(`[BaseRepository] findAll called for factoryId: ${this.factoryId}, entity: ${this.entity.name}`);
    console.log(`[BaseRepository] Query conditions:`, { where, relations, order, pagination });
    
    const repository = await this.getRepository();
    
    if (pagination) {
      console.log(`[BaseRepository] Executing paginated query...`);
      const [data, total] = await repository.findAndCount({
        where,
        relations,
        order,
        skip: (pagination.page - 1) * pagination.limit,
        take: pagination.limit,
      });

      console.log(`[BaseRepository] Paginated result: ${data.length} items, total: ${total}`);
      return {
        data,
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(total / pagination.limit),
      };
    }

    console.log(`[BaseRepository] Executing simple find query...`);
    const result = await repository.find({
      where,
      relations,
      order,
    });
    
    console.log(`[BaseRepository] Simple find result: ${result.length} items found`);
    if (result.length > 0) {
      console.log(`[BaseRepository] First item sample:`, result[0]);
    }
    
    return result;
  }

  async update(id: number, entity: Partial<T>): Promise<T | null> {
    const repository = await this.getRepository();
    const existingEntity = await this.findById(id);
    if (!existingEntity) {
      return null;
    }
    Object.assign(existingEntity, entity);
    return repository.save(existingEntity);
  }

  async updateMany(entities: { id: number } & Partial<T>[]): Promise<T[]> {
    const repository = await this.getRepository();
    const existingEntities = await Promise.all(
      entities.map(e => this.findById(Number(e.id)))
    );
    
    const validEntities = existingEntities.filter((e, i) => {
      if (!e) {
        console.warn(`Entity with id ${entities[i].id} not found`);
        return false;
      }
      return true;
    }) as T[];

    if (validEntities.length === 0) {
      return [];
    }

    const updatedEntities = validEntities.map((entity, index) => {
      Object.assign(entity, entities[index]);
      return entity;
    });

    return repository.save(updatedEntities);
  }

  async delete(id: number): Promise<T | null> {
    const repository = await this.getRepository();
    const entity = await this.findById(id);
    if (!entity) {
      return null;
    }
    return repository.remove(entity);
  }

  async deleteMany(ids: number[]): Promise<T[]> {
    const repository = await this.getRepository();
    const entities = await Promise.all(ids.map(id => this.findById(id)));
    const validEntities = entities.filter((e): e is NonNullable<typeof e> => e !== null);
    
    if (validEntities.length === 0) {
      return [];
    }

    return repository.remove(validEntities);
  }

  async softDelete(id: number): Promise<boolean> {
    const repository = await this.getRepository();
    const result = await repository.softDelete(id);
    return result.affected ? result.affected > 0 : false;
  }

  async softDeleteMany(ids: number[]): Promise<boolean> {
    const repository = await this.getRepository();
    const result = await repository.softDelete(ids);
    return result.affected ? result.affected > 0 : false;
  }

  async restore(id: number): Promise<boolean> {
    const repository = await this.getRepository();
    const result = await repository.restore(id);
    return result.affected ? result.affected > 0 : false;
  }

  async restoreMany(ids: number[]): Promise<boolean> {
    const repository = await this.getRepository();
    const result = await repository.restore(ids);
    return result.affected ? result.affected > 0 : false;
  }

  async save(entity: T): Promise<T> {
    const repository = await this.getRepository();
    return repository.save(entity);
  }

  async count(where?: FindOptionsWhere<T>): Promise<number> {
    const repository = await this.getRepository();
    return repository.count({ where });
  }

  async exists(where: FindOptionsWhere<T>): Promise<boolean> {
    const count = await this.count(where);
    return count > 0;
  }
} 