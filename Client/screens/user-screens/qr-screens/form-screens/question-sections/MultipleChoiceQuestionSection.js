import { View, Text, TouchableOpacity } from "react-native";
import { colors } from "../../../../../styles/theme/colors";
import { spacing } from "../../../../../styles/theme/spacing";
import SmallText from "../../../../../components/texts/SmallText";
import { RadioButton, FullRadioButton } from "../../../../../Icons";
import { useState, useEffect } from "react";
import GradientText from "../../../../../components/texts/GradientText";

export default function MultipleChoiceQuestionSection({
  options = [],
  defaultOption = 0,
  onDefaultOptionChange,
}) {
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    if (options && options.length > 0) {
      setSelectedOption(options[defaultOption]);
    }
  }, [options, defaultOption]);

  const handleOptionSelect = (option, index) => {
    setSelectedOption(option);
    if (onDefaultOptionChange) {
      onDefaultOptionChange(index);
    }
  };

  if (!options || options.length === 0) {
    return null;
  }

  return (
    <View style={{
      width: spacing.horizontal370,
      height: spacing.vertical274,
      borderRadius: spacing.vertical12,
      marginLeft: spacing.horizontalSmall,
    }}>
      {options.map((option, index) => (
        <TouchableOpacity 
          key={option.id || index}
          onPress={() => handleOptionSelect(option, index)} 
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: spacing.verticalSmall,
            paddingHorizontal: spacing.horizontalSmall,
            borderWidth: 1,
            borderColor: colors.lightGray,
            borderLeftWidth: 0,
            borderTopWidth: 0,
            borderRightWidth: 0,
            borderRadius: spacing.vertical12,
            marginBottom: spacing.verticalSmall,
          }}
        >
          <GradientText 
            firstColor={selectedOption?.id === option.id ? colors.primary : colors.gray}
            secondColor={selectedOption?.id === option.id ? colors.secondary : colors.gray}
            text={option.optionText} 
            color={colors.lightBlack} 
            style={{
              fontSize: 16,
              textAlign: "left",
              marginBottom: spacing.vertical24,
            }}
          />
          {selectedOption?.id === option.id ? <FullRadioButton /> : <RadioButton />}
        </TouchableOpacity>
      ))}
    </View>
  );
}
