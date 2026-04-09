import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { BarChart, LineChart, PieChart } from 'react-native-gifted-charts';
import { AnalysisService } from '../../services/AnalysisService';
import MainPage from '../../components/MainPage';
import PageHeader from '../../components/PageHeader';
import MediumTitle from '../../components/titles/MediumTitle';
import SmallText from '../../components/texts/SmallText';
import { colors } from '../../styles/theme/colors';
import { spacing } from '../../styles/theme/spacing';
import { typography } from '../../styles/theme/typography';

const { width, height } = Dimensions.get('window');

export default function AnalysisScreen() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('production');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({});
  const [detailedData, setDetailedData] = useState([]);

  const tabs = [
    { id: 'production', title: 'Üretim Analizi', icon: '📊' },
    { id: 'detailed', title: 'Detaylı Üretim', icon: '📋' },
    { id: 'defects', title: 'Hata Analizi', icon: '⚠️' },
    { id: 'waste', title: 'Fire Analizi', icon: '🗑️' },
  ];

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      let result;
      
      switch (activeTab) {
        case 'production':
          result = await AnalysisService.getComprehensiveAnalysis();
          setData(result.data || {});
          break;
        case 'detailed':
          result = await AnalysisService.getDetailedProduction();
          setDetailedData(result.data || []);
          break;
        case 'defects':
          result = await AnalysisService.getComprehensiveDefectAnalysis();
          setData(result.data || {});
          break;
        case 'waste':
          result = await AnalysisService.getComprehensiveWasteAnalysis();
          setData(result.data || {});
          break;
      }
    } catch (error) {
      console.error('Analiz verisi alınırken hata:', error);
      Alert.alert('Hata', 'Veriler alınırken bir hata oluştu');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    fetchData(true);
  };

  // Tab değiştiğinde veriyi otomatik yükle
  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const renderSummaryCard = (title, value, subtitle, color = colors.primary) => (
    <View style={styles.summaryCard}>
      <LinearGradient
        colors={[color, color + '80']}
        style={styles.summaryCardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.summaryTitle}>{title}</Text>
        <Text style={styles.summaryValue}>{value}</Text>
        <Text style={styles.summarySubtitle}>{subtitle}</Text>
      </LinearGradient>
    </View>
  );

  const renderProductionCharts = () => {
    if (!data.summary && !data.byWorkOrder && !data.byProductionDataId) {
      return (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataIcon}>📊</Text>
          <Text style={styles.noDataText}>Veri bulunamadı</Text>
          <Text style={styles.noDataSubtext}>Üretim verisi bulunmuyor</Text>
        </View>
      );
    }

    return (
      <View>
        {/* Üretim Özeti */}
        <View style={styles.summaryContainer}>
          <MediumTitle title="Üretim Özeti" color={colors.black} />
          <View style={styles.summaryCards}>
            {renderSummaryCard(
              "Toplam Üretim",
              data.summary?.totalProductionQuantity || 0,
              "Adet",
              "#4CAF50"
            )}
            {renderSummaryCard(
              "Toplam İş Emri",
              data.summary?.totalWorkOrders || 0,
              "Adet",
              "#2196F3"
            )}
            {renderSummaryCard(
              "Üretim Kaydı",
              data.summary?.totalProductionDataIds || 0,
              "Kayıt",
              "#FF9800"
            )}
          </View>
        </View>

                 {/* İş Emri Analizi */}
         {data.byWorkOrder && data.byWorkOrder.length > 0 && (
           <View style={styles.chartContainer}>
             <View style={styles.chartHeader}>
               <MediumTitle title="İş Emri Analizi" color={colors.black} />
               <Text style={styles.chartSubtitle}>İş emirlerine göre üretim dağılımı</Text>
             </View>
             <BarChart
               data={data.byWorkOrder.map((item, index) => ({
                 value: item.totalQuantity,
                 label: item.workOrderNumber,
                 frontColor: '#4CAF50',
                 gradientColor: '#4CAF50',
               }))}
               width={width - 40}
               height={220}
               barWidth={30}
               spacing={20}
               hideRules
               showVerticalLines={false}
               xAxisLabelTextStyle={styles.chartLabel}
               yAxisTextStyle={styles.chartLabel}
               barBorderRadius={4}
             />
             <View style={styles.colorLegend}>
               <View style={styles.legendItem}>
                 <View style={[styles.legendColor, { backgroundColor: '#4CAF50' }]} />
                 <Text style={styles.legendText}>Yeşil: Üretim Miktarı</Text>
               </View>
             </View>
           </View>
         )}

                 {/* Üretim Verisi Analizi */}
         {data.byProductionDataId && data.byProductionDataId.length > 0 && (
           <View style={styles.chartContainer}>
             <View style={styles.chartHeader}>
               <MediumTitle title="Üretim Verisi Analizi" color={colors.black} />
               <Text style={styles.chartSubtitle}>Üretim verilerine göre dağılım</Text>
             </View>
             <PieChart
               data={data.byProductionDataId.map((item, index) => ({
                 value: item.totalQuantity,
                 text: item.productionDataText,
                 color: ['#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#607D8B'][index % 5],
               }))}
               radius={100}
               innerRadius={50}
               centerLabelComponent={() => (
                 <View style={styles.pieCenterContainer}>
                   <Text style={styles.pieCenterLabel}>Üretim</Text>
                   <Text style={styles.pieCenterValue}>{data.summary?.totalProductionQuantity || 0}</Text>
                 </View>
               )}
             />
                           <View style={styles.colorLegend}>
                {data.byProductionDataId.map((item, index) => (
                  <View key={index} style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: ['#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#607D8B'][index % 5] }]} />
                    <Text style={styles.legendText}>{item.productionDataText}: {item.totalQuantity} Adet</Text>
                  </View>
                ))}
              </View>
           </View>
         )}

        {/* Detaylı Üretim Tablosu */}
        {data.byProductionDataId && data.byProductionDataId.length > 0 && (
          <View style={styles.chartContainer}>
            <View style={styles.chartHeader}>
              <MediumTitle title="Detaylı Üretim Bilgileri" color={colors.black} />
              <Text style={styles.chartSubtitle}>Üretim verilerinin detaylı analizi</Text>
            </View>
            {data.byProductionDataId.map((item, index) => (
              <View key={index} style={styles.detailCard}>
                <View style={styles.detailHeader}>
                  <Text style={styles.detailTitle}>{item.productionDataText}</Text>
                  <Text style={styles.detailQuantity}>{item.totalQuantity} Adet</Text>
                </View>
                <View style={styles.detailInfo}>
                  <Text style={styles.detailText}>Kayıt Sayısı: {item.recordCount}</Text>
                  <Text style={styles.detailText}>İlk Üretim: {new Date(item.firstProduction).toLocaleDateString('tr-TR')}</Text>
                  <Text style={styles.detailText}>Son Üretim: {new Date(item.lastProduction).toLocaleDateString('tr-TR')}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  const renderDetailedProduction = () => {
    if (!detailedData || detailedData.length === 0) {
      return (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataIcon}>📋</Text>
          <Text style={styles.noDataText}>Veri bulunamadı</Text>
          <Text style={styles.noDataSubtext}>Üretim verisi bulunmuyor</Text>
        </View>
      );
    }

    // Veriyi analiz et
    const totalQuantity = detailedData.reduce((sum, item) => sum + item.productionQuantity, 0);
    const uniqueWorkOrders = [...new Set(detailedData.map(item => item.workOrderNumber))];
    const uniqueProductionTypes = [...new Set(detailedData.map(item => item.productionData.optionText))];

    // Üretim türlerine göre grupla
    const productionByType = {};
    detailedData.forEach(item => {
      const type = item.productionData.optionText;
      if (!productionByType[type]) {
        productionByType[type] = 0;
      }
      productionByType[type] += item.productionQuantity;
    });

    // İş emirlerine göre grupla
    const productionByWorkOrder = {};
    detailedData.forEach(item => {
      const workOrder = item.workOrderNumber;
      if (!productionByWorkOrder[workOrder]) {
        productionByWorkOrder[workOrder] = 0;
      }
      productionByWorkOrder[workOrder] += item.productionQuantity;
    });

    return (
      <View>
        {/* Detaylı Üretim Özeti */}
        <View style={styles.summaryContainer}>
          <MediumTitle title="Detaylı Üretim Özeti" color={colors.black} />
          <View style={styles.summaryCards}>
            {renderSummaryCard(
              "Toplam Üretim",
              totalQuantity,
              "Adet",
              "#4CAF50"
            )}
            {renderSummaryCard(
              "İş Emri Sayısı",
              uniqueWorkOrders.length,
              "Adet",
              "#2196F3"
            )}
            {renderSummaryCard(
              "Üretim Türü",
              uniqueProductionTypes.length,
              "Çeşit",
              "#FF9800"
            )}
          </View>
        </View>

        {/* Üretim Türü Analizi */}
        {Object.keys(productionByType).length > 0 && (
          <View style={styles.chartContainer}>
            <View style={styles.chartHeader}>
              <MediumTitle title="Üretim Türü Analizi" color={colors.black} />
              <Text style={styles.chartSubtitle}>Üretim türlerine göre dağılım</Text>
            </View>
                         <PieChart
               data={Object.entries(productionByType).map(([type, quantity], index) => ({
                 value: quantity,
                 text: type,
                 color: ['#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#607D8B'][index % 5],
               }))}
               radius={100}
               innerRadius={50}
               centerLabelComponent={() => (
                 <View style={styles.pieCenterContainer}>
                   <Text style={styles.pieCenterLabel}>Toplam</Text>
                   <Text style={styles.pieCenterValue}>{totalQuantity}</Text>
                 </View>
               )}
             />
             <View style={styles.colorLegend}>
               {Object.entries(productionByType).map(([type, quantity], index) => (
                 <View key={index} style={styles.legendItem}>
                   <View style={[styles.legendColor, { backgroundColor: ['#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#607D8B'][index % 5] }]} />
                   <Text style={styles.legendText}>{type}: {quantity} Adet</Text>
                 </View>
               ))}
             </View>
          </View>
        )}

        {/* İş Emri Analizi */}
        {Object.keys(productionByWorkOrder).length > 0 && (
          <View style={styles.chartContainer}>
            <View style={styles.chartHeader}>
              <MediumTitle title="İş Emri Analizi" color={colors.black} />
              <Text style={styles.chartSubtitle}>İş emirlerine göre üretim dağılımı</Text>
            </View>
                         <BarChart
               data={Object.entries(productionByWorkOrder).map(([workOrder, quantity]) => ({
                 value: quantity,
                 label: workOrder,
                 frontColor: '#4CAF50',
                 gradientColor: '#4CAF50',
               }))}
               width={width - 40}
               height={220}
               barWidth={30}
               spacing={20}
               hideRules
               showVerticalLines={false}
               xAxisLabelTextStyle={styles.chartLabel}
               yAxisTextStyle={styles.chartLabel}
               barBorderRadius={4}
             />
             <View style={styles.colorLegend}>
               <View style={styles.legendItem}>
                 <View style={[styles.legendColor, { backgroundColor: '#4CAF50' }]} />
                 <Text style={styles.legendText}>Yeşil: Üretim Miktarı</Text>
               </View>
             </View>
          </View>
        )}

        {/* Detaylı Üretim Listesi */}
        <View style={styles.chartContainer}>
          <View style={styles.chartHeader}>
            <MediumTitle title="Detaylı Üretim Listesi" color={colors.black} />
            <Text style={styles.chartSubtitle}>Tüm üretim kayıtları</Text>
          </View>
          {detailedData.map((item, index) => (
            <View key={index} style={styles.detailedCard}>
              <View style={styles.detailedHeader}>
                <Text style={styles.detailedTitle}>{item.productionData.optionText}</Text>
                <Text style={styles.detailedQuantity}>{item.productionQuantity} Adet</Text>
              </View>
              <View style={styles.detailedInfo}>
                <Text style={styles.detailedText}>İş Emri: {item.workOrderNumber}</Text>
                <Text style={styles.detailedText}>Tarih: {new Date(item.createDate).toLocaleDateString('tr-TR')}</Text>
                <Text style={styles.detailedText}>Saat: {new Date(item.createDate).toLocaleTimeString('tr-TR')}</Text>
                {item.notes && (
                  <Text style={styles.detailedText}>Not: {item.notes}</Text>
                )}
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderDefectCharts = () => {
    if (!data.byReasonId && !data.byUserId) {
      return (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataIcon}>⚠️</Text>
          <Text style={styles.noDataText}>Veri bulunamadı</Text>
          <Text style={styles.noDataSubtext}>Hata verisi bulunmuyor</Text>
        </View>
      );
    }

    const totalDefects = data.byReasonId?.reduce((sum, item) => sum + item.defectCount, 0) || 0;
    const uniqueUsers = data.byUserId?.length || 0;

    return (
      <View>
        {/* Hata Özeti */}
        <View style={styles.summaryContainer}>
          <MediumTitle title="Hata Özeti" color={colors.black} />
          <View style={styles.summaryCards}>
            {renderSummaryCard(
              "Toplam Hata",
              totalDefects,
              "Adet",
              "#FF6B6B"
            )}
            {renderSummaryCard(
              "Hata Yapan Kullanıcı",
              uniqueUsers,
              "Kişi",
              "#FF9800"
            )}
          </View>
        </View>

                 {/* Hata Sebebi Analizi */}
         {data.byReasonId && data.byReasonId.length > 0 && (
           <View style={styles.chartContainer}>
             <View style={styles.chartHeader}>
               <MediumTitle title="Hata Sebebi Analizi" color={colors.black} />
               <Text style={styles.chartSubtitle}>Hata sebeplerine göre dağılım</Text>
             </View>
             <PieChart
               data={data.byReasonId.map((item, index) => ({
                 value: item.defectCount,
                 text: item.defectReasonText || `Sebep ${item.defectReasonId}`,
                 color: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'][index % 5],
               }))}
               radius={100}
               innerRadius={50}
               centerLabelComponent={() => (
                 <View style={styles.pieCenterContainer}>
                   <Text style={styles.pieCenterLabel}>Hatalar</Text>
                   <Text style={styles.pieCenterValue}>{totalDefects}</Text>
                 </View>
               )}
             />
                           <View style={styles.colorLegend}>
                {data.byReasonId.map((item, index) => (
                  <View key={index} style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'][index % 5] }]} />
                    <Text style={styles.legendText}>{item.defectReasonText || `Sebep ${item.defectReasonId}`}: {item.defectCount} Adet</Text>
                  </View>
                ))}
              </View>
           </View>
         )}

                 {/* Kullanıcı Bazlı Hata Analizi */}
         {data.byUserId && data.byUserId.length > 0 && (
           <View style={styles.chartContainer}>
             <View style={styles.chartHeader}>
               <MediumTitle title="Kullanıcı Bazlı Hata Analizi" color={colors.black} />
               <Text style={styles.chartSubtitle}>Kullanıcılara göre hata dağılımı</Text>
             </View>
             <BarChart
               data={data.byUserId.map(item => ({
                 value: item.defectCount,
                 label: `${item.userId}`,
                 frontColor: '#FF6B6B',
                 gradientColor: '#FF6B6B',
               }))}
               width={width - 40}
               height={220}
               barWidth={30}
               spacing={20}
               hideRules
               showVerticalLines={false}
               xAxisLabelTextStyle={styles.chartLabel}
               yAxisTextStyle={styles.chartLabel}
               barBorderRadius={4}
             />
             <View style={styles.colorLegend}>
               <View style={styles.legendItem}>
                 <View style={[styles.legendColor, { backgroundColor: '#FF6B6B' }]} />
                 <Text style={styles.legendText}>Kırmızı: Hata Sayısı</Text>
               </View>
             </View>
           </View>
         )}
      </View>
    );
  };

  const renderWasteCharts = () => {
    if (!data.byCustomerNameId && !data.byProductCodeId) {
      return (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataIcon}>🗑️</Text>
          <Text style={styles.noDataText}>Veri bulunamadı</Text>
          <Text style={styles.noDataSubtext}>Fire verisi bulunmuyor</Text>
        </View>
      );
    }

    const totalWaste = data.byCustomerNameId?.reduce((sum, item) => sum + item.totalWasteAmount, 0) || 0;
    const uniqueProducts = data.byProductCodeId?.length || 0;

    return (
      <View>
        {/* Fire Özeti */}
        <View style={styles.summaryContainer}>
          <MediumTitle title="Fire Özeti" color={colors.black} />
          <View style={styles.summaryCards}>
                         {renderSummaryCard(
               "Toplam Fire Miktarı",
               Math.round(totalWaste),
               "Adet",
               "#FF9800"
             )}
            {renderSummaryCard(
              "Fire Olan Ürün",
              uniqueProducts,
              "Çeşit",
              "#9C27B0"
            )}
          </View>
        </View>

                 {/* Müşteri Bazlı Fire Analizi */}
         {data.byCustomerNameId && data.byCustomerNameId.length > 0 && (
           <View style={styles.chartContainer}>
             <View style={styles.chartHeader}>
               <MediumTitle title="Müşteri Bazlı Fire Analizi" color={colors.black} />
               <Text style={styles.chartSubtitle}>Müşterilere göre fire dağılımı (Tıklayarak detayları görün)</Text>
             </View>
             <BarChart
               data={data.byCustomerNameId.map(item => ({
                 value: item.totalWasteAmount,
                 label: item.customerNameText || `Müşteri ${item.customerNameId}`,
                 frontColor: '#FF9800',
                 gradientColor: '#FF9800',
               }))}
               width={width - 40}
               height={220}
               barWidth={30}
               spacing={20}
               hideRules
               showVerticalLines={false}
               xAxisLabelTextStyle={styles.chartLabel}
               yAxisTextStyle={styles.chartLabel}
               barBorderRadius={4}
               onPress={(item, index) => {
                 const customerData = data.byCustomerNameId[index];
                 navigation.navigate('CustomerWasteDetailScreen', {
                   customerId: customerData.customerNameId,
                   customerName: customerData.customerNameText || `Müşteri ${customerData.customerNameId}`
                 });
               }}
             />
             <View style={styles.colorLegend}>
               <View style={styles.legendItem}>
                 <View style={[styles.legendColor, { backgroundColor: '#FF9800' }]} />
                 <Text style={styles.legendText}>Fire Miktarı</Text>
               </View>
             </View>
           </View>
         )}

                 {/* Ürün Bazlı Fire Analizi */}
         {data.byProductCodeId && data.byProductCodeId.length > 0 && (
           <View style={styles.chartContainer}>
             <View style={styles.chartHeader}>
               <MediumTitle title="Ürün Bazlı Fire Analizi" color={colors.black} />
               <Text style={styles.chartSubtitle}>Ürünlere göre fire dağılımı</Text>
             </View>
             <PieChart
               data={data.byProductCodeId.map((item, index) => ({
                 value: item.totalWasteAmount,
                 text: item.productCodeText || `Ürün ${item.productCodeId}`,
                 color: ['#9C27B0', '#E91E63', '#FF5722', '#795548', '#607D8B'][index % 5],
               }))}
               radius={100}
               innerRadius={50}
               centerLabelComponent={() => (
                 <View style={styles.pieCenterContainer}>
                   <Text style={styles.pieCenterLabel}>Fire</Text>
                   <Text style={styles.pieCenterValue}>{Math.round(totalWaste)}</Text>
                 </View>
               )}
             />
                           <View style={styles.colorLegend}>
                {data.byProductCodeId.map((item, index) => (
                  <View key={index} style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: ['#9C27B0', '#E91E63', '#FF5722', '#795548', '#607D8B'][index % 5] }]} />
                    <Text style={styles.legendText}>{item.productCodeText || `Ürün ${item.productCodeId}`}: {Math.round(item.totalWasteAmount)} Adet</Text>
                  </View>
                ))}
              </View>
           </View>
         )}
      </View>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'production':
        return renderProductionCharts();
      case 'detailed':
        return renderDetailedProduction();
      case 'defects':
        return renderDefectCharts();
      case 'waste':
        return renderWasteCharts();
      default:
        return null;
    }
  };

  return (
    <MainPage header={<PageHeader title="Analiz" />}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        horizontal={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        {/* Tab Menüsü */}
        <View style={styles.tabContainer}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tab,
                activeTab === tab.id && styles.activeTab,
              ]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Text style={styles.tabIcon}>{tab.icon}</Text>
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab.id && styles.activeTabText,
                ]}
              >
                {tab.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Loading */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Veriler yükleniyor...</Text>
          </View>
        )}

        {/* İçerik */}
        {!loading && renderContent()}
      </ScrollView>
    </MainPage>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    margin: spacing.horizontalMedium,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 6,
    width: width - (spacing.horizontalMedium * 2),
    alignSelf: 'center',
    elevation: 4,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  tab: {
    flex: 1,
    padding: spacing.verticalMedium,
    alignItems: 'center',
    borderRadius: 12,
    marginHorizontal: 2,
  },
  activeTab: {
    backgroundColor: colors.primary,
    elevation: 0,
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
  },
  tabIcon: {
    fontSize: 18,
    marginBottom: spacing.verticalSmall,
  },
  tabText: {
    fontSize: typography.fontSizeSmall,
    color: colors.gray,
    textAlign: 'center',
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.white,
    fontWeight: 'bold',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: spacing.verticalLarge,
  },
  loadingText: {
    marginTop: spacing.verticalMedium,
    fontSize: typography.fontSizeMedium,
    color: colors.gray,
  },
  summaryContainer: {
    padding: spacing.horizontalMedium,
    marginTop: spacing.verticalMedium,
  },
  summaryCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.verticalMedium,
    gap: spacing.horizontalSmall,
    width: '100%',
  },
  summaryCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    minWidth: 0,
  },
  summaryCardGradient: {
    padding: spacing.verticalLarge,
    alignItems: 'center',
    minHeight: 120,
    justifyContent: 'center',
  },
  summaryTitle: {
    fontSize: typography.fontSizeSmall,
    color: colors.white,
    fontWeight: '600',
    marginBottom: spacing.verticalSmall,
    textAlign: 'center',
    lineHeight: 16,
    flexWrap: 'wrap',
  },
  summaryValue: {
    fontSize: typography.fontSizeLarge * 1.4,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: spacing.verticalSmall,
  },
  summarySubtitle: {
    fontSize: typography.fontSizeSmall,
    color: colors.white + 'E6',
    fontWeight: '500',
  },
  chartContainer: {
    padding: spacing.horizontalMedium,
    marginTop: spacing.verticalLarge,
    backgroundColor: colors.white,
    borderRadius: 24,
    marginHorizontal: 0,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    width: width,
    alignSelf: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  chartHeader: {
    marginBottom: spacing.verticalLarge,
    alignItems: 'center',
  },
  chartSubtitle: {
    fontSize: typography.fontSizeSmall,
    color: colors.gray,
    marginTop: spacing.verticalSmall,
    fontWeight: '400',
    textAlign: 'center',
    opacity: 0.7,
  },
  chartLabel: {
    color: colors.gray,
    fontSize: typography.fontSizeSmall,
    fontWeight: '500',
  },
  pieCenterContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderRadius: 50,
    padding: spacing.verticalMedium,
    elevation: 1,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  pieCenterLabel: {
    fontSize: typography.fontSizeSmall,
    color: colors.gray,
    fontWeight: '600',
    opacity: 0.8,
  },
  pieCenterValue: {
    fontSize: typography.fontSizeMedium,
    color: colors.primary,
    fontWeight: '700',
    marginTop: spacing.verticalSmall,
  },
  detailCard: {
    width: '100%',
    backgroundColor: colors.lightGray,
    borderRadius: 12,
    padding: spacing.verticalLarge,
    marginBottom: spacing.verticalMedium,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    marginHorizontal: 0,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.verticalMedium,
  },
  detailTitle: {
    fontSize: typography.fontSizeMedium,
    fontWeight: '600',
    color: colors.black,
  },
  detailQuantity: {
    fontSize: typography.fontSizeMedium,
    fontWeight: 'bold',
    color: colors.primary,
  },
  detailInfo: {
    gap: spacing.verticalSmall,
  },
  detailText: {
    fontSize: typography.fontSizeSmall,
    color: colors.gray,
    fontWeight: '400',
  },
  detailedCard: {
    width: '100%',
    backgroundColor: colors.lightGray,
    borderRadius: 12,
    padding: spacing.verticalLarge,
    marginBottom: spacing.verticalMedium,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    marginHorizontal: 0,
  },
  detailedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.verticalMedium,
  },
  detailedTitle: {
    fontSize: typography.fontSizeMedium,
    fontWeight: '600',
    color: colors.black,
  },
  detailedQuantity: {
    fontSize: typography.fontSizeMedium,
    fontWeight: 'bold',
    color: colors.primary,
  },
  detailedInfo: {
    gap: spacing.verticalSmall,
  },
  detailedText: {
    fontSize: typography.fontSizeSmall,
    color: colors.gray,
    fontWeight: '400',
  },
  noDataContainer: {
    alignItems: 'center',
    padding: spacing.verticalLarge * 3,
    backgroundColor: colors.white,
    borderRadius: 20,
    margin: spacing.horizontalMedium,
    elevation: 4,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  noDataIcon: {
    fontSize: 72,
    marginBottom: spacing.verticalLarge,
  },
  noDataText: {
    fontSize: typography.fontSizeLarge,
    color: colors.gray,
    fontWeight: '600',
    marginBottom: spacing.verticalMedium,
    textAlign: 'center',
  },
  noDataSubtext: {
    fontSize: typography.fontSizeSmall,
    color: colors.gray,
    textAlign: 'center',
    fontWeight: '400',
  },
  scrollContent: {
    flexGrow: 1,
  },
     scrollView: {
     flex: 1,
   },
     colorLegend: {
    marginTop: spacing.verticalLarge,
    paddingHorizontal: spacing.horizontalMedium,
    alignItems: 'flex-start',
    backgroundColor: colors.lightGray,
    borderRadius: 16,
    padding: spacing.verticalMedium,
    marginHorizontal: spacing.horizontalSmall,
  },
     legendTitle: {
    fontSize: typography.fontSizeSmall,
    fontWeight: '600',
    color: colors.black,
    marginBottom: spacing.verticalMedium,
    textAlign: 'center',
  },
     legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.verticalSmall,
    paddingHorizontal: spacing.horizontalSmall,
  },
     legendColor: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: spacing.horizontalMedium,
    elevation: 1,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
     legendText: {
    fontSize: typography.fontSizeSmall,
    color: colors.black,
    fontWeight: '500',
  },
}); 