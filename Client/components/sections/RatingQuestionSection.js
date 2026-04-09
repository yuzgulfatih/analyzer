import { View, FlatList } from "react-native";
import CustomNoneRightBorderTextInput from "../inputs/CustomNoneRightBorderTextInput";
import { spacing } from "../../styles/theme/spacing";
import RatingSlider from "../utils/RatingSlider";
import XSmallText from "../texts/XSmallText";
import { typography } from "../../styles/theme/typography";

export default function RatingQuestionSection({
  question,
  onQuestionChange,
  value = 5,
  onValueChange
}) {
  return (
    <View style={{ width: "100%" }}>
      <CustomNoneRightBorderTextInput
        value={question}
        setValue={onQuestionChange}
        placeholderText={"Soruyu yazınız"}
        height={spacing.vertical52}
        label={"Soruyu yazınız:"}
      />
      <View style={{ marginTop: spacing.vertical28 }}>
        <XSmallText
          text="Makineyi puanla"
          marginTop={spacing.verticalMedium}
          marginBottom={spacing.verticalMedium}
          fontWeight={typography.fontWeight.medium}
        />
        <RatingSlider value={value} onValueChange={onValueChange} />
      </View>
    </View>
  );
}
