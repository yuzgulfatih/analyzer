import React from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet } from "react-native";
import { colors } from "../../styles/theme/colors";
import { spacing } from "../../styles/theme/spacing";
import SmallText from "../texts/SmallText";
import NoneBorderRightTopButton from "../buttons/NoneBorderRightTopButton";

export default function ConfirmationDialog({
  visible,
  onClose,
  onPress,
  text,
}) {
  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View
        style={{
          width: spacing.horizontal325,
          height: spacing.vertical180,
          backgroundColor: colors.white,
          marginBottom: spacing.vertical144,
          marginHorizontal: spacing.horizontal54,
          marginTop: spacing.vertical606,
          borderRadius: 8,
          shadowColor: "#959DA5", // Gölgenin rengi
          shadowOffset: { width: 0, height: 8 }, // Gölge ofseti
          shadowOpacity: 0.2, // Gölgenin opaklık oranı
          shadowRadius: 24, // Gölgenin bulanıklık yarıçapı
          elevation: 5, // Android için elevation (gölge efekti)
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <SmallText
          text={text}
          marginTop={spacing.verticalXLarge}
          marginBottom={spacing.verticalXLarge}
          height={spacing.vertical2XLarge}
          width={spacing.vertical260}
        />
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: spacing.horizontalXLarge,
            marginBottom: spacing.verticalXLarge,
          }}
        >
          <NoneBorderRightTopButton
            text={"İptal"}
            width={spacing.horizontal120}
            height={spacing.vertical2XLarge}
            marginRight={spacing.horizontal21}
            backgroundColor={colors.darkWhite}
            textColor={colors.black}
            onPress={onClose}
          />
          <NoneBorderRightTopButton
            text={"Evet"}
            width={spacing.horizontal120}
            height={spacing.vertical2XLarge}
            textColor={colors.white}
            onPress={onPress}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({});
