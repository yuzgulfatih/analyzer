import { TextInput, StyleSheet } from "react-native";
import { useState, useMemo } from "react";

export default function CustomTextInput({
  keyboardType,
  placeholder,
  placeholderTextColor,
  value,
  onChangeText,
  margins,
  paddings,
  borderWidth,
  autoCapitalize,
  secureTextEntry,
  color,
}) {
  const [isFocused, setIsFocused] = useState(false); // Odaklanma durumu için state
  const styles = useMemo(
    () => createStyles(margins, paddings, borderWidth, color),
    [margins, paddings, borderWidth, color]
  );

  return (
    <TextInput
      style={styles.input}
      placeholder={!isFocused ? placeholder : ""} // Odaklandığında placeholder'ı kaldır
      autoCapitalize={autoCapitalize}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      secureTextEntry={secureTextEntry}
      placeholderTextColor={placeholderTextColor}
      onFocus={() => setIsFocused(true)} // Odaklandığında isFocused'i true yap
      onBlur={() => setIsFocused(false)} // Odak kaybolduğunda isFocused'i false yap
    />
  );
}

const createStyles = (margins, paddings, borderWidth, color) =>
  StyleSheet.create({
    input: {
      color: color || "black",
      borderWidth: borderWidth,
      borderColor: "gray",
      padding: 10,
      marginVertical: margins?.vertical || 0,
      marginHorizontal: margins?.horizontal || 0,
      paddingHorizontal: paddings?.horizontal || 0,
      paddingVertical: paddings?.vertical || 0,
      borderRadius: 5,
    },
  });
