import { Text, StyleSheet } from "react-native";
import { typography } from "../../styles/theme/typography";

export default function SmallTitle({
  title,
  color,
  width,
  height,
  marginBottom,
  marginTop,
  marginLeft,
  marginRight,
  lineHeight,
  fontWeight,
}) {
  return (
    <Text
      style={[
        styles.title,
        { color },
        { width },
        { height },
        { marginBottom },
        { marginTop },
        { marginLeft },
        { marginRight },
        { lineHeight },
        { fontWeight },
      ]}
    >
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: typography.fontFamily.primary,
    fontWeight: typography.fontWeight.medium,
    fontFamily: "Poppins",
    textAlign: "center",
  },
});
