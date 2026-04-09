import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { spacing } from "../../styles/theme/spacing";
import RouterCard from "../../components/cards/RouterCard";
import {
  WarningGradient,
  Members,
  ToggleSwitch,
  ToggleSwitchClose,
  QRCode,
} from "../../Icons";
import { BarChart } from "react-native-gifted-charts";
import MediumTitle from "../../components/titles/MediumTitle";
import { colors } from "../../styles/theme/colors";
import SmallText from "../../components/texts/SmallText";
import { typography } from "../../styles/theme/typography";
import XSmallText from "../../components/texts/XSmallText";
import MainPage from "../../components/MainPage";
import PageHeader from "../../components/PageHeader";
import { useNavigation } from "@react-navigation/native";
import CustomSelectBox from "../../components/inputs/CustomSelectBox";
import useFetchMachineByFactoryId from "../../hooks/useFetchMachineByFactoryId";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import useStartShift from "../../hooks/useStartShift";
import useEndShift from "../../hooks/useEndShift";
import { useActiveShift } from "../../context/ActiveShiftContext";
import { AnalysisService } from "../../services/AnalysisService";

export default function UserMainScreen() {
  const [startShift, setStartShift] = useState(false);
  const navigation = useNavigation();
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [factoryId, setFactoryId] = useState(null);
  const { activeShift, setActiveShift, checkActiveShift } = useActiveShift();
  const [name, setName] = useState("");
  const [productionData, setProductionData] = useState([]);
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    const getName = async () => {
      const name = await AsyncStorage.getItem("name");
      setName(name);
    };
    getName();
    fetchProductionData();
  }, []);

  const {
    startShift: startShiftAction,
    loading: startLoading,
    error: startError,
  } = useStartShift({
    setActiveShift,
  });

  const {
    endShift,
    loading: endLoading,
    error: endError,
  } = useEndShift({
    activeShift,
    checkActiveShift,
  });

  const fetchProductionData = async () => {
    setLoading(true);
    try {
      const result = await AnalysisService.getComprehensiveAnalysis();
      if (result.data && result.data.byProductionDataId) {
        // İlk 5 üretim verisini al ve grafik için formatla
        const chartData = result.data.byProductionDataId.slice(0, 5).map((item, index) => ({
          value: item.totalQuantity,
          label: item.productionDataText.substring(0, 4), // Kısa isim
          frontColor: ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#607D8B'][index % 5],
        }));
        setProductionData(chartData);
      } else {
        // Fallback data
        setProductionData([
          { value: 400, label: "Kalite A", frontColor: "#4CAF50" },
          { value: 350, label: "Kalite B", frontColor: "#2196F3" },
          { value: 300, label: "Kalite C", frontColor: "#FF9800" },
          { value: 200, label: "Kalite D", frontColor: "#9C27B0" },
          { value: 150, label: "Kalite E", frontColor: "#607D8B" },
        ]);
      }
    } catch (error) {
      console.error('Üretim verisi alınırken hata:', error);
      // Fallback data
      setProductionData([
        { value: 400, label: "Kalite A", frontColor: "#4CAF50" },
        { value: 350, label: "Kalite B", frontColor: "#2196F3" },
        { value: 300, label: "Kalite C", frontColor: "#FF9800" },
        { value: 200, label: "Kalite D", frontColor: "#9C27B0" },
        { value: 150, label: "Kalite E", frontColor: "#607D8B" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const getFactoryId = async () => {
      const id = await AsyncStorage.getItem("factoryId");
      setFactoryId(id);
    };
    getFactoryId();
  }, []);

  const {
    machines,
    loading: machinesLoading,
    error: machinesError,
  } = useFetchMachineByFactoryId(1);

  const handleMachineSelect = (value) => {
    setSelectedMachine(value);
    setStartShift(false);
  };

  const handleShiftToggle = async () => {
    if (!startShift) {
      // Starting shift
      await startShiftAction(selectedMachine);
    } else {
      // Ending shift
      await endShift();
    }
    setStartShift(!startShift);
  };

  return (
    <MainPage header={<PageHeader title="Ana Sayfa" showLogout={true} />}>
      <MediumTitle
        title={`Hoşgeldiniz, ${name}`}
        color={colors.black}
        marginTop={spacing.verticalXLarge}
        lineHeight={spacing.verticalXLarge}
      />
      <View style={{ marginHorizontal: spacing.horizontal24, width: spacing.horizontal378, zIndex: 1000, marginTop:0}}>
        <CustomSelectBox
          data={machines.map((machine) => ({
            label: machine.name,
            value: machine.id,
          }))}
          value={selectedMachine}
          onChange={handleMachineSelect}
          placeholder="Bir makine seçin"
          disabled={machinesLoading}
        />
        <View style={{flexDirection:"row", alignItems:"center", justifyContent:"space-between"}}>
          <SmallText text={"Mesaiyi başlat"} color={colors.lightBlack} />
          <TouchableOpacity 
            onPress={handleShiftToggle}
            disabled={!selectedMachine || startLoading || endLoading}
            style={{ opacity: selectedMachine ? 1 : 0.5 }}
          >
            {startShift ? <ToggleSwitch/> : <ToggleSwitchClose/>}
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.graphicContainer}>
        <SmallText
          fontWeight={typography.fontWeight.xbold}
          lineHeight={spacing.vertical24}
          marginTop={spacing.vertical24}
          marginLeft={spacing.horizontal154}
          marginRight={spacing.horizontal154}
          text={"Üretim Kalitesi"}
        />
        <XSmallText
          text={"Üretim kalitelerine göre dağılım"}
          fontWeight={typography.fontWeight.regular}
          lineHeight={spacing.verticalMedium}
          marginTop={spacing.verticalSmall}
          color={colors.gray}
          textAlign={"center"}
        />
        <View
          style={{
            marginHorizontal: spacing.horizontal72,
            marginVertical: spacing.verticalXLarge,
            height: spacing.vertical120,
            width: spacing.horizontal234,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <BarChart
            data={productionData}
            barBorderRadius={5}
            hideYAxisText
            hideRules
            barWidth={spacing.horizontalLarge}
            spacing={spacing.horizontalSmall}
            xAxisLabelTextStyle={{ color: colors.gray, fontSize: 10 }}
            xAxisThickness={0}
            yAxisThickness={0}
            height={spacing.vertical120}
            width={spacing.horizontal234}
            disableScroll
            disablePress
            noOfSections={4}
            maxValue={Math.max(...productionData.map(item => item.value), 100)}
          />
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <View style={styles.row}>
          <RouterCard
            isLeft={true}
            isUserCard={true}
            title="Ödül/Ceza Logları"
            icon={<WarningGradient />}
            onPress={() => {
              navigation.navigate("PenaltyRewarMainScreen");
            }}
          />
          <RouterCard
            title="QR Kod"
            icon={<QRCode />}
            onPress={() => navigation.navigate("QrMainScreen")}
            isUserCard={true}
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
    height: spacing.vertical260,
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
    height: spacing.vertical135,
  },
  row: { flex: 1, flexDirection: "row" },
});
