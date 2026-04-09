import { TouchableOpacity, View } from "react-native";
import { Document, DropBox, Edit } from "../../Icons";
import { spacing } from "../../styles/theme/spacing";
import { colors } from "../../styles/theme/colors";
import { typography } from "../../styles/theme/typography";
import SmallText from "../../components/texts/SmallText";
import { useNavigation } from "@react-navigation/native";
import useDeleteSurvey from "../../hooks/useDeleteSurvey";
import { useState } from "react";
import ConfirmationModal from "../modals/ConfirmationModal";

export default function SurveyCard({ item, onRefresh }) {
  const navigation = useNavigation();
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const {deleteSurvey} = useDeleteSurvey();

  const handleDeleteSurvey = () => {
    setIsDeleteModalVisible(true);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalVisible(false);
  };

  const handleConfirmDelete = () => {
    deleteSurvey(item.id, onRefresh);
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
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: spacing.horizontalXLarge,
        }}
      >
        <View>
          <SmallText
            text={item.title}
            color={colors.black}
            numberOfLines={1} 
            ellipsizeMode="tail" 
            width={spacing.horizontal183}
            fontWeight={typography.fontWeight.medium}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            gap: 9, 
          }}
        >
          <TouchableOpacity onPress={handleDeleteSurvey}>
            <DropBox />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate("SurveyDetailScreen", { item })}
          >
            <Document />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate("UpdateSurveyScreen", { item })}>
            <Edit />
          </TouchableOpacity>
        </View>
      </View>
      {isDeleteModalVisible && (
        <ConfirmationModal
          text={"Bu formu silmek istediğinizden emin misiniz?"}
          onClose={handleCloseDeleteModal}
          onPress={handleConfirmDelete}
        />
      )}
    </>
  );
}
