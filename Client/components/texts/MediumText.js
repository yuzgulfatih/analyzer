import { StyleSheet, Text } from "react-native";
import { typography } from "../../styles/theme/typography";

export default function MediumText({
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
      ]}
    >
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.primary,
    fontWeight: typography.fontWeight.regular,
    textAlign: "center",
  },
});
