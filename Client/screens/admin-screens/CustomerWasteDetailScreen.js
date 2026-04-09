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
import { LinearGradient } from 'expo-linear-gradient';
import { BarChart, PieChart } from 'react-native-gifted-charts';
import { AnalysisService } from '../../services/AnalysisService';
import MainPage from '../../components/MainPage';
import PageHeader from '../../components/PageHeader';
import MediumTitle from '../../components/titles/MediumTitle';
import SmallText from '../../components/texts/SmallText';
import { colors } from '../../styles/theme/colors';
import { spacing } from '../../styles/theme/spacing';
import { typography } from '../../styles/theme/typography';

const { width, height } = Dimensions.get('window');

export default function CustomerWasteDetailScreen({ route, navigation }) {
  const { customerId, customerName } = route.params;
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({});

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await AnalysisService.getCustomerProductBreakdown(customerId);
      setData(result.data || {});
    } catch (error) {
      console.error('Müşteri fire detayı alınırken hata:', error);
      Alert.alert('Hata', 'Veriler alınırken bir hata oluştu');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    fetchData(true);
  };

  useEffect(() => {
    fetchData();
  }, [customerId]);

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

  const renderContent = () => {
    if (!data.productBreakdown || data.productBreakdown.length === 0) {
      return (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataIcon}>🗑️</Text>
          <Text style={styles.noDataText}>Veri bulunamadı</Text>
          <Text style={styles.noDataSubtext}>Bu müşteriye ait fire verisi bulunmuyor</Text>
        </View>
      );
    }

    const totalWaste = data.customerSummary?.totalWasteAmount || 0;
    const uniqueProducts = data.productBreakdown?.length || 0;

    return (
      <View>
        {/* Müşteri Özeti */}
                 <View style={styles.summaryContainer}>
           <View style={styles.modernTitleContainer}>
             <Text style={styles.modernTitle}>{customerName}</Text>
             <Text style={styles.modernSubtitle}>Fire Özeti</Text>
           </View>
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

        {/* Ürün Bazlı Fire Analizi */}
        {data.productBreakdown && data.productBreakdown.length > 0 && (
          <View style={styles.chartContainer}>
            <View style={styles.chartHeader}>
              <MediumTitle title="Ürün Bazlı Fire Analizi" color={colors.black} />
              <Text style={styles.chartSubtitle}>Ürünlere göre fire dağılımı</Text>
            </View>
            <BarChart
              data={data.productBreakdown.map((item, index) => ({
                value: item.totalWasteAmount,
                label: item.productCodeText || `Ürün ${item.productCodeId}`,
                frontColor: '#FF9800',
                gradientColor: '#FF9800',
              }))}
              width={width - 40}
              height={220}
              barWidth={30}
              spacing={20}
              hideRules
              xAxisLabelTextStyle={styles.chartLabel}
              yAxisTextStyle={styles.chartLabel}
              barBorderRadius={4}
            />
            <View style={styles.colorLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: '#FF9800' }]} />
                <Text style={styles.legendText}>Fire Miktarı</Text>
              </View>
            </View>
          </View>
        )}

        {/* Pasta Grafik */}
        {data.productBreakdown && data.productBreakdown.length > 0 && (
          <View style={styles.chartContainer}>
            <View style={styles.chartHeader}>
              <MediumTitle title="Fire Dağılımı" color={colors.black} />
              <Text style={styles.chartSubtitle}>Ürünlere göre fire oranları</Text>
            </View>
            <PieChart
              data={data.productBreakdown.map((item, index) => ({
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
              {data.productBreakdown.map((item, index) => (
                <View key={index} style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: ['#9C27B0', '#E91E63', '#FF5722', '#795548', '#607D8B'][index % 5] }]} />
                  <Text style={styles.legendText}>{item.productCodeText || `Ürün ${item.productCodeId}`}: {Math.round(item.totalWasteAmount)} Adet</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Detaylı Ürün Listesi */}
        {data.productBreakdown && data.productBreakdown.length > 0 && (
          <View style={styles.chartContainer}>
            <View style={styles.chartHeader}>
              <MediumTitle title="Detaylı Ürün Fire Bilgileri" color={colors.black} />
              <Text style={styles.chartSubtitle}>Her ürünün fire detayları</Text>
            </View>
            {data.productBreakdown.map((item, index) => (
              <View key={index} style={styles.detailCard}>
                <View style={styles.detailHeader}>
                  <Text style={styles.detailTitle}>{item.productCodeText || `Ürün ${item.productCodeId}`}</Text>
                  <Text style={styles.detailQuantity}>{Math.round(item.totalWasteAmount)} Adet</Text>
                </View>
                <View style={styles.detailInfo}>
                  <Text style={styles.detailText}>Kayıt Sayısı: {item.recordCount}</Text>
                  <Text style={styles.detailText}>İlk Fire: {new Date(item.firstWaste).toLocaleDateString('tr-TR')}</Text>
                  <Text style={styles.detailText}>Son Fire: {new Date(item.lastWaste).toLocaleDateString('tr-TR')}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <MainPage header={<PageHeader title="Müşteri Fire Detayı" />}>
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
  modernTitleContainer: {
    alignItems: 'center',
    marginBottom: spacing.verticalMedium,
  },
  modernTitle: {
    fontSize: typography.fontSizeLarge * 1.8,
    fontWeight: '700',
    color: colors.black,
    textAlign: 'center',
    marginBottom: spacing.verticalSmall,
  },
  modernSubtitle: {
    fontSize: typography.fontSizeMedium,
    fontWeight: '500',
    color: colors.gray,
    textAlign: 'center',
    opacity: 0.8,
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