import { Repository } from 'typeorm';
import { Machine } from '../entities/machineEntity';
import { BaseRepository } from './baseRepository';

export class MachineRepository extends BaseRepository<Machine> {
  protected entity = Machine;

  constructor(factoryId: string) {
    super(factoryId);
    console.log(`[MachineRepository] Created for factoryId: ${factoryId}`);
  }

  async getAllMachines() {
    console.log(`[MachineRepository] getAllMachines called for factory: ${this.factoryId}`);
    
    // Factory database'inde tüm makineleri getir
    const result = await this.findAll();
    
    console.log(`[MachineRepository] Query result:`, result);
    return result;
  }
}
