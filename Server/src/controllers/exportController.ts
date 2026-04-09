import { Request, Response } from 'express';
import { ExportService } from '../services/exportService';

export class ExportController {
  private exportService = new ExportService();

  // Parse date helper
  private parseDate(dateString: string): Date | undefined {
    if (!dateString) return undefined;
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? undefined : date;
  }

  async exportWasteData(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);
      
      // Get selected columns from request (comma-separated string)
      const columnsParam = req.query.columns as string || 'id,customerName,productCode,wasteReason,wasteAmount,userId,createDate';
      const selectedColumns = columnsParam.split(',').map(col => col.trim());

      console.log(`Exporting waste data for factory ${factoryId}, date range: ${startDate} to ${endDate}`);
      console.log('Selected columns:', selectedColumns);

      // Generate Excel buffer with column selection
      const excelBuffer = await this.exportService.generateWasteRawDataExcel(factoryId, selectedColumns, startDate, endDate);
      
      // Set response headers for file download
      const filename = `Waste_Raw_Data_${new Date().toISOString().split('T')[0]}.xlsx`;
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', excelBuffer.length);
      
      // Send file
      res.send(excelBuffer);
      
    } catch (error: any) {
      console.error('Error exporting waste data:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to export waste data',
        error: error.message 
      });
    }
  }

  async exportProductionData(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);
      
      // Get selected columns from request (comma-separated string)
      const columnsParam = req.query.columns as string || 'id,workOrderNumber,productionDataText,productionQuantity,userId,createDate';
      const selectedColumns = columnsParam.split(',').map(col => col.trim());

      console.log(`Exporting production data for factory ${factoryId}, date range: ${startDate} to ${endDate}`);
      console.log('Selected columns:', selectedColumns);

      // Generate Excel buffer with column selection
      const excelBuffer = await this.exportService.generateProductionRawDataExcel(factoryId, selectedColumns, startDate, endDate);
      
      // Set response headers for file download
      const filename = `Production_Raw_Data_${new Date().toISOString().split('T')[0]}.xlsx`;
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', excelBuffer.length);
      
      // Send file
      res.send(excelBuffer);
      
    } catch (error: any) {
      console.error('Error exporting production data:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to export production data',
        error: error.message 
      });
    }
  }

  async exportDefectData(req: Request, res: Response) {
    try {
      const factoryId = req.query.factoryId as string; // Middleware'den geliyor
      
      const startDate = this.parseDate(req.query.startDate as string);
      const endDate = this.parseDate(req.query.endDate as string);
      
      // Get selected columns from request (comma-separated string)
      const columnsParam = req.query.columns as string || 'id,defectReasonText,timeSpentMinutes,userId,createDate';
      const selectedColumns = columnsParam.split(',').map(col => col.trim());

      console.log(`Exporting defect data for factory ${factoryId}, date range: ${startDate} to ${endDate}`);
      console.log('Selected columns:', selectedColumns);

      // Generate Excel buffer with column selection
      const excelBuffer = await this.exportService.generateDefectRawDataExcel(factoryId, selectedColumns, startDate, endDate);
      
      // Set response headers for file download
      const filename = `Defect_Raw_Data_${new Date().toISOString().split('T')[0]}.xlsx`;
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', excelBuffer.length);
      
      // Send file
      res.send(excelBuffer);
      
    } catch (error: any) {
      console.error('Error exporting defect data:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to export defect data',
        error: error.message 
      });
    }
  }
} 