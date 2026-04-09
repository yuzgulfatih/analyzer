import React, { useState, useEffect } from 'react';
import { 
  Grid, Paper, Typography, Box, Card, CardContent, Alert, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton,
  Checkbox, FormControlLabel
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import BusinessIcon from '@mui/icons-material/Business';
import BuildIcon from '@mui/icons-material/Build';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import FactoryIcon from '@mui/icons-material/Factory';
import BugReportIcon from '@mui/icons-material/BugReport';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CloseIcon from '@mui/icons-material/Close';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { useTheme, alpha } from '@mui/material/styles';
import { AnalysisService, AuthService } from '../services';

// Charts
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const StatsCard = ({ title, value, icon, color, trend, trendValue, isLoading }) => {
  const theme = useTheme();
  const isTrendUp = trend === 'up';
  
  return (
    <Card 
      sx={{ 
        height: '100%', 
        bgcolor: theme.palette.background.paper,
        border: '1px solid',
        borderColor: alpha(theme.palette.divider, 0.1),
        boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 30px ${alpha(theme.palette.common.black, 0.1)}`,
        }
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ 
            width: 48, 
            height: 48, 
            borderRadius: '12px', 
            bgcolor: alpha(color, 0.1), 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: color
          }}>
            {icon}
          </Box>
          {trend && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {isTrendUp ? (
                <TrendingUpIcon sx={{ fontSize: 20, color: theme.palette.success.main }} />
              ) : (
                <TrendingDownIcon sx={{ fontSize: 20, color: theme.palette.error.main }} />
              )}
              <Typography 
                variant="caption" 
                sx={{ 
                  color: isTrendUp ? theme.palette.success.main : theme.palette.error.main,
                  fontWeight: 600 
                }}
              >
                {trendValue}%
              </Typography>
            </Box>
          )}
        </Box>
        <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', mb: 1, color: theme.palette.text.primary }}>
          {isLoading ? <CircularProgress size={24} /> : value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>
      </CardContent>
    </Card>
  );
};

const Dashboard = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analysisData, setAnalysisData] = useState({
    production: null,
    defects: null,
    waste: null
  });

  // Modal states for customer product breakdown
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerProductData, setCustomerProductData] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Column selection modal states
  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState([
    'id', 'customerName', 'productCode', 'wasteReason', 'wasteAmount', 'userId', 'createDate'
  ]);

  // Export type state - 'waste', 'production', or 'defect'
  const [exportType, setExportType] = useState('waste');

  // Available columns for different export types
  const wasteColumns = [
    { key: 'id', label: 'ID' },
    { key: 'customerName', label: 'Customer Name' },
    { key: 'productCode', label: 'Product Code' },
    { key: 'wasteReason', label: 'Waste Reason' },
    { key: 'wasteAmount', label: 'Waste Amount' },
    { key: 'userId', label: 'User ID' },
    { key: 'createDate', label: 'Create Date' },
    { key: 'wasteType', label: 'Waste Type' },
    { key: 'description', label: 'Description' }
  ];

  const productionColumns = [
    { key: 'id', label: 'ID' },
    { key: 'workOrderNumber', label: 'Work Order Number' },
    { key: 'productionDataId', label: 'Production Data ID' },
    { key: 'productionDataText', label: 'Production Data' },
    { key: 'productionQuantity', label: 'Production Quantity' },
    { key: 'userId', label: 'User ID' },
    { key: 'createDate', label: 'Create Date' },
    { key: 'shiftDate', label: 'Shift Date' },
    { key: 'description', label: 'Description' }
  ];

  const defectColumns = [
    { key: 'id', label: 'ID' },
    { key: 'defectReasonId', label: 'Defect Reason ID' },
    { key: 'defectReasonText', label: 'Defect Reason' },
    { key: 'timeSpent', label: 'Time Spent (seconds)' },
    { key: 'timeSpentMinutes', label: 'Time Spent (minutes)' },
    { key: 'userId', label: 'User ID' },
    { key: 'createDate', label: 'Create Date' },
    { key: 'description', label: 'Description' },
    { key: 'severity', label: 'Severity' },
    { key: 'status', label: 'Status' }
  ];

  // Get available columns based on export type
  const getAvailableColumns = () => {
    switch (exportType) {
      case 'production': return productionColumns;
      case 'defect': return defectColumns;
      default: return wasteColumns;
    }
  };

  // Analysis verilerini yükle
  useEffect(() => {
    const fetchAnalysisData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Geniş tarih aralığı - son 1 yıl ve gelecek 6 ay
        const endDate = new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // 6 ay ileri
        const startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // 1 yıl geri
        
        console.log('Fetching analysis data from', startDate, 'to', endDate);
        
        // Tüm analysis verilerini paralel olarak çek
        const dashboardData = await AnalysisService.getDashboardData(startDate, endDate);
        
        console.log('Dashboard data received:', dashboardData);
        setAnalysisData(dashboardData);
        
      } catch (err) {
        console.error('Error loading analysis data:', err);
        setError(err.message || 'Failed to load analysis data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchAnalysisData();
  }, []);

  // Customer product breakdown fetch function
  const fetchCustomerProductBreakdown = async (customerNameId, customerNameText) => {
    try {
      setModalLoading(true);
      setSelectedCustomer({ id: customerNameId, name: customerNameText });
      setIsModalOpen(true);

      // Geniş tarih aralığı - aynı dashboard filtresi
      const endDate = new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      console.log(`🔍 Fetching product breakdown for customer ${customerNameId} (${customerNameText})`);
      console.log(`🔍 Date range: ${startDate} to ${endDate}`);
      
      const productData = await AnalysisService.getCustomerProductBreakdown(customerNameId, startDate, endDate);
      console.log('🔍 Product data received from API:', productData);
      
      // API response has success/data wrapper, extract the actual data
      setCustomerProductData(productData.data || productData);
      
    } catch (err) {
      console.error('🔍 Error loading customer product breakdown:', err);
      setError('Failed to load customer product breakdown');
    } finally {
      setModalLoading(false);
    }
  };

  // Close modal function
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCustomer(null);
    setCustomerProductData(null);
  };

  // Export waste data function
  const handleExportWaste = async () => {
    // Open column selection modal first
    setExportType('waste');
    setSelectedColumns(['id', 'customerName', 'productCode', 'wasteReason', 'wasteAmount', 'userId', 'createDate']);
    setIsColumnModalOpen(true);
  };

  // Export production data function
  const handleExportProduction = async () => {
    // Open column selection modal first
    setExportType('production');
    setSelectedColumns(['id', 'workOrderNumber', 'productionDataText', 'productionQuantity', 'userId', 'createDate']);
    setIsColumnModalOpen(true);
  };

  // Export defect data function
  const handleExportDefect = async () => {
    // Open column selection modal first
    setExportType('defect');
    setSelectedColumns(['id', 'defectReasonText', 'timeSpentMinutes', 'userId', 'createDate']);
    setIsColumnModalOpen(true);
  };

  // Handle column selection
  const handleColumnToggle = (columnKey) => {
    setSelectedColumns(prev => 
      prev.includes(columnKey) 
        ? prev.filter(col => col !== columnKey)
        : [...prev, columnKey]
    );
  };

  // Handle export with selected columns
  const handleConfirmExport = async () => {
    try {
      setIsColumnModalOpen(false);
      
      if (selectedColumns.length === 0) {
        setError('Please select at least one column to export');
        return;
      }

      // Use same date range as dashboard
      const endDate = new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      console.log(`Exporting ${exportType} data with columns:`, selectedColumns);
      
      // Call appropriate export method based on type
      switch (exportType) {
        case 'production':
          await AnalysisService.exportProductionData(startDate, endDate, selectedColumns);
          console.log('Production data exported successfully');
          break;
        case 'defect':
          await AnalysisService.exportDefectData(startDate, endDate, selectedColumns);
          console.log('Defect data exported successfully');
          break;
        default:
          await AnalysisService.exportWasteData(startDate, endDate, selectedColumns);
          console.log('Waste data exported successfully');
          break;
      }
      
    } catch (err) {
      console.error(`Error exporting ${exportType} data:`, err);
      setError(`Failed to export ${exportType} data`);
    }
  };

  // Handle cancel column selection
  const handleCancelColumnSelection = () => {
    setIsColumnModalOpen(false);
  };

  // Production Work Orders Bar Chart Data
  const getProductionWorkOrderBarChartData = () => {
    if (!analysisData.production?.data?.byWorkOrder) {
      return {
        labels: ['No Data'],
        datasets: [{
          label: 'Production',
          data: [0],
          backgroundColor: [theme.palette.grey[300]],
        }]
      };
    }

    const workOrders = analysisData.production.data.byWorkOrder;
    
    return {
      labels: workOrders.map(item => item.workOrderNumber || 'Unknown'),
      datasets: [
        {
          label: 'Total Quantity',
          data: workOrders.map(item => item.totalQuantity || 0),
          backgroundColor: alpha(theme.palette.primary.main, 0.8),
          borderColor: theme.palette.primary.main,
          borderWidth: 1,
          borderRadius: 6,
        },
        {
          label: 'Average Quantity',
          data: workOrders.map(item => {
            const total = item.totalQuantity || 0;
            const count = item.recordCount || 1;
            return Math.round(total / count);
          }),
          backgroundColor: alpha(theme.palette.info.main, 0.8),
          borderColor: theme.palette.info.main,
          borderWidth: 1,
          borderRadius: 6,
        }
      ]
    };
  };

  // Production Data Bar Chart Data
  const getProductionDataBarChartData = () => {
    if (!analysisData.production?.data?.byProductionDataId) {
      return {
        labels: ['No Data'],
        datasets: [{
          label: 'Production',
          data: [0],
          backgroundColor: [theme.palette.grey[300]],
        }]
      };
    }

    const productionData = analysisData.production.data.byProductionDataId;
    
    return {
      labels: productionData.map(item => item.productionDataText || `Data ${item.productionDataId}`),
      datasets: [
        {
          label: 'Total Quantity',
          data: productionData.map(item => item.totalQuantity || 0),
          backgroundColor: [
            alpha(theme.palette.success.main, 0.8),
            alpha(theme.palette.info.main, 0.8),
            alpha(theme.palette.warning.main, 0.8),
            alpha(theme.palette.error.main, 0.8),
            alpha(theme.palette.secondary.main, 0.8),
            alpha(theme.palette.primary.main, 0.8),
          ],
          borderRadius: 6,
        }
      ]
    };
  };

  // Defects Pie Chart Data
  const getDefectsPieChartData = () => {
    if (!analysisData.defects?.data?.byReasonId) {
      return {
        labels: ['No Data'],
        datasets: [{
          data: [1],
          backgroundColor: [theme.palette.grey[300]],
        }]
      };
    }

    const defects = analysisData.defects.data.byReasonId;
    
    return {
      labels: defects.map(item => item.defectReasonText || `Reason ${item.defectReasonId}`),
      datasets: [
        {
          label: 'Defects by Reason',
          data: defects.map(item => item.defectCount || 0),
          backgroundColor: [
            theme.palette.error.main,
            theme.palette.warning.main,
            theme.palette.info.main,
            theme.palette.success.main,
            theme.palette.secondary.main,
          ],
          borderWidth: 0,
        },
      ],
    };
  };

  // Defects by User Bar Chart Data
  const getDefectsByUserBarChartData = () => {
    if (!analysisData.defects?.data?.byUserId) {
      return {
        labels: ['No Data'],
        datasets: [{
          label: 'Defects',
          data: [0],
          backgroundColor: [theme.palette.grey[300]],
        }]
      };
    }

    const defectUsers = analysisData.defects.data.byUserId;
    
    return {
      labels: defectUsers.map(item => `User ${item.userId}`),
      datasets: [
        {
          label: 'Defect Count',
          data: defectUsers.map(item => item.defectCount || 0),
          backgroundColor: alpha(theme.palette.error.main, 0.8),
          borderColor: theme.palette.error.main,
          borderWidth: 1,
          borderRadius: 6,
        }
      ]
    };
  };

  // Waste Bar Chart Data with Click Handler
  const getWasteBarChartData = () => {
    if (!analysisData.waste?.data?.byCustomerNameId) {
      return {
        labels: ['No Data'],
        datasets: [{
          label: 'Waste',
          data: [0],
          backgroundColor: [theme.palette.grey[300]],
        }]
      };
    }

    const waste = analysisData.waste.data.byCustomerNameId.slice(0, 6); // Top 6 customers
    
    return {
      labels: waste.map(item => item.customerNameText || `Customer ${item.customerNameId}`),
      datasets: [
        {
          label: 'Waste Amount',
          data: waste.map(item => item.totalWasteAmount || 0),
          backgroundColor: [
            alpha(theme.palette.error.main, 0.8),
            alpha(theme.palette.warning.main, 0.8),
            alpha(theme.palette.info.main, 0.8),
            alpha(theme.palette.success.main, 0.8),
            alpha(theme.palette.secondary.main, 0.8),
            alpha(theme.palette.primary.main, 0.8),
          ],
          borderRadius: 6,
          // Store customer data for click handler
          customerData: waste,
        }
      ]
    };
  };

  // Waste Chart Options with Click Handler
  const getWasteChartOptions = () => ({
    ...chartOptions,
    onClick: (event, elements) => {
      if (elements.length > 0) {
        const clickedElementIndex = elements[0].index;
        const wasteData = analysisData.waste?.data?.byCustomerNameId?.[clickedElementIndex];
        
        if (wasteData) {
          fetchCustomerProductBreakdown(wasteData.customerNameId, wasteData.customerNameText);
        }
      }
    },
    plugins: {
      ...chartOptions.plugins,
      tooltip: {
        ...chartOptions.plugins.tooltip,
        callbacks: {
          afterLabel: () => 'Click for product breakdown'
        }
      }
    }
  });

  // Waste by Reason Pie Chart Data
  const getWasteByReasonPieChartData = () => {
    if (!analysisData.waste?.data?.byReasonId) {
      return {
        labels: ['No Data'],
        datasets: [{
          data: [1],
          backgroundColor: [theme.palette.grey[300]],
        }]
      };
    }

    const wasteReasons = analysisData.waste.data.byReasonId;
    
    return {
      labels: wasteReasons.map(item => item.wasteReasonText || `Reason ${item.wasteReasonId}`),
      datasets: [
        {
          label: 'Waste by Reason',
          data: wasteReasons.map(item => item.totalWasteAmount || 0),
          backgroundColor: [
            theme.palette.warning.main,
            theme.palette.error.main,
            theme.palette.info.main,
            theme.palette.success.main,
            theme.palette.secondary.main,
          ],
          borderWidth: 0,
        },
      ],
    };
  };

  // Waste by User Bar Chart Data
  const getWasteByUserBarChartData = () => {
    if (!analysisData.waste?.data?.byUserId) {
      return {
        labels: ['No Data'],
        datasets: [{
          label: 'Waste',
          data: [0],
          backgroundColor: [theme.palette.grey[300]],
        }]
      };
    }

    const wasteUsers = analysisData.waste.data.byUserId;
    
    return {
      labels: wasteUsers.map(item => `User ${item.userId}`),
      datasets: [
        {
          label: 'Waste Amount',
          data: wasteUsers.map(item => item.totalWasteAmount || 0),
          backgroundColor: alpha(theme.palette.warning.main, 0.8),
          borderColor: theme.palette.warning.main,
          borderWidth: 1,
          borderRadius: 6,
        }
      ]
    };
  };

  // Customer Product Breakdown Chart Data
  const getCustomerProductChartData = () => {
    console.log('🔍 getCustomerProductChartData called');
    console.log('🔍 customerProductData:', customerProductData);
    
    if (!customerProductData?.productBreakdown) {
      console.log('🔍 No productBreakdown found, returning default data');
      console.log('🔍 Full customerProductData structure:', JSON.stringify(customerProductData, null, 2));
      return {
        labels: ['No Data'],
        datasets: [{
          label: 'Product Waste',
          data: [0],
          backgroundColor: [theme.palette.grey[300]],
        }]
      };
    }

    const products = customerProductData.productBreakdown;
    console.log('🔍 Products data:', products);
    
    const chartData = {
      labels: products.map(item => item.productCodeText || `Product ${item.productCodeId}`),
      datasets: [
        {
          label: 'Waste Amount',
          data: products.map(item => item.totalWasteAmount || 0),
          backgroundColor: products.map((_, index) => alpha(
            [theme.palette.error.main, theme.palette.warning.main, theme.palette.info.main, 
             theme.palette.success.main, theme.palette.secondary.main, theme.palette.primary.main][index % 6], 
            0.8
          )),
          borderRadius: 6,
        }
      ]
    };
    
    console.log('🔍 Generated chart data:', chartData);
    return chartData;
  };

  // Chart options
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: theme.palette.text.primary,
          usePointStyle: true,
          boxWidth: 6,
          boxHeight: 6,
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: theme.palette.background.paper,
        titleColor: theme.palette.text.primary,
        bodyColor: theme.palette.text.secondary,
        borderColor: theme.palette.divider,
        borderWidth: 1,
        padding: 12,
        boxPadding: 8,
      },
    },
    scales: {
      x: {
        grid: {
          color: alpha(theme.palette.divider, 0.1),
        },
        ticks: {
          color: theme.palette.text.secondary,
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: alpha(theme.palette.divider, 0.1),
        },
        ticks: {
          color: theme.palette.text.secondary,
        },
      },
    },
  };

  // Pie chart options
  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: theme.palette.text.primary,
          usePointStyle: true,
          boxWidth: 12,
          boxHeight: 12,
          padding: 15,
        },
      },
      tooltip: {
        backgroundColor: theme.palette.background.paper,
        titleColor: theme.palette.text.primary,
        bodyColor: theme.palette.text.secondary,
        borderColor: theme.palette.divider,
        borderWidth: 1,
      },
    },
  };

  // Summary values
  const productionSummary = analysisData.production?.data?.summary;
  const defectsSummary = analysisData.defects?.data?.summary;
  const wasteSummary = analysisData.waste?.data?.summary;

  return (
    <Box sx={{ flexGrow: 1, py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom color="text.primary" sx={{ fontWeight: 'bold', mb: 4 }}>
        Production Analytics Dashboard
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}
      
      {/* Charts - Organized by Sections */}
      
      {/* PRODUCTION SECTION */}
      <Box sx={{ mb: 6 }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          mb: 3 
        }}>
          <Typography variant="h5" component="h2" gutterBottom color="text.primary" sx={{ 
            fontWeight: 'bold', 
            mb: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>
            <FactoryIcon sx={{ color: theme.palette.primary.main }} />
            Production Analytics
          </Typography>
          
          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={handleExportProduction}
            sx={{
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              '&:hover': {
                borderColor: theme.palette.primary.dark,
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
              }
            }}
          >
            Export Excel
          </Button>
        </Box>
        
        {/* Production Summary Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Total Production" 
              value={productionSummary?.totalProductionQuantity?.toLocaleString() || '0'} 
              icon={<FactoryIcon />} 
              color={theme.palette.primary.main}
              isLoading={loading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Work Orders" 
              value={productionSummary?.totalWorkOrders?.toString() || '0'} 
              icon={<AssessmentIcon />} 
              color={theme.palette.info.main}
              isLoading={loading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Production Data IDs" 
              value={productionSummary?.totalProductionDataIds?.toString() || '0'} 
              icon={<BusinessIcon />} 
              color={theme.palette.success.main}
              isLoading={loading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Average per Order" 
              value={productionSummary?.totalWorkOrders > 0 ? 
                Math.round(productionSummary.totalProductionQuantity / productionSummary.totalWorkOrders).toLocaleString() : '0'
              } 
              icon={<TrendingUpIcon />} 
              color={theme.palette.secondary.main}
              isLoading={loading}
            />
          </Grid>
        </Grid>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ 
              p: 3, 
              height: '100%',
              borderRadius: theme.shape.borderRadius * 1.5,
              border: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.1),
              boxShadow: `0 3px 15px ${alpha(theme.palette.common.black, 0.05)}`,
            }}>
              <Typography variant="h6" gutterBottom color="text.primary" sx={{ fontWeight: 600, mb: 3 }}>
                Production by Work Orders
              </Typography>
              <Box sx={{ height: 350 }}>
                {loading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Bar 
                    data={getProductionWorkOrderBarChartData()} 
                    options={chartOptions}
                  />
                )}
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper sx={{ 
              p: 3, 
              height: '100%',
              borderRadius: theme.shape.borderRadius * 1.5,
              border: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.1),
              boxShadow: `0 3px 15px ${alpha(theme.palette.common.black, 0.05)}`,
            }}>
              <Typography variant="h6" gutterBottom color="text.primary" sx={{ fontWeight: 600, mb: 3 }}>
                Production by Data IDs
              </Typography>
              <Box sx={{ height: 350 }}>
                {loading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Bar 
                    data={getProductionDataBarChartData()} 
                    options={chartOptions}
                  />
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* WASTE SECTION */}
      <Box sx={{ mb: 6 }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          mb: 3 
        }}>
          <Typography variant="h5" component="h2" gutterBottom color="text.primary" sx={{ 
            fontWeight: 'bold', 
            mb: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>
            <DeleteOutlineIcon sx={{ color: theme.palette.warning.main }} />
            Waste Analytics
          </Typography>
          
          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={handleExportWaste}
            sx={{
              borderColor: theme.palette.warning.main,
              color: theme.palette.warning.main,
              '&:hover': {
                borderColor: theme.palette.warning.dark,
                backgroundColor: alpha(theme.palette.warning.main, 0.1),
              }
            }}
          >
            Export Excel
          </Button>
        </Box>
        
        {/* Waste Summary Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Total Waste Amount" 
              value={wasteSummary?.totalWasteAmount?.toLocaleString() || '0'} 
              icon={<DeleteOutlineIcon />} 
              color={theme.palette.warning.main}
              isLoading={loading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Total Records" 
              value={wasteSummary?.totalRecords?.toString() || '0'} 
              icon={<AssessmentIcon />} 
              color={theme.palette.error.main}
              isLoading={loading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Total Customers" 
              value={wasteSummary?.totalCustomers?.toString() || '0'} 
              icon={<PeopleIcon />} 
              color={theme.palette.info.main}
              isLoading={loading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Average per Record" 
              value={wasteSummary?.averageWastePerRecord?.toFixed(2) || '0'} 
              icon={<TrendingDownIcon />} 
              color={theme.palette.secondary.main}
              isLoading={loading}
            />
          </Grid>
        </Grid>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ 
              p: 3,
              height: '100%',
              borderRadius: theme.shape.borderRadius * 1.5,
              border: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.1),
              boxShadow: `0 3px 15px ${alpha(theme.palette.common.black, 0.05)}`,
            }}>
              <Typography variant="h6" gutterBottom color="text.primary" sx={{ fontWeight: 600, mb: 3 }}>
                Waste by Customer
              </Typography>
              <Box sx={{ height: 350 }}>
                {loading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Bar 
                    data={getWasteBarChartData()} 
                    options={getWasteChartOptions()}
                  />
                )}
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ 
              p: 3,
              height: '100%',
              borderRadius: theme.shape.borderRadius * 1.5,
              border: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.1),
              boxShadow: `0 3px 15px ${alpha(theme.palette.common.black, 0.05)}`,
            }}>
              <Typography variant="h6" gutterBottom color="text.primary" sx={{ fontWeight: 600, mb: 3 }}>
                Waste by Reason
              </Typography>
              <Box sx={{ height: 350, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                {loading ? (
                  <CircularProgress />
                ) : (
                  <Pie 
                    data={getWasteByReasonPieChartData()} 
                    options={pieChartOptions}
                  />
                )}
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ 
              p: 3,
              height: '100%',
              borderRadius: theme.shape.borderRadius * 1.5,
              border: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.1),
              boxShadow: `0 3px 15px ${alpha(theme.palette.common.black, 0.05)}`,
            }}>
              <Typography variant="h6" gutterBottom color="text.primary" sx={{ fontWeight: 600, mb: 3 }}>
                Waste by User
              </Typography>
              <Box sx={{ height: 350 }}>
                {loading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Bar 
                    data={getWasteByUserBarChartData()} 
                    options={chartOptions}
                  />
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* DEFECTS SECTION */}
      <Box sx={{ mb: 6 }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          mb: 3 
        }}>
          <Typography variant="h5" component="h2" gutterBottom color="text.primary" sx={{ 
            fontWeight: 'bold', 
            mb: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>
            <BugReportIcon sx={{ color: theme.palette.error.main }} />
            Defects Analytics
          </Typography>
          
          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={handleExportDefect}
            sx={{
              borderColor: theme.palette.error.main,
              color: theme.palette.error.main,
              '&:hover': {
                borderColor: theme.palette.error.dark,
                backgroundColor: alpha(theme.palette.error.main, 0.1),
              }
            }}
          >
            Export Excel
          </Button>
        </Box>
        
        {/* Defects Summary Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Total Defects" 
              value={defectsSummary?.totalDefects?.toLocaleString() || '0'} 
              icon={<BugReportIcon />} 
              color={theme.palette.error.main}
              isLoading={loading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Reason Types" 
              value={defectsSummary?.totalReasonTypes?.toString() || '0'} 
              icon={<BuildIcon />} 
              color={theme.palette.warning.main}
              isLoading={loading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Total Time Spent" 
              value={defectsSummary?.totalTimeSpent ? `${Math.round(defectsSummary.totalTimeSpent / 60)} min` : '0 min'} 
              icon={<AssessmentIcon />} 
              color={theme.palette.info.main}
              isLoading={loading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard 
              title="Avg Time per Defect" 
              value={defectsSummary?.averageTimePerDefect ? `${Math.round(defectsSummary.averageTimePerDefect / 60)} min` : '0 min'} 
              icon={<TrendingDownIcon />} 
              color={theme.palette.secondary.main}
              isLoading={loading}
            />
          </Grid>
        </Grid>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ 
              p: 3, 
              height: '100%',
              borderRadius: theme.shape.borderRadius * 1.5,
              border: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.1),
              boxShadow: `0 3px 15px ${alpha(theme.palette.common.black, 0.05)}`,
            }}>
              <Typography variant="h6" gutterBottom color="text.primary" sx={{ fontWeight: 600, mb: 3 }}>
                Defects by Reason
              </Typography>
              <Box sx={{ height: 350, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                {loading ? (
                  <CircularProgress />
                ) : (
                  <Pie 
                    data={getDefectsPieChartData()} 
                    options={pieChartOptions}
                  />
                )}
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper sx={{ 
              p: 3, 
              height: '100%',
              borderRadius: theme.shape.borderRadius * 1.5,
              border: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.1),
              boxShadow: `0 3px 15px ${alpha(theme.palette.common.black, 0.05)}`,
            }}>
              <Typography variant="h6" gutterBottom color="text.primary" sx={{ fontWeight: 600, mb: 3 }}>
                Defects by User
              </Typography>
              <Box sx={{ height: 350 }}>
                {loading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Bar 
                    data={getDefectsByUserBarChartData()} 
                    options={chartOptions}
                  />
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>
      
      {/* Customer Product Breakdown Modal */}
      <Dialog 
        open={isModalOpen} 
        onClose={handleCloseModal}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          pb: 1
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FactoryIcon sx={{ color: theme.palette.warning.main }} />
            <Typography variant="h6">
              {selectedCustomer?.name} - Product Breakdown
            </Typography>
          </Box>
          <IconButton onClick={handleCloseModal} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ pt: 2 }}>
          {modalLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
              <CircularProgress />
            </Box>
          ) : customerProductData ? (
            <Box>
              {/* Customer Summary */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6}>
                  <Card sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1) }}>
                    <CardContent sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h6" color="warning.main">
                        {customerProductData.customerSummary?.totalWasteAmount || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Waste Amount
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={6}>
                  <Card sx={{ bgcolor: alpha(theme.palette.info.main, 0.1) }}>
                    <CardContent sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h6" color="info.main">
                        {customerProductData.customerSummary?.totalRecords || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Records
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Product Breakdown Chart */}
              <Paper sx={{ p: 3, bgcolor: alpha(theme.palette.background.paper, 0.8) }}>
                <Typography variant="h6" gutterBottom>
                  Waste by Product
                </Typography>
                <Box sx={{ height: 350 }}>
                  <Bar 
                    data={getCustomerProductChartData()} 
                    options={chartOptions}
                  />
                </Box>
              </Paper>
            </Box>
          ) : (
            <Alert severity="warning">
              No product data available for this customer.
            </Alert>
          )}
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleCloseModal} variant="outlined">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Column Selection Modal */}
      <Dialog
        open={isColumnModalOpen}
        onClose={handleCancelColumnSelection}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          pb: 1
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FileDownloadIcon />
            <Typography variant="h6">
              Select Columns for {exportType.charAt(0).toUpperCase() + exportType.slice(1)} Export
            </Typography>
          </Box>
          <IconButton onClick={handleCancelColumnSelection} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ pt: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Select the columns you want to include in the exported {exportType} Excel file.
          </Typography>
          <Grid container spacing={1}>
            {getAvailableColumns().map(column => (
              <Grid item xs={12} key={column.key}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={selectedColumns.includes(column.key)}
                      onChange={() => handleColumnToggle(column.key)}
                      name={column.key}
                      size="small"
                    />
                  }
                  label={column.label}
                />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleCancelColumnSelection} variant="outlined">
            Cancel
          </Button>
          <Button onClick={handleConfirmExport} variant="contained" color="primary">
            Export
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Dashboard; 