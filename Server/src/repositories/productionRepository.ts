import { Repository } from 'typeorm';
import { Production } from '../entities/productionEntity';
import { BaseRepository } from './baseRepository';

export class ProductionRepository extends BaseRepository<Production> {
  protected entity = Production;

  constructor(factoryId: string) {
    super(factoryId);
  }

  // Get all production records with their option relations loaded
  async getAllProductionWithOptions() {
    const repository = await this.getRepository();
    
    const rawData = await repository.createQueryBuilder('production')
      .leftJoinAndSelect('production.productionData', 'productionDataOption')
      .select([
        'production.id',
        'production.productionDataId',
        'production.workOrderNumber',
        'production.productionQuantity',
        'production.userId',
        'production.notes',
        'production.createDate',
        'production.isActive',
        'productionDataOption.id',
        'productionDataOption.optionText',
        'productionDataOption.isActive'
      ])
      .orderBy('production.createDate', 'DESC')
      .getMany();

    return rawData;
  }

  // Get production records by production data option ID
  async getProductionByData(productionDataId: number) {
    return this.findAll(
      { productionDataId } as any,
      { productionData: true },
      { createDate: 'DESC' } as any
    );
  }

  // Get production records by user ID
  async getProductionByUser(userId: number) {
    return this.findAll(
      { userId } as any,
      { productionData: true },
      { createDate: 'DESC' } as any
    );
  }

  // Get production records by work order number
  async getProductionByWorkOrder(workOrderNumber: string) {
    return this.findAll(
      { workOrderNumber } as any,
      { productionData: true },
      { createDate: 'DESC' } as any
    );
  }

  // Get production records within a date range
  async getProductionByDateRange(startDate: Date, endDate: Date) {
    const repository = await this.getRepository();
    return repository.createQueryBuilder('production')
      .leftJoinAndSelect('production.productionData', 'productionData')
      .where('production.createDate BETWEEN :startDate AND :endDate', { startDate, endDate })
      .orderBy('production.createDate', 'DESC')
      .getMany();
  }

  // Create a new production record
  async createProduction(productionData: Partial<Production>): Promise<Production> {
    const production = new Production();
    Object.assign(production, productionData);
    return await this.save(production);
  }

  // Get production record by ID with all relations
  async getProductionById(id: number): Promise<Production | null> {
    return await this.findById(id, { 
      productionData: true
    });
  }

  // Update production record
  async updateProduction(id: number, updateData: Partial<Production>): Promise<Production | null> {
    return await this.update(id, updateData);
  }

  // Delete production record
  async deleteProduction(id: number): Promise<Production | null> {
    return await this.delete(id);
  }

  // Get production statistics (total quantity, count, etc.)
  async getProductionStatistics() {
    const repository = await this.getRepository();
    const result = await repository.createQueryBuilder('production')
      .select([
        'COUNT(production.id) as totalRecords',
        'SUM(production.productionQuantity) as totalProductionQuantity',
        'AVG(production.productionQuantity) as averageProductionQuantity'
      ])
      .getRawOne();
    
    return {
      totalRecords: parseInt(result.totalRecords) || 0,
      totalProductionQuantity: parseInt(result.totalProductionQuantity) || 0,
      averageProductionQuantity: parseFloat(result.averageProductionQuantity) || 0
    };
  }
} 