import { Repository } from 'typeorm';
import { Waste } from '../entities/wasteEntity';
import { BaseRepository } from './baseRepository';

export class WasteRepository extends BaseRepository<Waste> {
  protected entity = Waste;

  constructor(factoryId: string) {
    super(factoryId);
  }

  // Get all waste records with their option relations loaded
  async getAllWasteWithOptions() {
    const repository = await this.getRepository();
    
    const rawData = await repository.createQueryBuilder('waste')
      .leftJoinAndSelect('waste.customerName', 'customerNameOption')
      .leftJoinAndSelect('waste.productCode', 'productCodeOption') 
      .leftJoinAndSelect('waste.wasteReason', 'wasteReasonOption')
      .select([
        'waste.id',
        'waste.customerNameId',
        'waste.productCodeId',
        'waste.wasteReasonId',
        'waste.wasteAmount',
        'waste.wasteDate',
        'waste.userId',
        'waste.notes',
        'waste.createDate',
        'waste.isActive',
        'customerNameOption.id',
        'customerNameOption.optionText',
        'customerNameOption.isActive',
        'productCodeOption.id',
        'productCodeOption.optionText',
        'productCodeOption.isActive',
        'wasteReasonOption.id',
        'wasteReasonOption.optionText',
        'wasteReasonOption.isActive'
      ])
      .orderBy('waste.createDate', 'DESC')
      .getMany();

    return rawData;
  }

  // Get waste records by customer name option ID
  async getWasteByCustomer(customerNameId: number) {
    return this.findAll(
      { customerNameId } as any,
      { customerName: true, productCode: true, wasteReason: true },
      { createDate: 'DESC' } as any
    );
  }

  // Get waste records by product code option ID
  async getWasteByProduct(productCodeId: number) {
    return this.findAll(
      { productCodeId } as any,
      { customerName: true, productCode: true, wasteReason: true },
      { createDate: 'DESC' } as any
    );
  }

  // Get waste records by waste reason option ID
  async getWasteByReason(wasteReasonId: number) {
    return this.findAll(
      { wasteReasonId } as any,
      { customerName: true, productCode: true, wasteReason: true },
      { createDate: 'DESC' } as any
    );
  }

  // Get waste records by user ID
  async getWasteByUser(userId: number) {
    return this.findAll(
      { userId } as any,
      { customerName: true, productCode: true, wasteReason: true },
      { createDate: 'DESC' } as any
    );
  }

  // Get waste records within a date range
  async getWasteByDateRange(startDate: Date, endDate: Date) {
    const repository = await this.getRepository();
    return repository.createQueryBuilder('waste')
      .leftJoinAndSelect('waste.customerName', 'customerName')
      .leftJoinAndSelect('waste.productCode', 'productCode')
      .leftJoinAndSelect('waste.wasteReason', 'wasteReason')
      .where('waste.wasteDate BETWEEN :startDate AND :endDate', { startDate, endDate })
      .orderBy('waste.createDate', 'DESC')
      .getMany();
  }

  // Create a new waste record
  async createWaste(wasteData: Partial<Waste>): Promise<Waste> {
    const waste = new Waste();
    Object.assign(waste, wasteData);
    return await this.save(waste);
  }

  // Get waste record by ID with all relations
  async getWasteById(id: number): Promise<Waste | null> {
    return await this.findById(id, { 
      customerName: true, 
      productCode: true, 
      wasteReason: true 
    });
  }

  // Update waste record
  async updateWaste(id: number, updateData: Partial<Waste>): Promise<Waste | null> {
    return await this.update(id, updateData);
  }

  // Delete waste record
  async deleteWaste(id: number): Promise<Waste | null> {
    return await this.delete(id);
  }

  // Get waste statistics (total amount, count, etc.)
  async getWasteStatistics() {
    const repository = await this.getRepository();
    const result = await repository.createQueryBuilder('waste')
      .select([
        'COUNT(waste.id) as totalRecords',
        'SUM(waste.wasteAmount) as totalWasteAmount',
        'AVG(waste.wasteAmount) as averageWasteAmount'
      ])
      .getRawOne();
    
    return {
      totalRecords: parseInt(result.totalRecords) || 0,
      totalWasteAmount: parseFloat(result.totalWasteAmount) || 0,
      averageWasteAmount: parseFloat(result.averageWasteAmount) || 0
    };
  }
} 