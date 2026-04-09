import { Repository } from 'typeorm';
import { Defect } from '../entities/defectEntity';
import { BaseRepository } from './baseRepository';

export class DefectRepository extends BaseRepository<Defect> {
  protected entity = Defect;

  constructor(factoryId: string) {
    super(factoryId);
  }

  // Get all defect records with their option relations loaded
  async getAllDefectsWithOptions() {
    const repository = await this.getRepository();
    
    const rawData = await repository.createQueryBuilder('defect')
      .leftJoinAndSelect('defect.defectReason', 'defectReasonOption')
      .select([
        'defect.id',
        'defect.defectReasonId',
        'defect.defectNotificationTime',
        'defect.defectSolutionStartTime',
        'defect.defectCloseTime',
        'defect.defectTotalTime',
        'defect.userId',
        'defect.notes',
        'defect.createDate',
        'defect.isActive',
        'defectReasonOption.id',
        'defectReasonOption.optionText',
        'defectReasonOption.isActive'
      ])
      .orderBy('defect.createDate', 'DESC')
      .getMany();

    return rawData;
  }

  // Get defect records by defect reason option ID
  async getDefectsByReason(defectReasonId: number) {
    return this.findAll(
      { defectReasonId } as any,
      { defectReason: true },
      { createDate: 'DESC' } as any
    );
  }

  // Get defect records by user ID
  async getDefectsByUser(userId: number) {
    return this.findAll(
      { userId } as any,
      { defectReason: true },
      { createDate: 'DESC' } as any
    );
  }

  // Get open defects (not closed yet)
  async getOpenDefects() {
    const repository = await this.getRepository();
    return repository.createQueryBuilder('defect')
      .leftJoinAndSelect('defect.defectReason', 'defectReason')
      .where('defect.defectCloseTime IS NULL')
      .orderBy('defect.defectNotificationTime', 'ASC')
      .getMany();
  }

  // Get defects within a time range
  async getDefectsByTimeRange(startTime: Date, endTime: Date) {
    const repository = await this.getRepository();
    return repository.createQueryBuilder('defect')
      .leftJoinAndSelect('defect.defectReason', 'defectReason')
      .where('defect.defectNotificationTime BETWEEN :startTime AND :endTime', { startTime, endTime })
      .orderBy('defect.defectNotificationTime', 'DESC')
      .getMany();
  }

  // Create a new defect record
  async createDefect(defectData: Partial<Defect>): Promise<Defect> {
    const defect = new Defect();
    Object.assign(defect, defectData);
    return await this.save(defect);
  }

  // Get defect record by ID with all relations
  async getDefectById(id: number): Promise<Defect | null> {
    return await this.findById(id, { 
      defectReason: true
    });
  }

  // Update defect record
  async updateDefect(id: number, updateData: Partial<Defect>): Promise<Defect | null> {
    return await this.update(id, updateData);
  }

  // Delete defect record
  async deleteDefect(id: number): Promise<Defect | null> {
    return await this.delete(id);
  }

  // Get defect statistics
  async getDefectStatistics() {
    const repository = await this.getRepository();
    const result = await repository.createQueryBuilder('defect')
      .select([
        'COUNT(defect.id) as totalRecords',
        'COUNT(CASE WHEN defect.defectCloseTime IS NULL THEN 1 END) as openDefects',
        'COUNT(CASE WHEN defect.defectCloseTime IS NOT NULL THEN 1 END) as closedDefects',
        'AVG(defect.defectTotalTime) as averageResolutionTime'
      ])
      .getRawOne();
    
    return {
      totalRecords: parseInt(result.totalRecords) || 0,
      openDefects: parseInt(result.openDefects) || 0,
      closedDefects: parseInt(result.closedDefects) || 0,
      averageResolutionTime: parseFloat(result.averageResolutionTime) || 0
    };
  }
} 