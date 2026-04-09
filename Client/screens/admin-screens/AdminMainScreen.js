import { View, Text, StyleSheet, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { spacing } from "../../styles/theme/spacing";
import RouterCard from "../../components/cards/RouterCard";
import {
  GoBack,
  Warning,
  Members,
  FormOperations,
  Analysis,
  MachineInfo,
  FactoryInfo,
} from "../../Icons";
import { PieChart } from "react-native-gifted-charts";
import MediumTitle from "../../components/titles/MediumTitle";
import { colors } from "../../styles/theme/colors";
import SmallText from "../../components/texts/SmallText";
import { typography } from "../../styles/theme/typography";
import XSmallText from "../../components/texts/XSmallText";
import MainPage from "../../components/MainPage";
import PageHeader from "../../components/PageHeader";
import { useNavigation } from "@react-navigation/native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AnalysisService } from "../../services/AnalysisService";

export default function AdminMainScreen() {
  const [name, setName] = useState("");
  const [productionData, setProductionData] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    const getName = async () => {
      const name = await AsyncStorage.getItem("name");
      setName(name);
    };
    getName();
    fetchProductionData();
  }, []);

  const fetchProductionData = async () => {
    setLoading(true);
    try {
      const result = await AnalysisService.getComprehensiveAnalysis();
      if (result.data && result.data.byProductionDataId && result.data.byProductionDataId.length > 0) {
        const chartData = result.data.byProductionDataId.slice(0, 5).map((item, index) => ({
          value: item.totalQuantity,
          text: item.productionDataText,
          color: ['#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#607D8B'][index % 5],
        }));
        setProductionData(chartData);
      } else {
        setProductionData([]);
      }
    } catch (error) {
      console.error('Üretim verisi alınırken hata:', error);
      setProductionData([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainPage header={<PageHeader title="Ana Sayfa" showLogout={true} />}>
      <MediumTitle
        title={`Hoşgeldiniz, ${name}`}
        color={colors.black}
        marginTop={spacing.verticalXLarge}
        lineHeight={spacing.verticalXLarge}
      />
      <View style={styles.graphicContainer}>
        <SmallText
          fontWeight={typography.fontWeight.xbold}
          lineHeight={spacing.verticalMedium}
          marginTop={spacing.vertical24}
          marginLeft={spacing.horizontal50}
          marginRight={spacing.horizontal50}
          text={"Üretim Analizi"}
        />
        <XSmallText
          text={"Üretim türlerine göre dağılım"}
          fontWeight={typography.fontWeight.regular}
          lineHeight={spacing.verticalMedium}
          marginTop={spacing.verticalSmall}
          color={colors.gray}
          textAlign={"center"}
        />
        {productionData.length > 0 && (
          <View style={styles.chartContainer}>
            <PieChart
              data={productionData}
              radius={80}
              innerRadius={40}
              centerLabelComponent={() => (
                <View style={styles.pieCenterContainer}>
                  <Text style={styles.pieCenterLabel}>Üretim</Text>
                  <Text style={styles.pieCenterValue}>
                    {productionData.reduce((sum, item) => sum + item.value, 0)}
                  </Text>
                </View>
              )}
            />
          </View>
        )}
      </View>
      <View style={styles.buttonContainer}>
        <View style={styles.row}>
          <RouterCard
            isLeft={true}
            title="Ödül/Ceza Sistemi"
            icon={<Warning />}
            onPress={() => {
              navigation.navigate("RewardPenaltyScreen");
            }}
          />
          <RouterCard
            title="Üyeler"
            icon={<Members />}
            onPress={() => navigation.navigate("MembersScreen")}
          />
        </View>
        <View style={styles.centerRow}>
          <RouterCard
            isLeft={true}
            title="Form İşlemleri"
            icon={<FormOperations />}
            onPress={() => navigation.navigate("AdminFormScreen")}
          />
          <RouterCard title="Analiz" icon={<Analysis />} onPress={() => navigation.navigate("AnalysisScreen")} />
        </View>
        <View style={styles.row}>
          <RouterCard
            isLeft={true}
            title="Makine Bilgisi"
            icon={<MachineInfo />}
            onPress={() => navigation.navigate("MachineListScreen")}
          />

          <RouterCard
            title="Fabrika Bilgisi"
            icon={<FactoryInfo />}
            onPress={() => {}}
          />
        </View>
      </View>
    </MainPage>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  childContainer: {
    width: "100%",
    height: "100%",
    position: "absolute",
    bottom: 0,
  },
  childGradient: {
    borderTopLeftRadius: 40,
    flex: 1,
    marginTop: spacing.vertical120,
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.vertical2XLarge,
    marginLeft: spacing.horizontal2XLarge,
    marginRight: spacing.horizontal164,
    justifyContent: "space-between",
  },

  graphicContainer: {
    marginTop: spacing.verticalMedium,
    marginHorizontal: spacing.horizontal24,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    width: spacing.horizontal382,
    height: spacing.vertical150,
  },

  chartContainer: {
    marginHorizontal: spacing.horizontal20,
    marginVertical: spacing.verticalMedium,
    height: 160,
    width: 280,
    justifyContent: "center",
    alignItems: "center",
  },

  pieCenterContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderRadius: 40,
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

  centerRow: {
    flex: 1,
    flexDirection: "row",
    marginVertical: spacing.verticalMedium,
  },
  buttonContainer: {
    marginHorizontal: spacing.horizontal24,
    marginTop: spacing.horizontalMedium,
    marginBottom: spacing.vertical2XLarge,
    width: spacing.horizontal382,
    height: spacing.vertical422,
  },
  row: { flex: 1, flexDirection: "row" },
});
