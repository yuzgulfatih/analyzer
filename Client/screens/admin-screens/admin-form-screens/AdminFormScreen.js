import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  FlatList,
} from "react-native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import MediumTitle from "../../../components/titles/MediumTitle";
import { spacing } from "../../../styles/theme/spacing";
import GradientText from "../../../components/texts/GradientText";
import { useNavigation } from "@react-navigation/native";
import { AddUser, Order } from "../../../Icons";
import { colors } from "../../../styles/theme/colors";
import useFetchAllSurveys from "../../../hooks/useFetchAllSurveys";
import SurveyCard from "../../../components/cards/SurveyCard";
import SurveyOrderCard from "../../../components/cards/SurveyOrderCard";
import useFetchSurveyByAlpabetical from "../../../hooks/useFetchSurveyByAlpabetical";
import useFetchSurveyByCreatedAt from "../../../hooks/useFetchSurveyByCreatedAt";
import { useState, useEffect } from "react";

export default function AdminFormScreen() {
  const [isOrderVisible, setOrderVisible] = useState(false);
  const [orderType, setOrderType] = useState("");
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const navigation = useNavigation();

  const { surveys: surveysByAlphabetical, loading: loadingByAlphabetical, error: errorByAlphabetical } = useFetchSurveyByAlpabetical(orderType, refreshTrigger);
  const { surveys: surveysByCreatedAt, loading: loadingByCreatedAt, error: errorByCreatedAt } = useFetchSurveyByCreatedAt(orderType, refreshTrigger);
  const { surveys: surveysNormal, loading: loadingNormal, error: errorNormal } = useFetchAllSurveys(refreshTrigger);

  useEffect(() => {
    if (orderType === "alphabetical") {
      setLoading(loadingByAlphabetical);
      setError(errorByAlphabetical);
      setSurveys(surveysByAlphabetical || []);
    } else if (orderType === "createdAt") {
      setLoading(loadingByCreatedAt);
      setError(errorByCreatedAt);
      setSurveys(surveysByCreatedAt || []);
    } else {
      setLoading(loadingNormal);
      setError(errorNormal);
      setSurveys(surveysNormal || []);
    }
  }, [orderType, surveysByAlphabetical, surveysByCreatedAt, surveysNormal, 
      loadingByAlphabetical, loadingByCreatedAt, loadingNormal,
      errorByAlphabetical, errorByCreatedAt, errorNormal]);

  const handleOrderPress = () => {
    setOrderVisible(true);
  };

  const handleOrderTypeChange = (type) => {
    setOrderType(type);
    setOrderVisible(false);
  };

  const handleRefreshSurveys = () => {
    setRefreshTrigger(prev => prev + 1);
  };


  return (
    <MainPage header={<PageHeader title={"Form"} />}>
      <View
        style={{
          width: spacing.horizontal382,
          flex: 1,
        }}
      >
        <MediumTitle title={"Form"} marginTop={spacing.vertical48} color={colors.lightBlack}/>
        <View style={styles.tabContent}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleOrderPress}
          >
            <View style={{ marginRight: spacing.horizontal12 }}>
              <Order />
            </View>
            <GradientText
              firstColor={colors.primary}
              secondColor={colors.secondary}
              text={"Sırala"}
              style={{ fontSize: 14, fontWeight: "bold" }}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate("FormCreateScreen")}
          >
            <View style={{ marginRight: spacing.horizontal12 }}>
              <AddUser />
            </View>
            <GradientText
              firstColor={colors.primary}
              secondColor={colors.secondary}
              text={"Form Ekle"}
              style={{
                fontSize: 14,
                fontWeight: "bold",
                lineHeight: spacing.vertical21,
              }}
            />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, width: "100%" }}>
          {loading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Text>Yükleniyor...</Text>
            </View>
          ) : error ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: 'red' }}>Hata: {error.message}</Text>
            </View>
          ) : surveys && surveys.length > 0 ? (
            <FlatList
              data={surveys}
              style={{ marginTop: spacing.verticalXLarge }}
              contentContainerStyle={{
                paddingBottom: 250,
              }}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => <SurveyCard item={item} onRefresh={handleRefreshSurveys} />}
              ItemSeparatorComponent={() => (
                <View style={{ height: spacing.vertical12 }} />
              )}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: spacing.verticalXLarge }}>
              <Text style={{ color: colors.lightBlack }}>Henüz form bulunmamaktadır.</Text>
            </View>
          )}
        </View>
      </View>
      {isOrderVisible && (
        <SurveyOrderCard
          orderType={orderType}
          setOrderVisible={setOrderVisible}
          isOrderVisible={isOrderVisible}
          setOrderType={handleOrderTypeChange}
          style={{
            position: 'absolute',
            top: spacing.vertical154,
            left: spacing.horizontal21,
            zIndex: 1000,
          }}
        />
      )}
    </MainPage>
  );
}

const styles = StyleSheet.create({
  tabContent: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.verticalXLarge,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
  },
});
