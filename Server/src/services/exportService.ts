import ExcelJS from 'exceljs';
import { AnalysisService } from './analysisService';

export class ExportService {
  private analysisService = new AnalysisService();

  async generateWasteRawDataExcel(factoryId: string, selectedColumns: string[], startDate?: Date, endDate?: Date): Promise<Buffer> {
    // Get raw waste data with option texts
    const wasteData = await this.analysisService.getDetailedWastes(factoryId, undefined, undefined, undefined, undefined, startDate, endDate);
    
    if (wasteData instanceof Error) {
      throw new Error('Failed to get waste data for export');
    }

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Analyzer Dashboard';
    workbook.created = new Date();
    
    // Add single sheet with raw data
    this.addRawWasteSheet(workbook, wasteData, selectedColumns);

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer as Buffer;
  }

  private addRawWasteSheet(workbook: ExcelJS.Workbook, wasteData: any[], selectedColumns: string[]) {
    const worksheet = workbook.addWorksheet('Waste Raw Data');
    
    // Define all possible columns with their mappings
    const columnMappings: { [key: string]: { header: string; getValue: (item: any) => any } } = {
      'id': { header: 'ID', getValue: (item: any) => item.id },
      'customerName': { header: 'Customer Name', getValue: (item: any) => item.customerName?.optionText || item.customerNameId },
      'productCode': { header: 'Product Code', getValue: (item: any) => item.productCode?.optionText || item.productCodeId },
      'wasteReason': { header: 'Waste Reason', getValue: (item: any) => item.wasteReason?.optionText || item.wasteReasonId },
      'wasteAmount': { header: 'Waste Amount', getValue: (item: any) => item.wasteAmount },
      'userId': { header: 'User ID', getValue: (item: any) => item.userId },
      'createDate': { header: 'Create Date', getValue: (item: any) => item.createDate },
      'wasteType': { header: 'Waste Type', getValue: (item: any) => item.wasteType },
      'description': { header: 'Description', getValue: (item: any) => item.description }
    };

    // Filter columns based on selection
    const columnsToShow = selectedColumns.filter(col => columnMappings[col]);
    
    // Add headers
    columnsToShow.forEach((columnKey, index) => {
      const cell = worksheet.getCell(1, index + 1);
      cell.value = columnMappings[columnKey].header;
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E0E0' } };
    });
    
    // Add data rows
    wasteData.forEach((waste, rowIndex) => {
      const rowNum = rowIndex + 2;
      columnsToShow.forEach((columnKey, colIndex) => {
        const cell = worksheet.getCell(rowNum, colIndex + 1);
        cell.value = columnMappings[columnKey].getValue(waste);
      });
    });
    
    // Auto-fit columns
    worksheet.columns.forEach((column) => {
      if (column && column.eachCell) {
        let maxLength = 0;
        column.eachCell({ includeEmpty: true }, (cell) => {
          const columnLength = cell.value ? cell.value.toString().length : 10;
          if (columnLength > maxLength) {
            maxLength = columnLength;
          }
        });
        column.width = Math.min(maxLength + 2, 30);
      }
    });
  }

  // Keep old method for backward compatibility but mark as deprecated
  async generateWasteExcel(factoryId: string, startDate?: Date, endDate?: Date): Promise<Buffer> {
    // Default to all columns for backward compatibility
    const allColumns = ['id', 'customerName', 'productCode', 'wasteReason', 'wasteAmount', 'userId', 'createDate'];
    return this.generateWasteRawDataExcel(factoryId, allColumns, startDate, endDate);
  }

  async generateProductionRawDataExcel(factoryId: string, selectedColumns: string[], startDate?: Date, endDate?: Date): Promise<Buffer> {
    // Get raw production data
    const productionData = await this.analysisService.getDetailedProduction(factoryId, undefined, undefined, startDate, endDate);
    
    if (productionData instanceof Error) {
      throw new Error('Failed to get production data for export');
    }

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Analyzer Dashboard';
    workbook.created = new Date();
    
    // Add single sheet with raw data
    this.addRawProductionSheet(workbook, productionData, selectedColumns);

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer as Buffer;
  }

  async generateDefectRawDataExcel(factoryId: string, selectedColumns: string[], startDate?: Date, endDate?: Date): Promise<Buffer> {
    // Get raw defect data
    const defectData = await this.analysisService.getDetailedDefects(factoryId, undefined, undefined, startDate, endDate);
    
    if (defectData instanceof Error) {
      throw new Error('Failed to get defect data for export');
    }

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Analyzer Dashboard';
    workbook.created = new Date();
    
    // Add single sheet with raw data
    this.addRawDefectSheet(workbook, defectData, selectedColumns);

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer as Buffer;
  }

  private addRawProductionSheet(workbook: ExcelJS.Workbook, productionData: any[], selectedColumns: string[]) {
    const worksheet = workbook.addWorksheet('Production Raw Data');
    
    // Define all possible columns with their mappings
    const columnMappings: { [key: string]: { header: string; getValue: (item: any) => any } } = {
      'id': { header: 'ID', getValue: (item: any) => item.id },
      'workOrderNumber': { header: 'Work Order Number', getValue: (item: any) => item.workOrderNumber },
      'productionDataId': { header: 'Production Data ID', getValue: (item: any) => item.productionDataId },
      'productionDataText': { header: 'Production Data', getValue: (item: any) => item.productionData?.optionText || item.productionDataId },
      'productionQuantity': { header: 'Production Quantity', getValue: (item: any) => item.productionQuantity },
      'userId': { header: 'User ID', getValue: (item: any) => item.userId },
      'createDate': { header: 'Create Date', getValue: (item: any) => item.createDate },
      'shiftDate': { header: 'Shift Date', getValue: (item: any) => item.shiftDate },
      'description': { header: 'Description', getValue: (item: any) => item.description }
    };

    // Filter columns based on selection
    const columnsToShow = selectedColumns.filter(col => columnMappings[col]);
    
    // Add headers
    columnsToShow.forEach((columnKey, index) => {
      const cell = worksheet.getCell(1, index + 1);
      cell.value = columnMappings[columnKey].header;
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E0E0' } };
    });
    
    // Add data rows
    productionData.forEach((production, rowIndex) => {
      const rowNum = rowIndex + 2;
      columnsToShow.forEach((columnKey, colIndex) => {
        const cell = worksheet.getCell(rowNum, colIndex + 1);
        cell.value = columnMappings[columnKey].getValue(production);
      });
    });
    
    // Auto-fit columns
    worksheet.columns.forEach((column) => {
      if (column && column.eachCell) {
        let maxLength = 0;
        column.eachCell({ includeEmpty: true }, (cell) => {
          const columnLength = cell.value ? cell.value.toString().length : 10;
          if (columnLength > maxLength) {
            maxLength = columnLength;
          }
        });
        column.width = Math.min(maxLength + 2, 30);
      }
    });
  }

  private addRawDefectSheet(workbook: ExcelJS.Workbook, defectData: any[], selectedColumns: string[]) {
    const worksheet = workbook.addWorksheet('Defect Raw Data');
    
    // Define all possible columns with their mappings
    const columnMappings: { [key: string]: { header: string; getValue: (item: any) => any } } = {
      'id': { header: 'ID', getValue: (item: any) => item.id },
      'defectReasonId': { header: 'Defect Reason ID', getValue: (item: any) => item.defectReasonId },
      'defectReasonText': { header: 'Defect Reason', getValue: (item: any) => item.defectReason?.optionText || item.defectReasonId },
      'timeSpent': { header: 'Time Spent (seconds)', getValue: (item: any) => item.timeSpent },
      'timeSpentMinutes': { header: 'Time Spent (minutes)', getValue: (item: any) => Math.round((item.timeSpent || 0) / 60) },
      'userId': { header: 'User ID', getValue: (item: any) => item.userId },
      'createDate': { header: 'Create Date', getValue: (item: any) => item.createDate },
      'description': { header: 'Description', getValue: (item: any) => item.description },
      'severity': { header: 'Severity', getValue: (item: any) => item.severity },
      'status': { header: 'Status', getValue: (item: any) => item.status }
    };

    // Filter columns based on selection
    const columnsToShow = selectedColumns.filter(col => columnMappings[col]);
    
    // Add headers
    columnsToShow.forEach((columnKey, index) => {
      const cell = worksheet.getCell(1, index + 1);
      cell.value = columnMappings[columnKey].header;
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E0E0' } };
    });
    
    // Add data rows
    defectData.forEach((defect, rowIndex) => {
      const rowNum = rowIndex + 2;
      columnsToShow.forEach((columnKey, colIndex) => {
        const cell = worksheet.getCell(rowNum, colIndex + 1);
        cell.value = columnMappings[columnKey].getValue(defect);
      });
    });
    
    // Auto-fit columns
    worksheet.columns.forEach((column) => {
      if (column && column.eachCell) {
        let maxLength = 0;
        column.eachCell({ includeEmpty: true }, (cell) => {
          const columnLength = cell.value ? cell.value.toString().length : 10;
          if (columnLength > maxLength) {
            maxLength = columnLength;
          }
        });
        column.width = Math.min(maxLength + 2, 30);
      }
    });
  }
} 