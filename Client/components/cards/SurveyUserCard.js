import { View, Image, TouchableOpacity } from "react-native";
import { DropBox, ShowDetail, TreePoint } from "../../Icons";
import { spacing } from "../../styles/theme/spacing";
import { colors } from "../../styles/theme/colors";
import { typography } from "../../styles/theme/typography";
import SmallText from "../../components/texts/SmallText";
import XSmallText from "../texts/XSmallText";
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import useDeleteUserAnswer from "../../hooks/useDeleteUserAnswer";
import useDeleteUserAllAnswer from "../../hooks/useDeleteUserAllAnswer";
import ConfirmationModal from "../modals/ConfirmationModal";

export default function SurveyUserCard({ user, survey, isInDetail, isInQuestionDetail, question, normal }) {
  const navigation = useNavigation();
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const {deleteUserAnswer} = useDeleteUserAnswer();
  const {deleteUserAllAnswer} = useDeleteUserAllAnswer();

  const handleDeleteAnswer = () => {
    if (question?.id && user?.id) {
      deleteUserAnswer(question.id, user.id);
    }
  };

  const handleDeleteAllAnswer = () => {
    if (survey?.id && user?.id) {
      deleteUserAllAnswer(survey.id, user.id);
    }
  };

  const handlePress = () => {
    if (normal && survey) {
      navigation.navigate("SurveyUserDetailScreen", { user, survey });
    }
    if (isInDetail) {
      setIsDeleteModalVisible(true);
    }
    if(isInQuestionDetail){
      setIsDeleteModalVisible(true);
    }
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalVisible(false);
  };

  const handleConfirmDelete = () => {
    if (isInDetail) {
      handleDeleteAllAnswer();
    } else if (isInQuestionDetail) {
      handleDeleteAnswer();
    }
    setIsDeleteModalVisible(false);
  };

  return (
    <>
      <View
        style={{
          position: "relative",
          width: spacing.horizontal382,
          height: spacing.vertical3XLarge,
          backgroundColor: colors.white,
        }}
      >
        <TouchableOpacity
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            height: spacing.vertical3XLarge,
          }}
          onPress={handlePress}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginLeft: spacing.horizontal21,
            }}
          >
            <Image
              source={
                user?.image
                  ? { uri: user.image }
                  : require("../../assets/defaults/avatar.png")
              }
              style={{
                width: spacing.horizontal44,
                height: spacing.veritical44,
                borderRadius: 25,
                marginRight: spacing.horizontal21,
              }}
            />

            <SmallText
              text={`${user?.name || ''} ${user?.surname || ''}`}
              fontWeight={typography.fontWeight.medium}
              numberOfLines={1}
              ellipsizeMode="tail"
              lineHeight={spacing.vertical21}
              width={spacing.horizontal94}
            />
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginRight: spacing.horizontal21,
            }}
          >
            <XSmallText
              text={user?.oran || '0'}
              color={colors.tertiary}
              fontWeight={typography.fontWeight.bold}
            />
            <TouchableOpacity
              style={{ marginLeft: spacing.horizontal72, padding: 10 }}
              onPress={handlePress}
            >
              {isInDetail || isInQuestionDetail ? <DropBox /> : <ShowDetail />}
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </View>
      {isDeleteModalVisible && (
        <ConfirmationModal
          text={isInDetail 
            ? "Kullanıcının tüm cevaplarını silmek istediğinizden emin misiniz?" 
            : "Kullanıcının bu cevabını silmek istediğinizden emin misiniz?"}
          onClose={handleCloseDeleteModal}
          onPress={handleConfirmDelete}
        />
      )}
    </>
  );
}
