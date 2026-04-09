import { Modal, View, TextInput, Text } from "react-native";
import SmallText from "../texts/SmallText";
import { spacing } from "../../styles/theme/spacing";
import { colors } from "../../styles/theme/colors";
import NoneBorderRightTopButton from "../buttons/NoneBorderRightTopButton";
import { useState } from "react";

export default function AssignScoreDetailCard({
  visible,
  onClose,
  detail,
  title,
  setDetail,
  onSubmit,
}) {
  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View
        style={{
          width: spacing.horizontal325,
          height: spacing.vertical300,
          paddingHorizontal: spacing.horizontalXLarge,
          paddingVertical: spacing.verticalXLarge,
          backgroundColor: colors.white,
          marginHorizontal: spacing.horizontal54,
          marginTop: spacing.vertical242,
          borderRadius: 8,
          shadowColor: "#959DA5", // Gölgenin rengi
          shadowOffset: { width: 0, height: 8 }, // Gölge ofseti
          shadowOpacity: 0.2, // Gölgenin opaklık oranı
          shadowRadius: 24, // Gölgenin bulanıklık yarıçapı
          elevation: 5, // Android
        }}
      >
        <SmallText
          text={`${title} özelliğini tanımlamak için açıklama ekleyiniz.`}
          color={colors.black}
        />
        <View
          style={{
            borderWidth: 1,
            borderColor: colors.primary,
            borderRadius: 8,
            marginTop: spacing.vertical20,
            width: spacing.horizontal260,
            height: spacing.vertical110,
          }}
        >
          <TextInput
            style={{
              flex: 1,
              padding: 10,
              color: colors.black,
            }}
            value={detail}
            onChangeText={setDetail}
            multiline={true}
            placeholder="Açıklama"
            placeholderTextColor={colors.black}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            marginTop: spacing.vertical20,
            justifyContent: "space-between",
          }}
        >
          <NoneBorderRightTopButton
            text={"İptal"}
            backgroundColor={colors.lightGray}
            textColor={colors.black}
            width={spacing.horizontal120}
            height={spacing.vertical2XLarge}
            onPress={onClose}
          />
          <NoneBorderRightTopButton
            text={"Evet"}
            backgroundColor={colors.yellow}
            textColor={colors.white}
            width={spacing.horizontal120}
            height={spacing.vertical2XLarge}
            onPress={onSubmit}
            disabled={!detail || detail.trim() === ""}
          />
        </View>
      </View>
    </Modal>
  );
}
