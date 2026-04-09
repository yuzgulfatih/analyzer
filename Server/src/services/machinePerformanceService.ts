import { MachinePerformanceRepository } from '../repositories/machinePerformanceRepository';
import { readMachineData } from '../utils/modbusClient';

export const startMachineDataLogging = async (factoryId: string, machineId: number) => {
    setInterval(async () => {
        try {
            const { speed, temperature, pressure } = await readMachineData(machineId);
            const performanceRepo = new MachinePerformanceRepository(factoryId);
            await performanceRepo.logMachineData(machineId, speed, temperature, pressure);
        } catch (error) {
            console.error(`❌ Makine ${machineId} verisi kaydedilirken hata oluştu:`, error);
        }
    }, 60000); // 60 saniyede bir çalışır
};