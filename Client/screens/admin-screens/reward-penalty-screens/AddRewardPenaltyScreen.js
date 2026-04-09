import { useState } from "react";
import useAddScoreType from "../../../hooks/useAddScoreType";
import MainPage from "../../../components/MainPage";
import { View } from "react-native";
import CustomTextInputNew from "../../../components/inputs/CustomTextInputNew";
import NoneBorderRightTopButton from "../../../components/buttons/NoneBorderRightTopButton";
import ConfirmationDialog from "../../../components/modals/ConfirmationModal";
import PageHeader from "../../../components/PageHeader";
import { spacing } from "../../../styles/theme/spacing";
import { colors } from "../../../styles/theme/colors";
import { useNavigation } from "@react-navigation/native";

export default function AddRewardPenaltyScreen() {
  const [name, setName] = useState();
  const [scores, setScores] = useState();
  const { addScoreType, successMessage } = useAddScoreType();
  const [isModalVisible, setIsModalVisible] = useState("false");
  const navigation = useNavigation();

  const handleAddScoreType = async () => {
    setIsModalVisible(false);
    const success = await addScoreType(name, scores);
    if (success) {
      setTimeout(() => {
        navigation.navigate("RewardPenaltyScreen", { resetOrder: true });
      }, 1000);
    }
  };

  const handleOpenModal = () => {
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };
  return (
    <MainPage header={<PageHeader title={"Ödül/Ceza Ekle"} />}>
      <View
        style={{
          width: spacing.horizontal349,
          height: spacing.vertical413,
          marginTop: spacing.vertical52,
          alignItems: "center",
        }}
      >
        <CustomTextInputNew
          labelText={"Özellik adı"}
          placeholderText={"Özellik Adı"}
          value={name}
          onChangeText={setName}
          marginTop={spacing.horizontal36}
          height={spacing.vertical72}
        />
        <CustomTextInputNew
          labelText={"Puan"}
          placeholderText={"Puan"}
          value={scores}
          onChangeText={(text) => {
            // Sadece + veya - başta olabilir, ardından sadece rakamlar gelebilir
            if (/^[-+]?\d*$/.test(text)) {
              setScores(text);
            }
            // Geçersiz girişler yok sayılır
          }}
          keyboardType="default"
          autoCapitalize="none"
          autoCorrect={false}
          marginTop={spacing.horizontal12}
          height={spacing.vertical72}
        />



        <NoneBorderRightTopButton
          backgroundColor={colors.yellow}
          text={"Ekle"}
          width="100%"
          textColor={colors.white}
          marginTop={spacing.vertical402}
          onPress={handleOpenModal}
        />
      </View>
      <ConfirmationDialog
        text={"Ödül/Ceza eklemek istediğinize emin misiniz?"}
        visible={isModalVisible}
        onClose={handleCloseModal}
        onPress={handleAddScoreType}
      />
    </MainPage>
  );
}
