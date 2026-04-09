import { StyleSheet, Text } from "react-native";
import { typography } from "../../styles/theme/typography";

export default function XXSmallText({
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
      ]}
    >
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: typography.fontSize.xxs,
    fontFamily: typography.fontFamily.primary,
    fontWeight: typography.fontWeight.regular,
    textAlign: "center",
  },
});
