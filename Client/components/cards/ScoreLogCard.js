import { View } from "react-native";
import XSmallText from "../texts/XSmallText";
import { colors } from "../../styles/theme/colors";
import SmallText from "../texts/SmallText";
import GradientText from "../texts/GradientText";
import { typography } from "../../styles/theme/typography";
import { spacing } from "../../styles/theme/spacing";
import formatDate from "../../utils/formDate";

export default function ScoreLogCard({ item }) {
  const date = formatDate(item.date);

  return (
    <View style={{ borderTopWidth: 1, borderColor: colors.gray }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginVertical: spacing.vertical28,
          justifyContent: "space-between",
        }}
      >
        <XSmallText text={date} color={colors.gray} />

        <SmallText text={item.detail} />
        <GradientText
          style={{ fontSize: typography.fontSize.xs }}
          text={`${item.scoreType?.scores}`}
          firstColor={colors.primary}
          secondColor={colors.secondary}
        />
      </View>
    </View>
  );
}
