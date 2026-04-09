import { TouchableOpacity, View } from "react-native";
import SmallText from "../texts/SmallText";
import { spacing } from "../../styles/theme/spacing";
import { colors } from "../../styles/theme/colors";
import { typography } from "../../styles/theme/typography";

export default function TextButton({
  text,
  onPress,
  color,
  height,
  marginTop,
  marginBottom,
  marginRight,
  marginLeft,
  icon, // Yeni eklenen icon prop'u
}) {
  return (
    <TouchableOpacity
      style={{
        height: height,
        marginTop: marginTop,
        marginBottom: marginBottom,
        marginRight: marginRight,
        marginLeft: marginLeft,
        flexDirection: "row", // Icon ve text'in yatayda sıralanması için
        alignItems: "center", // Icon ve text'in ortalanması
      }}
      onPress={onPress}
    >
      {icon && (
        <View style={{ marginRight: spacing.horizontalSmall }}>{icon}</View>
      )}
      <SmallText
        text={text}
        fontWeight={typography.fontWeight.regular}
        lineHeight={spacing.verticalLarge}
        color={color}
        textAlign="left"
      />
    </TouchableOpacity>
  );
}
