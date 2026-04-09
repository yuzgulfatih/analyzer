import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

export default function QuestionTypeButton({
  children,
  onPress,
  questionType,
  selectedType,
  marginRight,
  marginLeft,
}) {
  const styles = createStyle(marginLeft, marginRight);
  return (
    <TouchableOpacity
      style={[
        styles.questionTypeButton,
        questionType === selectedType && styles.selectedButton, // selectedType ile karşılaştırma yapılıyor
      ]}
      onPress={onPress}
    >
      <Text style={styles.buttonText}>{children}</Text>
    </TouchableOpacity>
  );
}
const createStyle = (marginLeft, marginRight) =>
  StyleSheet.create({
    questionTypeButton: {
      flex: 1,
      padding: 6,
      backgroundColor: "#4048509D", // Seçili olmayan buton rengi
      borderRadius: 5,
      marginRight: marginRight,
      marginLeft: marginLeft,
    },
    selectedButton: {
      backgroundColor: "#3B3B3B", // Seçili buton rengi
    },
    buttonText: {
      color: "#FFFFFF",
      fontWeight: "600",
    },
  });
