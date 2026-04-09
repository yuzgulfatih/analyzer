import { Between, Repository } from 'typeorm';
import { MachinePerformanceMetrics } from '../entities/machinePerformanceMetricsEntity';
import { Machine } from '../entities/machineEntity';
import { BaseRepository } from './baseRepository';
import { AppDataSource } from '../utils/data-source';

export class MachinePerformanceRepository extends BaseRepository<MachinePerformanceMetrics> {
    protected entity = MachinePerformanceMetrics;
    private machineRepository: Repository<Machine>;

    constructor(factoryId: string) {
        super(factoryId);
        this.machineRepository = AppDataSource.getRepository(Machine);
    }

    startOfToday() {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        return date;
    }
    
    endOfToday() {
        const date = new Date();
        date.setHours(23, 59, 59, 999);
        return date;
    }

    async logMachineData(machineId: number, speed: number, temperature: number, pressure: number) {
        let today = new Date();
        today.setHours(0, 0, 0, 0);

        const machine = await this.machineRepository.findOne({ 
            where: { 
                id: machineId,
                factory: { id: this.factoryId }
            } as any
        });
        
        if (!machine) {
            throw new Error(`Makine ${machineId} bulunamadı!`);
        }

        const repository = await this.getRepository();

        // Günlük veriyi kontrol et
        let dataLog = await repository.findOne({
            where: { 
                machine: { id: machineId },
                factoryId: this.factoryId,
                create_date: Between(this.startOfToday(), this.endOfToday()) // Bugünün verisini getir
            } as any,
            relations: ["machine"],
        });

        if (!dataLog) {
            const newDataLog = new MachinePerformanceMetrics();
            newDataLog.machine = machine;
            newDataLog.factoryId = this.factoryId;
            newDataLog.speed_minutes_log = [];
            newDataLog.temperature_minutes_log = [];
            newDataLog.pressure_minutes_log = [];
            newDataLog.daily_speed_average = null;
            newDataLog.daily_temperature_average = null;
            newDataLog.daily_pressure_average = null;
            dataLog = newDataLog;
        }

        if (!dataLog) {
            throw new Error('Veri kaydı oluşturulamadı!');
        }

        dataLog.speed_minutes_log = dataLog.speed_minutes_log || [];
        dataLog.temperature_minutes_log = dataLog.temperature_minutes_log || [];
        dataLog.pressure_minutes_log = dataLog.pressure_minutes_log || [];

        dataLog.speed_minutes_log.push(speed);
        dataLog.temperature_minutes_log.push(temperature);
        dataLog.pressure_minutes_log.push(pressure);

        dataLog.daily_speed_average = ((dataLog.daily_speed_average || 0) + speed)/ dataLog.speed_minutes_log.length
        dataLog.daily_temperature_average = ((dataLog.daily_temperature_average || 0) + temperature)/ dataLog.temperature_minutes_log.length
        dataLog.daily_pressure_average = ((dataLog.daily_pressure_average || 0) + pressure)/ dataLog.pressure_minutes_log.length

        await repository.save(dataLog);
        console.log(`📡 Makine ${machineId} verisi kaydedildi!`);
    }
}
