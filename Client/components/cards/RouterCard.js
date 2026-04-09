import { TouchableOpacity } from "react-native";
import { View, StyleSheet } from "react-native";
import SmallTitle from "../titles/SmallTitle";
import { colors } from "../../styles/theme/colors";
import { spacing } from "../../styles/theme/spacing";
import { typography } from "../../styles/theme/typography";
import GradientText from "../texts/GradientText";

export default function RouterCard({ title, icon, onPress, isLeft , isUserCard}) {
  return (
    <TouchableOpacity
      style={[styles.box, isLeft && { marginRight: spacing.horizontalMedium }]}
      onPress={onPress}
    >
      <View style={styles.icon}>{icon}</View>
      {isUserCard ? (
        <GradientText
          text={title}
          style={{
            fontWeight: typography.fontWeight.medium,
            marginBottom: spacing.verticalLarge,
            lineHeight: spacing.verticalLarge,
            width: spacing.horizontal3XLarge,
            height: spacing.vertical2XLarge,
            textAlign: "center",
          }}
          firstColor={colors.primary}
          secondColor={colors.secondary}
        />
      ) : (
        <SmallTitle
          title={title}
          color={colors.tertiary}
          width={spacing.horizontal3XLarge}
          height={spacing.vertical2XLarge}
          marginBottom={spacing.verticalLarge}
        lineHeight={spacing.verticalLarge}
        fontWeight={typography.fontWeight.medium}
      />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    backgroundColor: colors.white,
    justifyContent: "center",
    alignItems: "center",
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    shadowColor: "#64646F",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.2,
    shadowRadius: 29,
    elevation: 10,
  },
  icon: {
    marginTop: spacing.verticalLarge,
    marginHorizontal: spacing.horizontal3XLarge,
    marginBottom: spacing.verticalMedium,
  },
});
