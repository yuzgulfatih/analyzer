import { StyleSheet, Text } from "react-native";
import { typography } from "../../styles/theme/typography";

export default function SmallText({
  text,
  icon,
  color,
  width,
  height,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  lineHeight,
  fontWeight,
  numberOfLines,
  ellipsizeMode,
  textAlign = "center",
  underline = false,
}) {
  return (
    <Text
      numberOfLines={numberOfLines}
      ellipsizeMode={ellipsizeMode}
      style={[
        styles.text,
        { color },
        { width },
        { height },
        { marginTop },
        { marginBottom },
        { marginLeft },
        { marginRight },
        { lineHeight },
        { fontWeight },
        { textAlign },
        underline && { textDecorationLine: "underline" },
      ]}
    >
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.primary,
    fontWeight: typography.fontWeight.regular,
  },
});
