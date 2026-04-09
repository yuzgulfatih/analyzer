import { StyleSheet, TouchableOpacity, Text, View } from "react-native";
import { spacing } from "../../styles/theme/spacing";
export default function NoneBorderRightTopButton({
  text,
  icon,
  marginTop,
  marginBottom,
  marginRight,
  marginLeft,
  backgroundColor = "#FFC44C", // Varsayılan renk
  height = 52, // Varsayılan yükseklik
  width,
  borderRadius = 10, // Varsayılan border radius
  textColor,
  onPress,
  bottom,
  position,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.5}
      style={[
        styles.buttonContainer,
        {
          marginTop,
          marginBottom,
          marginRight,
          marginLeft,
          backgroundColor,
          height,
          width,
          borderTopLeftRadius: borderRadius,
          borderBottomLeftRadius: borderRadius,
          borderBottomRightRadius: borderRadius,
          bottom,
          position,
        },
      ]}
    >
      <View style={styles.contentContainer}>
        {icon && (
          <View style={{ marginRight: spacing.horizontal12 }}>{icon}</View>
        )}
        <Text style={[styles.buttonText, { color: textColor }]}>{text}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  contentContainer: {
    flexDirection: "row",
    alignItems: "center", // İkon ve metni dikeyde aynı hizaya getirin
    justifyContent: "center", // İkon/metin varsa bile hepsi ortada olsun
  },
  buttonText: {
    fontWeight: "500", // fontWeight'ı string olarak belirt
    fontSize: 14,
    fontFamily: "Poppins",
    lineHeight: 21,
  },
});
