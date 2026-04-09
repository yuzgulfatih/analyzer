import { WorkLog } from '../entities/workLogEntity';
import { WorkLogRepository } from '../repositories/worklogRepository';

export class WorklogService {
  private worklogRepository: WorkLogRepository;

  constructor() {
    this.worklogRepository = new WorkLogRepository('');
  }

  async createWorklog(factoryId: string, userId: number, machineId: number, startTime: Date): Promise<WorkLog | Error> {
    try {
      const worklogRepository = new WorkLogRepository(factoryId);
      const worklog = new WorkLog();
      worklog.userId = userId;
      worklog.machineId = machineId;
      worklog.startTime = startTime;
      return await worklogRepository.save(worklog);
    } catch (error: any) {
      console.error('Error creating worklog:', error);
      return new Error(`Failed to create worklog: ${error.message}`);
    }
  }

  async getWorklogById(factoryId: string, id: number): Promise<WorkLog | null | Error> {
    try {
      const worklogRepository = new WorkLogRepository(factoryId);
      return await worklogRepository.findById(id);
    } catch (error: any) {
      console.error('Error getting worklog:', error);
      return new Error(`Failed to get worklog: ${error.message}`);
    }
  }

  async getWorklogsByUserId(factoryId: string, userId: number): Promise<WorkLog[] | Error> {
    try {
      const worklogRepository = new WorkLogRepository(factoryId);
      const result = await worklogRepository.findAll({ userId } as any);
      return Array.isArray(result) ? result : result.data;
    } catch (error: any) {
      console.error('Error getting worklogs by user ID:', error);
      return new Error(`Failed to get worklogs: ${error.message}`);
    }
  }

  async getWorklogsByMachineId(factoryId: string, machineId: number): Promise<WorkLog[] | Error> {
    try {
      const worklogRepository = new WorkLogRepository(factoryId);
      const result = await worklogRepository.findAll({ machineId } as any);
      return Array.isArray(result) ? result : result.data;
    } catch (error: any) {
      console.error('Error getting worklogs by machine ID:', error);
      return new Error(`Failed to get worklogs: ${error.message}`);
    }
  }

  async deleteWorklog(factoryId: string, id: number): Promise<WorkLog | null | Error> {
    try {
      const worklogRepository = new WorkLogRepository(factoryId);
      const worklog = await worklogRepository.findById(id);
      if (!worklog) {
        return null;
      }
      return await worklogRepository.delete(id);
    } catch (error: any) {
      console.error('Error deleting worklog:', error);
      return new Error(`Failed to delete worklog: ${error.message}`);
    }
  }

  async softDeleteWorklog(factoryId: string, id: number): Promise<WorkLog | null | Error> {
    try {
      const worklogRepository = new WorkLogRepository(factoryId);
      const worklog = await worklogRepository.findById(id);
      if (!worklog) {
        return null;
      }
      console.log(`Soft deleting worklog ${id} - setting isActive = false`);
      await worklogRepository.update(id, { isActive: false });
      return worklog;
    } catch (error: any) {
      console.error('Error soft deleting worklog:', error);
      return new Error(`Failed to soft delete worklog: ${error.message}`);
    }
  }

  async updateWorklog(factoryId: string, worklog: WorkLog): Promise<WorkLog | Error> {
    try {
      const worklogRepository = new WorkLogRepository(factoryId);
      return await worklogRepository.save(worklog);
    } catch (error: any) {
      console.error('Error updating worklog:', error);
      return new Error(`Failed to update worklog: ${error.message}`);
    }
  }

  async completeWorklog(factoryId: string, worklogId: number): Promise<WorkLog | Error> {
    try {
      const worklogRepository = new WorkLogRepository(factoryId);
      const worklog = await worklogRepository.findById(worklogId);
      
      if (!worklog) {
        return new Error('Worklog not found');
      }
      
      // EndTime'ı şu anki zaman olarak set et
      worklog.endTime = new Date();
      
      return await worklogRepository.save(worklog);
    } catch (error: any) {
      console.error('Error completing worklog:', error);
      return new Error(`Failed to complete worklog: ${error.message}`);
    }
  }
}
