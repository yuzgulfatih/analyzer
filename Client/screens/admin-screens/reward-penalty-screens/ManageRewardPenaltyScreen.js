import MainPage from "../../../components/MainPage";
import { useRoute, useNavigation } from "@react-navigation/native";
import PageHeader from "../../../components/PageHeader";
import { spacing } from "../../../styles/theme/spacing";
import { View } from "react-native";
import CustomTextInputNew from "../../../components/inputs/CustomTextInputNew";
import { colors } from "../../../styles/theme/colors";
import NoneBorderRightTopButton from "../../../components/buttons/NoneBorderRightTopButton";
import useUpdateScoreType from "../../../hooks/useUpdateScoreType";
import { useState } from "react";
import ConfirmationDialog from "../../../components/modals/ConfirmationModal";

export default function ManageRewardPenaltyScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { item } = route.params;
  const [name, setName] = useState(item.name);
  const [point, setPoint] = useState(String(item.scores));
  const { updateScoreType } = useUpdateScoreType();
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleUpdate = async () => {
    setIsModalVisible(false);
    const success = await updateScoreType(item, name, point);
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
    <MainPage header={<PageHeader title={"Ödül/Ceza"} />}>
      <View
        style={{
          width: spacing.horizontal349,
          height: spacing.vertical413,
          marginTop: spacing.vertical52,
          alignItems: "center",
        }}
      >
        <CustomTextInputNew
          isEditable={true}
          labelText={"Özellik adı"}
          placeholderText={item.name}
          value={name}
          onChangeText={(text) => setName(text)}
          marginTop={spacing.horizontal36}
          height={spacing.vertical72}
        />
        <CustomTextInputNew
          isEditable={true}
          labelText={"Puan"}
          placeholderText={String(item.scores)}
          value={point}
          onChangeText={(text) => setPoint(text)}
          marginTop={spacing.horizontal12}
          height={spacing.vertical72}
        />
        <NoneBorderRightTopButton
          backgroundColor={colors.yellow}
          text={"Güncelle"}
          width="100%"
          marginTop={spacing.vertical402}
          textColor={colors.white}
          onPress={handleOpenModal}
        />
      </View>
      <ConfirmationDialog
        text={"Özelliği güncellemek istediğinize emin misiniz?"}
        visible={isModalVisible}
        onClose={handleCloseModal}
        onPress={handleUpdate}
      />
    </MainPage>
  );
}
