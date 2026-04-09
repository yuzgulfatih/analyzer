import { Text, StyleSheet } from "react-native";
import { typography } from "../../styles/theme/typography";

export default function MediumTitle({
  title,
  color,
  width,
  height,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  lineHeight,
}) {
  return (
    <Text
      style={[
        styles.title,
        { color },
        { width },
        { height },
        { lineHeight },
        { marginTop, marginBottom, marginLeft, marginRight },
      ]}
    >
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.primary,
    fontWeight: typography.fontWeight.medium,
    fontFamily: "Poppins",
    textAlign: "center",
  },
});
