import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

const SendFormButton = ({
  onPress,
  color,
  backgroundColor,
  paddings,
  margins,
  text,
  children,
}) => {
  const styles = createStyles(color, backgroundColor, paddings, margins);
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>{text}</Text>
      {children}
    </TouchableOpacity>
  );
};

const createStyles = (color, backgroundColor, paddings, margins) =>
  StyleSheet.create({
    button: {
      backgroundColor: backgroundColor,
      paddingHorizontal: paddings?.horizontal,
      paddingVertical: paddings?.vertical,
      marginVertical: margins?.vertical,
      marginHorizontal: margins?.horizontal,
      borderRadius: 5,
      alignItems: "center",
    },
    buttonText: {
      color: color,
      fontSize: 16,
    },
  });

export default SendFormButton;
