import React from "react";
import { TouchableOpacity, Text, StyleSheet, View } from "react-native";

export default function AddQuestionButton({
  onPress,
  flex,
  margins,
  color,
  paddings,
}) {
  const styles = createStyles(flex, margins, paddings, color);
  return (
    <TouchableOpacity onPress={onPress} style={styles.buttonContainer}>
      <Text style={styles.addQuestionButton}>Soru Ekle</Text>
    </TouchableOpacity>
  );
}

const createStyles = (flex, margins, paddings, color) =>
  StyleSheet.create({
    buttonContainer: {
      padding: 10,
      backgroundColor: color,
      borderRadius: 5,
      marginRight: margins?.right,
      marginLeft: margins?.left,
      marginVertical: margins?.vertical,
      marginHorizontal: margins?.horizontal,
      paddingVertical: paddings?.vertical,
      paddingHorizontal: paddings?.horizontal,
      borderWidth: 1,
      flex: flex,
    },
    addQuestionButton: {
      color: "black",
      fontWeight: "bold",
      textAlign: "center",
    },
  });
