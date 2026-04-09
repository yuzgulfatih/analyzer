import { StyleSheet, Text } from "react-native";
import { typography } from "../../styles/theme/typography";

export default function XSmallText({
  text,
  color,
  width,
  height,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  lineHeight,
  fontWeight,
  textAlign,
  underline = false,
}) {
  return (
    <Text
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
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.primary,
    fontWeight: typography.fontWeight.regular,
    textAlign: "center",
  },
});
