import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
} from "react-native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import { spacing } from "../../../styles/theme/spacing";
import MediumTitle from "../../../components/titles/MediumTitle";
import SmallText from "../../../components/texts/SmallText";
import { useRoute } from "@react-navigation/native";
import { colors } from "../../../styles/theme/colors";
import { typography } from "../../../styles/theme/typography";
import { AddUser } from "../../../Icons";
import GradientText from "../../../components/texts/GradientText";
import useFetchScoreTypeByFactoryId from "../../../hooks/useFetchScoreTypeByFactoryId";
import { Exit } from "../../../Icons";
import SelectScoreTypeCard from "../../../components/cards/SelectScoreTypeCard";
import NoneBorderRightTopButton from "../../../components/buttons/NoneBorderRightTopButton";
import { useState } from "react";
import useScoreAssign from "../../../hooks/useScoreAssign";
import ConfirmationDialog from "../../../components/modals/ConfirmationModal";
import AssignScoreDetailCard from "../../../components/cards/AssignScoreDetailCard";
import { useNavigation } from "@react-navigation/native";
export default function AssignScoreScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { item } = route.params;
  const { scoreTypes } = useFetchScoreTypeByFactoryId();
  const [selectedType, setSelectedType] = useState(null);
  const [detail, setDetail] = useState("");
  const { assignScores, loading, error, successMessage } = useScoreAssign();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDetailCardVisibile, setIsDetailCardVisible] = useState(false);

  const handleAddScoreType = async () => {
    setIsModalVisible(false);
    try {
      await assignScores(item.id, selectedType.id, detail);
      // After successful assignment, navigate back or show success message
      navigation.goBack();
    } catch (err) {
      console.error("Error assigning score:", err);
    }
  };

  const handleOpenModal = () => {
    if (selectedType) {
      setIsDetailCardVisible(true);
    }
  };

  const handleCloseModal = () => {
    setIsDetailCardVisible(false);
    setIsModalVisible(false);
  };

  const handleDetailSubmit = () => {
    if (detail.trim()) {
      setIsDetailCardVisible(false);
      setIsModalVisible(true);
    }
  };

  return (
    <MainPage header={<PageHeader title={"Ödül/Ceza"} />}>
      <View
        style={{
          width: spacing.horizontal382,
          marginTop: spacing.vertical48,
       
        }}
      >
        <MediumTitle title={"Ödül/Ceza"} marginBottom={spacing.vertical26} />
        <View style={styles.tabContent}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate("AddRewardPenaltyScreen")}
          >
            <View style={{ marginRight: spacing.horizontal12 }}>
              <AddUser />
            </View>
            <GradientText
              firstColor={colors.primary}
              secondColor={colors.secondary}
              text={"Yeni özellik ekle"}
              style={{
                fontSize: 14,
                fontWeight: "bold",
              }}
            />
          </TouchableOpacity>
        </View>
        <View
          style={{
            height: spacing.vertical169,
            marginTop: spacing.vertical26,
            backgroundColor: colors.white,
            justifyContent: "center",
          }}
        >
          <View
            style={{
              justifyContent: "space-between",
              flexDirection: "row",
              marginHorizontal: spacing.horizontal24,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                navigation.navigate("UserDetailScreen", { item });
              }}
            >
              <SmallText
                text={"Kullanıcıyı incele"}
                color={colors.gray}
                fontWeight={typography.fontWeight.medium}
                underline={true}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate("LogStreamScreen", { item });
              }}
            >
              <SmallText
                text={"Log görünntüle"}
                color={colors.gray}
                fontWeight={typography.fontWeight.medium}
                underline={true}
              />
            </TouchableOpacity>
          </View>
          <View style={{ alignItems: "center" }}>
            <Image
              source={
                item.image
                  ? { uri: item.image } // Base64 resmi kullan
                  : require("../../../assets/defaults/avatar.png") // Varsayılan avatar
              }
              style={{
                width: spacing.horizontal50,
                height: spacing.vertical50,
                borderRadius: 25,
                marginTop: spacing.vertical10,
              }}
            />
            <SmallText
              text={item.name + " " + item.surname}
              color={colors.black}
              marginTop={spacing.verticalSmall}
            />
            <GradientText
              text={`Puan: ${item.overallScore}`}
              firstColor={colors.primary}
              secondColor={colors.secondary}
            />
          </View>
        </View>
        <View>
          {selectedType && (
            <View style={{}}>
              <SelectScoreTypeCard
                item={selectedType}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
              />
            </View>
          )}
          <FlatList
            data={scoreTypes}
            style={{
              marginTop: spacing.vertical12,
              height: spacing.vertical264,
            }}
            contentContainerStyle={{
              paddingBottom: 50,
            }}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <SelectScoreTypeCard
                onPress={() => setSelectedType(item)}
                item={item}
                setSelectedType={setSelectedType}
              />
            )}
            ItemSeparatorComponent={() => (
              <View style={{ height: spacing.vertical12 }} />
            )}
            showsVerticalScrollIndicator={false}
          />
        </View>

        <NoneBorderRightTopButton
          text={"Güncelle"}
          backgroundColor={colors.yellow}
          textColor={colors.white}
          marginTop={spacing.vertical48}
          onPress={handleOpenModal}
          disabled={!selectedType}
        />
        <AssignScoreDetailCard
          visible={isDetailCardVisibile}
          onClose={handleCloseModal}
          setDetail={setDetail}
          title={selectedType?.name}
          onSubmit={handleDetailSubmit}
          detail={detail}
        />
        <ConfirmationDialog
          text={"Ödül/Ceza eklemek istediğinize emin misiniz?"}
          visible={isModalVisible}
          onClose={handleCloseModal}
          onPress={handleAddScoreType}
        />
      </View>
    </MainPage>
  );
}
const styles = StyleSheet.create({
  tabContent: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
  },
});
