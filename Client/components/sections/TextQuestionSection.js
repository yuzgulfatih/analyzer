import { View } from "react-native";
import CustomNoneRightBorderTextInput from "../inputs/CustomNoneRightBorderTextInput";
import { spacing } from "../../styles/theme/spacing";

export default function TextQuestionSection({ 
  question, 
  onQuestionChange,
  value = "",
  onValueChange
}) {
  return (
    <View style={{ width: "100%" }}>
      <CustomNoneRightBorderTextInput
        value={question}
        setValue={onQuestionChange}
        placeholderText={"Soruyu yazınız"}
        height={spacing.vertical120}
        label={"Soruyu yazınız:"}
      />
    </View>
  );
}
