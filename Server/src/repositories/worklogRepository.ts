import { Repository } from "typeorm";
import { WorkLog } from "../entities/workLogEntity";
import { BaseRepository } from "./baseRepository";

export class WorkLogRepository extends BaseRepository<WorkLog> {
    protected entity = WorkLog;

    constructor(factoryId: string) {
        super(factoryId);
    }

    async getWorklogsByUserId(userId: number) {
        return this.findAll(
            { userId } as any,
            undefined,
            { startTime: 'DESC' } as any
        );
    }

    async getWorklogsByMachineId(machineId: number) {
        return this.findAll(
            { machineId } as any,
            undefined,
            { startTime: 'DESC' } as any
        );
    }
} 
