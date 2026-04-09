import { getRepository } from '../utils/data-source';
import { Production } from '../entities/productionEntity';
import { Defect } from '../entities/defectEntity';
import { Waste } from '../entities/wasteEntity';
import { Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Option } from '../entities/optionEntity';

export class AnalysisService {
  
  // Get total production quantity by work order number
  async getProductionByWorkOrder(factoryId: string, startDate?: Date, endDate?: Date) {
    try {
      const productionRepository = await getRepository(Production, factoryId);
      
      let whereCondition: any = {};
      
      // Apply date filtering if provided
      if (startDate && endDate) {
        whereCondition.createDate = Between(startDate, endDate);
      } else if (startDate) {
        whereCondition.createDate = MoreThanOrEqual(startDate);
      } else if (endDate) {
        whereCondition.createDate = LessThanOrEqual(endDate);
      }

      const result = await productionRepository
        .createQueryBuilder('production')
        .select('production.workOrderNumber', 'workOrderNumber')
        .addSelect('SUM(production.productionQuantity)', 'totalQuantity')
        .addSelect('COUNT(*)', 'recordCount')
        .addSelect('MIN(production.createDate)', 'firstProduction')
        .addSelect('MAX(production.createDate)', 'lastProduction')
        .where(whereCondition)
        .groupBy('production.workOrderNumber')
        .orderBy('SUM(production.productionQuantity)', 'DESC')
        .getRawMany();

      const mappedResult = result.map(item => ({
        workOrderNumber: item.workOrderNumber,
        totalQuantity: parseInt(item.totalQuantity),
        recordCount: parseInt(item.recordCount),
        firstProduction: item.firstProduction,
        lastProduction: item.lastProduction
      }));

      return mappedResult;
      
    } catch (error: any) {
      console.error('Error in getProductionByWorkOrder:', error);
      console.error('Stack trace:', error.stack);
      return new Error('Failed to get production data by work order');
    }
  }

  // Get total production quantity by production data ID
  async getProductionByDataId(factoryId: string, startDate?: Date, endDate?: Date) {
    try {
      const productionRepository = await getRepository(Production, factoryId);
      
      let whereCondition: any = {};
      
      // Apply date filtering if provided
      if (startDate && endDate) {
        whereCondition.createDate = Between(startDate, endDate);
      } else if (startDate) {
        whereCondition.createDate = MoreThanOrEqual(startDate);
      } else if (endDate) {
        whereCondition.createDate = LessThanOrEqual(endDate);
      }

      const result = await productionRepository
        .createQueryBuilder('production')
        .leftJoin('option', 'productionData', 'productionData.id = production.productionDataId')
        .select('production.productionDataId', 'productionDataId')
        .addSelect('productionData.optionText', 'productionDataText')
        .addSelect('SUM(production.productionQuantity)', 'totalQuantity')
        .addSelect('COUNT(*)', 'recordCount')
        .addSelect('MIN(production.createDate)', 'firstProduction')
        .addSelect('MAX(production.createDate)', 'lastProduction')
        .where(whereCondition)
        .groupBy('production.productionDataId')
        .addGroupBy('productionData.optionText')
        .orderBy('SUM(production.productionQuantity)', 'DESC')
        .getRawMany();

      const mappedResult = result.map(item => ({
        productionDataId: parseInt(item.productionDataId),
        productionDataText: item.productionDataText || `Data ${item.productionDataId}`,
        totalQuantity: parseInt(item.totalQuantity),
        recordCount: parseInt(item.recordCount),
        firstProduction: item.firstProduction,
        lastProduction: item.lastProduction
      }));

      return mappedResult;
      
    } catch (error: any) {
      console.error('Error in getProductionByDataId:', error);
      console.error('Stack trace:', error.stack);
      return new Error('Failed to get production data by data ID');
    }
  }

  // Get defect counts by defect reason ID
  async getDefectsByReasonId(factoryId: string, startDate?: Date, endDate?: Date) {
    try {
      const defectRepository = await getRepository(Defect, factoryId);
      const optionRepository = await getRepository(Option, factoryId);
      
      let whereCondition: any = {};
      
      // Apply date filtering if provided
      if (startDate && endDate) {
        whereCondition.createDate = Between(startDate, endDate);
      } else if (startDate) {
        whereCondition.createDate = MoreThanOrEqual(startDate);
      } else if (endDate) {
        whereCondition.createDate = LessThanOrEqual(endDate);
      }

      const result = await defectRepository
        .createQueryBuilder('defect')
        .leftJoin('option', 'defectReason', 'defectReason.id = defect.defectReasonId')
        .select('defect.defectReasonId', 'defectReasonId')
        .addSelect('defectReason.optionText', 'defectReasonText')
        .addSelect('COUNT(*)', 'defectCount')
        .addSelect('AVG(defect.defectTotalTime)', 'averageTotalTime')
        .addSelect('SUM(defect.defectTotalTime)', 'totalTime')
        .addSelect('MIN(defect.createDate)', 'firstDefect')
        .addSelect('MAX(defect.createDate)', 'lastDefect')
        .where(whereCondition)
        .groupBy('defect.defectReasonId')
        .addGroupBy('defectReason.optionText')
        .orderBy('COUNT(*)', 'DESC')
        .getRawMany();

      const mappedResult = result.map(item => ({
        defectReasonId: parseInt(item.defectReasonId),
        defectReasonText: item.defectReasonText || `Reason ${item.defectReasonId}`,
        defectCount: parseInt(item.defectCount),
        averageTotalTime: item.averageTotalTime ? parseFloat(parseFloat(item.averageTotalTime).toFixed(2)) : null,
        totalTime: item.totalTime ? parseInt(item.totalTime) : null,
        firstDefect: item.firstDefect,
        lastDefect: item.lastDefect
      }));

      return mappedResult;
      
    } catch (error: any) {
      console.error('Error in getDefectsByReasonId:', error);
      console.error('Stack trace:', error.stack);
      return new Error('Failed to get defect data by reason ID');
    }
  }

  // Get defect counts by user ID
  async getDefectsByUserId(factoryId: string, startDate?: Date, endDate?: Date) {
    try {
      const defectRepository = await getRepository(Defect, factoryId);
      
      let whereCondition: any = {};
      
      // Apply date filtering if provided
      if (startDate && endDate) {
        whereCondition.createDate = Between(startDate, endDate);
      } else if (startDate) {
        whereCondition.createDate = MoreThanOrEqual(startDate);
      } else if (endDate) {
        whereCondition.createDate = LessThanOrEqual(endDate);
      }

      const result = await defectRepository
        .createQueryBuilder('defect')
        .select('defect.userId', 'userId')
        .addSelect('COUNT(*)', 'defectCount')
        .addSelect('AVG(defect.defectTotalTime)', 'averageTotalTime')
        .addSelect('SUM(defect.defectTotalTime)', 'totalTime')
        .addSelect('MIN(defect.createDate)', 'firstDefect')
        .addSelect('MAX(defect.createDate)', 'lastDefect')
        .where(whereCondition)
        .groupBy('defect.userId')
        .orderBy('COUNT(*)', 'DESC')
        .getRawMany();

      const mappedResult = result.map(item => ({
        userId: item.userId ? parseInt(item.userId) : null,
        defectCount: parseInt(item.defectCount),
        averageTotalTime: item.averageTotalTime ? parseFloat(parseFloat(item.averageTotalTime).toFixed(2)) : null,
        totalTime: item.totalTime ? parseInt(item.totalTime) : null,
        firstDefect: item.firstDefect,
        lastDefect: item.lastDefect
      }));

      return mappedResult;
      
    } catch (error: any) {
      console.error('Error in getDefectsByUserId:', error);
      console.error('Stack trace:', error.stack);
      return new Error('Failed to get defect data by user ID');
    }
  }

  // Get comprehensive defect analysis
  async getComprehensiveDefectAnalysis(factoryId: string, startDate?: Date, endDate?: Date) {
    try {
      const [reasonAnalysis, userAnalysis] = await Promise.all([
        this.getDefectsByReasonId(factoryId, startDate, endDate),
        this.getDefectsByUserId(factoryId, startDate, endDate)
      ]);

      if (reasonAnalysis instanceof Error || userAnalysis instanceof Error) {
        return new Error('Failed to get comprehensive defect analysis');
      }

      // Calculate overall totals
      const totalDefects = reasonAnalysis.reduce((sum, item) => sum + item.defectCount, 0);
      const totalTimeSpent = reasonAnalysis.reduce((sum, item) => sum + (item.totalTime || 0), 0);

      return {
        summary: {
          totalDefects: totalDefects,
          totalReasonTypes: reasonAnalysis.length,
          totalUsers: userAnalysis.length,
          totalTimeSpent: totalTimeSpent,
          averageTimePerDefect: totalDefects > 0 ? parseFloat((totalTimeSpent / totalDefects).toFixed(2)) : 0,
          analysisDateRange: {
            startDate: startDate || null,
            endDate: endDate || null
          }
        },
        byReasonId: reasonAnalysis,
        byUserId: userAnalysis
      };
      
    } catch (error: any) {
      console.error('Error in getComprehensiveDefectAnalysis:', error);
      return new Error('Failed to get comprehensive defect analysis');
    }
  }

  // Get comprehensive analysis combining both metrics
  async getComprehensiveAnalysis(factoryId: string, startDate?: Date, endDate?: Date) {
    try {
      const [workOrderAnalysis, dataIdAnalysis] = await Promise.all([
        this.getProductionByWorkOrder(factoryId, startDate, endDate),
        this.getProductionByDataId(factoryId, startDate, endDate)
      ]);

      if (workOrderAnalysis instanceof Error || dataIdAnalysis instanceof Error) {
        return new Error('Failed to get comprehensive analysis');
      }

      // Calculate overall totals
      const totalQuantityByWorkOrder = workOrderAnalysis.reduce((sum, item) => sum + item.totalQuantity, 0);
      const totalQuantityByDataId = dataIdAnalysis.reduce((sum, item) => sum + item.totalQuantity, 0);

      return {
        summary: {
          totalProductionQuantity: totalQuantityByWorkOrder, // Should be same as totalQuantityByDataId
          totalWorkOrders: workOrderAnalysis.length,
          totalProductionDataIds: dataIdAnalysis.length,
          analysisDateRange: {
            startDate: startDate || null,
            endDate: endDate || null
          }
        },
        byWorkOrder: workOrderAnalysis,
        byProductionDataId: dataIdAnalysis
      };
      
    } catch (error: any) {
      console.error('Error in getComprehensiveAnalysis:', error);
      return new Error('Failed to get comprehensive analysis');
    }
  }

  // Get detailed production records with filtering
  async getDetailedProduction(factoryId: string, workOrderNumber?: string, productionDataId?: number, startDate?: Date, endDate?: Date) {
    try {
      const productionRepository = await getRepository(Production, factoryId);
      
      let whereCondition: any = {};
      
      if (workOrderNumber) {
        whereCondition.workOrderNumber = workOrderNumber;
      }
      
      if (productionDataId) {
        whereCondition.productionDataId = productionDataId;
      }
      
      // Apply date filtering if provided
      if (startDate && endDate) {
        whereCondition.createDate = Between(startDate, endDate);
      } else if (startDate) {
        whereCondition.createDate = MoreThanOrEqual(startDate);
      } else if (endDate) {
        whereCondition.createDate = LessThanOrEqual(endDate);
      }

      const productions = await productionRepository.find({
        where: whereCondition,
        order: { createDate: 'DESC' },
        relations: ['productionData']
      });

      return productions;
      
    } catch (error: any) {
      console.error('Error in getDetailedProduction:', error);
      return new Error('Failed to get detailed production data');
    }
  }

  // Get detailed defect records with filtering
  async getDetailedDefects(factoryId: string, defectReasonId?: number, userId?: number, startDate?: Date, endDate?: Date) {
    try {
      const defectRepository = await getRepository(Defect, factoryId);
      
      let whereCondition: any = {};
      
      if (defectReasonId) {
        whereCondition.defectReasonId = defectReasonId;
      }
      
      if (userId) {
        whereCondition.userId = userId;
      }
      
      // Apply date filtering if provided
      if (startDate && endDate) {
        whereCondition.createDate = Between(startDate, endDate);
      } else if (startDate) {
        whereCondition.createDate = MoreThanOrEqual(startDate);
      } else if (endDate) {
        whereCondition.createDate = LessThanOrEqual(endDate);
      }

      const defects = await defectRepository.find({
        where: whereCondition,
        order: { createDate: 'DESC' },
        relations: ['defectReason']
      });

      return defects;
      
    } catch (error: any) {
      console.error('Error in getDetailedDefects:', error);
      return new Error('Failed to get detailed defect data');
    }
  }

  // WASTE ANALYSIS METHODS

  // Get waste amounts by customer name ID
  async getWasteByCustomerNameId(factoryId: string, startDate?: Date, endDate?: Date) {
    try {
      const wasteRepository = await getRepository(Waste, factoryId);
      
      const query = wasteRepository
        .createQueryBuilder('waste')
        .leftJoin('waste.customerName', 'customerName')
        .select('waste.customerNameId', 'customerNameId')
        .addSelect('customerName.optionText', 'customerNameText')
        .addSelect('SUM(waste.wasteAmount)', 'totalWasteAmount')
        .addSelect('COUNT(*)', 'recordCount')
        .addSelect('AVG(waste.wasteAmount)', 'averageWasteAmount')
        .addSelect('MIN(waste.createDate)', 'firstWaste')
        .addSelect('MAX(waste.createDate)', 'lastWaste')
        .groupBy('waste.customerNameId, customerName.optionText')
        .orderBy('SUM(waste.wasteAmount)', 'DESC');

      // Apply date filtering if provided
      if (startDate && endDate) {
        query.where('waste.createDate BETWEEN :startDate AND :endDate', { startDate, endDate });
      } else if (startDate) {
        query.where('waste.createDate >= :startDate', { startDate });
      } else if (endDate) {
        query.where('waste.createDate <= :endDate', { endDate });
      }

      const result = await query.getRawMany();

      const mappedResult = result.map(item => ({
        customerNameId: parseInt(item.customerNameId),
        customerNameText: item.customerNameText,
        totalWasteAmount: parseFloat(parseFloat(item.totalWasteAmount).toFixed(2)),
        recordCount: parseInt(item.recordCount),
        averageWasteAmount: parseFloat(parseFloat(item.averageWasteAmount).toFixed(2)),
        firstWaste: item.firstWaste,
        lastWaste: item.lastWaste
      }));

      return mappedResult;
      
    } catch (error: any) {
      console.error('Error in getWasteByCustomerNameId:', error);
      console.error('Stack trace:', error.stack);
      return new Error('Failed to get waste data by customer name ID');
    }
  }

  // Get waste amounts by product code ID
  async getWasteByProductCodeId(factoryId: string, startDate?: Date, endDate?: Date) {
    try {
      const wasteRepository = await getRepository(Waste, factoryId);
      
      const query = wasteRepository
        .createQueryBuilder('waste')
        .leftJoin('waste.productCode', 'productCode')
        .select('waste.productCodeId', 'productCodeId')
        .addSelect('productCode.optionText', 'productCodeText')
        .addSelect('SUM(waste.wasteAmount)', 'totalWasteAmount')
        .addSelect('COUNT(*)', 'recordCount')
        .addSelect('AVG(waste.wasteAmount)', 'averageWasteAmount')
        .addSelect('MIN(waste.createDate)', 'firstWaste')
        .addSelect('MAX(waste.createDate)', 'lastWaste')
        .groupBy('waste.productCodeId, productCode.optionText')
        .orderBy('SUM(waste.wasteAmount)', 'DESC');

      // Apply date filtering if provided
      if (startDate && endDate) {
        query.where('waste.createDate BETWEEN :startDate AND :endDate', { startDate, endDate });
      } else if (startDate) {
        query.where('waste.createDate >= :startDate', { startDate });
      } else if (endDate) {
        query.where('waste.createDate <= :endDate', { endDate });
      }

      const result = await query.getRawMany();

      const mappedResult = result.map(item => ({
        productCodeId: parseInt(item.productCodeId),
        productCodeText: item.productCodeText,
        totalWasteAmount: parseFloat(parseFloat(item.totalWasteAmount).toFixed(2)),
        recordCount: parseInt(item.recordCount),
        averageWasteAmount: parseFloat(parseFloat(item.averageWasteAmount).toFixed(2)),
        firstWaste: item.firstWaste,
        lastWaste: item.lastWaste
      }));

      return mappedResult;
      
    } catch (error: any) {
      console.error('Error in getWasteByProductCodeId:', error);
      console.error('Stack trace:', error.stack);
      return new Error('Failed to get waste data by product code ID');
    }
  }

  // Get waste amounts by waste reason ID
  async getWasteByReasonId(factoryId: string, startDate?: Date, endDate?: Date) {
    try {
      const wasteRepository = await getRepository(Waste, factoryId);
      
      const query = wasteRepository
        .createQueryBuilder('waste')
        .leftJoin('waste.wasteReason', 'wasteReason')
        .select('waste.wasteReasonId', 'wasteReasonId')
        .addSelect('wasteReason.optionText', 'wasteReasonText')
        .addSelect('SUM(waste.wasteAmount)', 'totalWasteAmount')
        .addSelect('COUNT(*)', 'recordCount')
        .addSelect('AVG(waste.wasteAmount)', 'averageWasteAmount')
        .addSelect('MIN(waste.createDate)', 'firstWaste')
        .addSelect('MAX(waste.createDate)', 'lastWaste')
        .groupBy('waste.wasteReasonId, wasteReason.optionText')
        .orderBy('SUM(waste.wasteAmount)', 'DESC');

      // Apply date filtering if provided
      if (startDate && endDate) {
        query.where('waste.createDate BETWEEN :startDate AND :endDate', { startDate, endDate });
      } else if (startDate) {
        query.where('waste.createDate >= :startDate', { startDate });
      } else if (endDate) {
        query.where('waste.createDate <= :endDate', { endDate });
      }

      const result = await query.getRawMany();

      const mappedResult = result.map(item => ({
        wasteReasonId: parseInt(item.wasteReasonId),
        wasteReasonText: item.wasteReasonText,
        totalWasteAmount: parseFloat(parseFloat(item.totalWasteAmount).toFixed(2)),
        recordCount: parseInt(item.recordCount),
        averageWasteAmount: parseFloat(parseFloat(item.averageWasteAmount).toFixed(2)),
        firstWaste: item.firstWaste,
        lastWaste: item.lastWaste
      }));

      return mappedResult;
      
    } catch (error: any) {
      console.error('Error in getWasteByReasonId:', error);
      console.error('Stack trace:', error.stack);
      return new Error('Failed to get waste data by reason ID');
    }
  }

  // Get waste amounts by user ID
  async getWasteByUserId(factoryId: string, startDate?: Date, endDate?: Date) {
    try {
      const wasteRepository = await getRepository(Waste, factoryId);
      
      const query = wasteRepository
        .createQueryBuilder('waste')
        .select('waste.userId', 'userId')
        .addSelect('SUM(waste.wasteAmount)', 'totalWasteAmount')
        .addSelect('COUNT(*)', 'recordCount')
        .addSelect('AVG(waste.wasteAmount)', 'averageWasteAmount')
        .addSelect('MIN(waste.createDate)', 'firstWaste')
        .addSelect('MAX(waste.createDate)', 'lastWaste')
        .groupBy('waste.userId')
        .orderBy('SUM(waste.wasteAmount)', 'DESC');

      // Apply date filtering if provided
      if (startDate && endDate) {
        query.where('waste.createDate BETWEEN :startDate AND :endDate', { startDate, endDate });
      } else if (startDate) {
        query.where('waste.createDate >= :startDate', { startDate });
      } else if (endDate) {
        query.where('waste.createDate <= :endDate', { endDate });
      }

      const result = await query.getRawMany();

      const mappedResult = result.map(item => ({
        userId: item.userId ? parseInt(item.userId) : null,
        totalWasteAmount: parseFloat(parseFloat(item.totalWasteAmount).toFixed(2)),
        recordCount: parseInt(item.recordCount),
        averageWasteAmount: parseFloat(parseFloat(item.averageWasteAmount).toFixed(2)),
        firstWaste: item.firstWaste,
        lastWaste: item.lastWaste
      }));

      return mappedResult;
      
    } catch (error: any) {
      console.error('Error in getWasteByUserId:', error);
      console.error('Stack trace:', error.stack);
      return new Error('Failed to get waste data by user ID');
    }
  }

  // Get comprehensive waste analysis
  async getComprehensiveWasteAnalysis(factoryId: string, startDate?: Date, endDate?: Date) {
    try {
      const [customerAnalysis, productCodeAnalysis, reasonAnalysis, userAnalysis] = await Promise.all([
        this.getWasteByCustomerNameId(factoryId, startDate, endDate),
        this.getWasteByProductCodeId(factoryId, startDate, endDate),
        this.getWasteByReasonId(factoryId, startDate, endDate),
        this.getWasteByUserId(factoryId, startDate, endDate)
      ]);

      if (customerAnalysis instanceof Error || productCodeAnalysis instanceof Error || 
          reasonAnalysis instanceof Error || userAnalysis instanceof Error) {
        return new Error('Failed to get comprehensive waste analysis');
      }

      // Calculate overall totals
      const totalWasteAmount = customerAnalysis.reduce((sum, item) => sum + item.totalWasteAmount, 0);
      const totalRecords = customerAnalysis.reduce((sum, item) => sum + item.recordCount, 0);

      return {
        summary: {
          totalWasteAmount: parseFloat(totalWasteAmount.toFixed(2)),
          totalRecords: totalRecords,
          totalCustomers: customerAnalysis.length,
          totalProductCodes: productCodeAnalysis.length,
          totalReasonTypes: reasonAnalysis.length,
          totalUsers: userAnalysis.length,
          averageWastePerRecord: totalRecords > 0 ? parseFloat((totalWasteAmount / totalRecords).toFixed(2)) : 0,
          analysisDateRange: {
            startDate: startDate || null,
            endDate: endDate || null
          }
        },
        byCustomerNameId: customerAnalysis,
        byProductCodeId: productCodeAnalysis,
        byReasonId: reasonAnalysis,
        byUserId: userAnalysis
      };
      
    } catch (error: any) {
      console.error('Error in getComprehensiveWasteAnalysis:', error);
      return new Error('Failed to get comprehensive waste analysis');
    }
  }

  // Get detailed waste records with filtering
  async getDetailedWastes(factoryId: string, customerNameId?: number, productCodeId?: number, wasteReasonId?: number, userId?: number, startDate?: Date, endDate?: Date) {
    try {
      const wasteRepository = await getRepository(Waste, factoryId);
      
      let whereCondition: any = {};
      
      if (customerNameId) {
        whereCondition.customerNameId = customerNameId;
      }
      
      if (productCodeId) {
        whereCondition.productCodeId = productCodeId;
      }
      
      if (wasteReasonId) {
        whereCondition.wasteReasonId = wasteReasonId;
      }
      
      if (userId) {
        whereCondition.userId = userId;
      }
      
      // Apply date filtering if provided
      if (startDate && endDate) {
        whereCondition.createDate = Between(startDate, endDate);
      } else if (startDate) {
        whereCondition.createDate = MoreThanOrEqual(startDate);
      } else if (endDate) {
        whereCondition.createDate = LessThanOrEqual(endDate);
      }

      const wastes = await wasteRepository.find({
        where: whereCondition,
        order: { createDate: 'DESC' },
        relations: ['customerName', 'productCode', 'wasteReason']
      });

      return wastes;
      
    } catch (error: any) {
      console.error('Error in getDetailedWastes:', error);
      return new Error('Failed to get detailed waste data');
    }
  }

  // Get product code breakdown for specific customer
  async getCustomerProductBreakdown(factoryId: string, customerNameId: number, startDate?: Date, endDate?: Date) {
    try {
      const wasteRepository = await getRepository(Waste, factoryId);
      
      const query = wasteRepository
        .createQueryBuilder('waste')
        .leftJoin('waste.productCode', 'productCode')
        .select('waste.productCodeId', 'productCodeId')
        .addSelect('productCode.optionText', 'productCodeText')
        .addSelect('SUM(waste.wasteAmount)', 'totalWasteAmount')
        .addSelect('COUNT(*)', 'recordCount')
        .addSelect('AVG(waste.wasteAmount)', 'averageWasteAmount')
        .addSelect('MIN(waste.createDate)', 'firstWaste')
        .addSelect('MAX(waste.createDate)', 'lastWaste')
        .where('waste.customerNameId = :customerNameId', { customerNameId })
        .groupBy('waste.productCodeId, productCode.optionText')
        .orderBy('SUM(waste.wasteAmount)', 'DESC');

      // Apply date filtering if provided
      if (startDate && endDate) {
        query.andWhere('waste.createDate BETWEEN :startDate AND :endDate', { startDate, endDate });
      } else if (startDate) {
        query.andWhere('waste.createDate >= :startDate', { startDate });
      } else if (endDate) {
        query.andWhere('waste.createDate <= :endDate', { endDate });
      }

      const result = await query.getRawMany();

      const mappedResult = result.map(item => ({
        productCodeId: parseInt(item.productCodeId),
        productCodeText: item.productCodeText,
        totalWasteAmount: parseFloat(parseFloat(item.totalWasteAmount).toFixed(2)),
        recordCount: parseInt(item.recordCount),
        averageWasteAmount: parseFloat(parseFloat(item.averageWasteAmount).toFixed(2)),
        firstWaste: item.firstWaste,
        lastWaste: item.lastWaste
      }));

      // Get customer summary - separate query without optionText in GROUP BY
      const summaryQuery = wasteRepository
        .createQueryBuilder('waste')
        .select('SUM(waste.wasteAmount)', 'totalWasteAmount')
        .addSelect('COUNT(*)', 'totalRecords')
        .where('waste.customerNameId = :customerNameId', { customerNameId });

      // Apply same date filtering to summary
      if (startDate && endDate) {
        summaryQuery.andWhere('waste.createDate BETWEEN :startDate AND :endDate', { startDate, endDate });
      } else if (startDate) {
        summaryQuery.andWhere('waste.createDate >= :startDate', { startDate });
      } else if (endDate) {
        summaryQuery.andWhere('waste.createDate <= :endDate', { endDate });
      }

      const customerSummary = await summaryQuery.getRawOne();

      // Get customer name separately
      const customerNameQuery = wasteRepository
        .createQueryBuilder('waste')
        .leftJoin('waste.customerName', 'customerName')
        .select('customerName.optionText', 'customerNameText')
        .where('waste.customerNameId = :customerNameId', { customerNameId })
        .limit(1);

      const customerNameResult = await customerNameQuery.getRawOne();

      return {
        customerNameId: customerNameId,
        customerNameText: customerNameResult?.customerNameText || null,
        customerSummary: {
          totalWasteAmount: parseFloat(parseFloat(customerSummary?.totalWasteAmount || 0).toFixed(2)),
          totalRecords: parseInt(customerSummary?.totalRecords || 0)
        },
        productBreakdown: mappedResult,
        analysisDateRange: {
          startDate: startDate || null,
          endDate: endDate || null
        }
      };
      
    } catch (error: any) {
      console.error('Error in getCustomerProductBreakdown:', error);
      console.error('Stack trace:', error.stack);
      return new Error('Failed to get customer-product breakdown');
    }
  }
} 