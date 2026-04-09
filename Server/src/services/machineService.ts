import { Machine } from "../entities/machineEntity";
import { MachineRepository } from "../repositories/machineRepository";

export class MachineService {

  async getMachinesByFactoryId(factoryId: string): Promise<Machine[]> {
    try {
      const machineRepository = new MachineRepository(factoryId);
      const result = await machineRepository.getAllMachines();
      
      // Result can be PaginatedResult<Machine> or Machine[], convert to Machine[]
      const machines = Array.isArray(result) ? result : result.data;
      
      // Machine bulunamazsa boş array döndür, hata atma
      if (!machines || machines.length === 0) {
        console.log(`No machines found for factory ${factoryId}, returning empty array`);
        return [];
      }
      
      console.log(`Found ${machines.length} machines for factory ${factoryId}`);
      return machines;
    } catch (error: any) {
      console.error('Error in getMachinesByFactoryId:', error);
      // Veritabanı hatası durumunda hata at, machine bulunamama durumunda değil
      if (error.message.includes('No machines found')) {
        return [];
      }
      throw new Error('Failed to get machines: ' + error.message);
    }
  }

  async getMachineById(factoryId: string, machineId: number): Promise<Machine | null> {
    try {
      const machineRepository = new MachineRepository(factoryId);
      const machine = await machineRepository.findById(machineId);
      
      if (!machine) {
        console.log(`Machine with ID ${machineId} not found in factory ${factoryId}`);
        return null;
      }
      
      console.log(`Found machine with ID ${machineId} in factory ${factoryId}:`, machine.name);
      return machine;
    } catch (error: any) {
      console.error('Error in getMachineById:', error);
      throw new Error('Failed to get machine: ' + error.message);
    }
  }

  async createMachine(factoryId: string, machineName: string, speed: number): Promise<Machine> {
    try {
      const machineRepository = new MachineRepository(factoryId);
      
      const machine = new Machine();
      machine.name = machineName;
      machine.speed = speed;

      console.log(`Creating machine for factory ${factoryId}:`, {
        name: machine.name,
        speed: machine.speed
      });

      const savedMachine = await machineRepository.create(machine);
      console.log(`Machine created successfully: ${savedMachine.name} for factory ${factoryId}`);
      return savedMachine;
    } catch (error: any) {
      console.error('Error in createMachine:', error);
      throw new Error('Failed to create machine: ' + error.message);
    }
  }

  async updateMachine(factoryId: string, machineId: number, updateData: Partial<Machine>): Promise<Machine | null> {
    try {
      const machineRepository = new MachineRepository(factoryId);
      
      // Önce machine'i bul (factory database'inde olduğu için zaten doğru factory'ye ait)
      const existingMachine = await machineRepository.findById(machineId);
      if (!existingMachine) {
        throw new Error(`Machine with ID ${machineId} not found in factory ${factoryId}`);
      }

      // Update işlemi
      Object.assign(existingMachine, updateData);
      
      const updatedMachine = await machineRepository.save(existingMachine);
      console.log(`Machine updated successfully: ID ${machineId} for factory ${factoryId}`);
      return updatedMachine;
    } catch (error: any) {
      console.error('Error in updateMachine:', error);
      throw new Error('Failed to update machine: ' + error.message);
    }
  }

  async deleteMachine(factoryId: string, machineId: number): Promise<Machine | null> {
    try {
      const machineRepository = new MachineRepository(factoryId);
      
      // Önce machine'i bul (factory database'inde olduğu için zaten doğru factory'ye ait)
      const existingMachine = await machineRepository.findById(machineId);
      if (!existingMachine) {
        throw new Error(`Machine with ID ${machineId} not found in factory ${factoryId}`);
      }

      // Delete işlemi
      await machineRepository.delete(machineId);
      console.log(`Machine deleted successfully: ID ${machineId} for factory ${factoryId}`);
      return existingMachine;
    } catch (error: any) {
      console.error('Error in deleteMachine:', error);
      throw new Error('Failed to delete machine: ' + error.message);
    }
  }

  async softDeleteMachine(factoryId: string, machineId: number): Promise<Machine | null> {
    try {
      const machineRepository = new MachineRepository(factoryId);
      
      // Önce machine'i bul (factory database'inde olduğu için zaten doğru factory'ye ait)
      const existingMachine = await machineRepository.findById(machineId);
      if (!existingMachine) {
        throw new Error(`Machine with ID ${machineId} not found in factory ${factoryId}`);
      }

      // Soft delete: set isActive to false
      console.log(`Soft deleting machine ${machineId} - setting isActive = false`);
      await machineRepository.update(machineId, { isActive: false });
      console.log(`Machine soft deleted successfully: ID ${machineId} for factory ${factoryId}`);
      return existingMachine;
    } catch (error: any) {
      console.error('Error in softDeleteMachine:', error);
      throw new Error('Failed to soft delete machine: ' + error.message);
    }
  }
}
