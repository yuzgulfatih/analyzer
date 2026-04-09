import { Request, Response } from 'express';
import { MachineService } from '../services/machineService';

export class MachineController {
  private machineService = new MachineService();

  async getMachinesByFactory(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      console.log("factoryId", factoryId);

      if (!factoryId) {
        return res.status(400).json({ 
          success: false,
          message: 'Factory ID is required' 
        });
      }

      const machines = await this.machineService.getMachinesByFactoryId(factoryId);
      
      // Boş array da success olarak dön
      return res.status(200).json({
        success: true,
        data: machines,
        count: machines.length,
        message: machines.length === 0 
          ? `No machines found for factory ${factoryId}. You can create new machines.`
          : `Found ${machines.length} machine(s) for factory ${factoryId}`
      });
    } catch (error: any) {
      console.error('Error in getMachinesByFactory:', error);
      return res.status(500).json({ 
        success: false,
        message: error.message 
      });
    }
  }

  async getMachineById(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      const { id } = req.params;
      const machineId = parseInt(id);

      if (!factoryId) {
        return res.status(400).json({ 
          success: false,
          message: 'Factory ID is required' 
        });
      }

      if (!id || isNaN(machineId)) {
        return res.status(400).json({ 
          success: false,
          message: 'Valid machine ID is required' 
        });
      }

      const machine = await this.machineService.getMachineById(factoryId, machineId);
      
      if (!machine) {
        return res.status(404).json({
          success: false,
          message: `Machine with ID ${machineId} not found in factory ${factoryId}`
        });
      }

      return res.status(200).json({
        success: true,
        data: machine,
        message: `Machine found: ${machine.name}`
      });
    } catch (error: any) {
      console.error('Error in getMachineById:', error);
      return res.status(500).json({ 
        success: false,
        message: error.message 
      });
    }
  }

  async createMachine(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      const { name, speed } = req.body;

      if (!factoryId) {
        return res.status(400).json({ 
          success: false,
          message: 'Factory ID is required' 
        });
      }

      if (!name || speed === undefined) {
        return res.status(400).json({ 
          success: false,
          message: 'Name and speed are required' 
        });
      }

      const machine = await this.machineService.createMachine(factoryId, name, speed);
      return res.status(201).json({
        success: true,
        data: machine,
        message: 'Machine created successfully'
      });
    } catch (error: any) {
      console.error('Error in createMachine:', error);
      return res.status(400).json({ 
        success: false,
        message: error.message 
      });
    }
  }

  async updateMachine(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      const { id } = req.params;

      if (!factoryId) {
        return res.status(400).json({ 
          success: false,
          message: 'Factory ID is required' 
        });
      }

      if (!id || isNaN(Number(id))) {
        return res.status(400).json({ 
          success: false,
          message: 'Valid machine ID is required' 
        });
      }

      const machine = await this.machineService.updateMachine(factoryId, Number(id), req.body);
      
      if (!machine) {
        return res.status(404).json({ 
          success: false,
          message: 'Machine not found' 
        });
      }

      return res.status(200).json({
        success: true,
        data: machine,
        message: 'Machine updated successfully'
      });
    } catch (error: any) {
      console.error('Error in updateMachine:', error);
      return res.status(400).json({ 
        success: false,
        message: error.message 
      });
    }
  }

  async deleteMachine(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string;
      if (!factoryId) {
        return res.status(400).json({ message: "factoryId is required" });
      }
      const id = parseInt(req.params.id);
      
      console.log(`Soft deleting machine ${id} (setting isActive = false)`);
      
      // Soft delete: set isActive to false instead of actual deletion
      await this.machineService.softDeleteMachine(factoryId, id);
      res.status(200).json({ message: "Machine soft deleted successfully" });
    } catch (error: any) {
      console.error('Error soft deleting machine:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Backward compatibility için eski method
  async getMachinesByFactoryId(req: Request, res: Response) {
    return this.getMachinesByFactory(req, res);
  }
}
