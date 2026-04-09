import DateTimePicker, { useDefaultStyles } from "react-native-ui-datepicker";
import { useState } from "react";
import { View, Text } from "react-native";
import { colors } from "../../styles/theme/colors";
import { spacing } from "../../styles/theme/spacing";
import { typography } from "../../styles/theme/typography";
import CustomNoneRightBorderTextInput from "../inputs/CustomNoneRightBorderTextInput";

export function Calendar({ question, onQuestionChange, isQuestionMode = false }) {
  const defaultStyles = useDefaultStyles();
  const [selected, setSelected] = useState();

  const handleDateChange = ({ date }) => {
    setSelected(date);
    if (onQuestionChange) {
      onQuestionChange(date);
    }
  };

  return (
    <View style={{ width: spacing.horizontal382, height: spacing.vertical100 }}>
      {isQuestionMode && (
        <CustomNoneRightBorderTextInput
          value={question || ""}
          setValue={onQuestionChange}
          placeholderText="Soru metni girin"
          placeholderTextColor={colors.black}
          marginTop={spacing.vertical20}
          width={spacing.horizontal382}
          height={spacing.vertical52}
          multiline={false}
          label={"Soru metni:"}
        />
      )}
      <View
        style={{
          backgroundColor: colors.white,
          width: spacing.horizontal382,
          height: spacing.vertical362,
          borderRadius: 20,
          marginVertical: spacing.verticalMedium,
          shadowColor: "#64646F",
          shadowOffset: { width: 0, height: 7 },
          shadowOpacity: 0.2,
          shadowRadius: 29,
          elevation: 5,
          padding: spacing.horizontalMedium,
        }}
      >
        <DateTimePicker
          date={selected}
          onChange={handleDateChange}
          locale="tr"
          styles={{
            ...defaultStyles,
            today: { 
              borderColor: colors.primary, 
              borderWidth: 1,
              borderRadius: 8,
            },
            selected: { 
              backgroundColor: colors.primary,
              borderRadius: 8,
            },
            selected_label: { 
              color: colors.white,
              fontWeight: "600",
            },
            header: {
              borderWidth: 0,
              height: spacing.vertical21,
              width: spacing.horizontal260,
              marginHorizontal: spacing.horizontalXLarge,
              marginTop: spacing.verticalSmall,
              fontFamily: typography.fontFamily.primary,
              fontSize: typography.fontSize.xl,
              justifyContent: "center",
              alignItems: "center",
              color: colors.black,
            },
            days: {
              marginTop: spacing.verticalSmall,
              borderWidth: 0,
              paddingTop: 0,
              marginTop: 0,
            },
            day: {
              borderWidth: 0,
              width: 40,
              height: 40,
              paddingTop: 0,
              marginTop: 0,
              borderRadius: 8,
            },
            day_label: {
              fontSize: 14,
              color: colors.lightBlack,
              fontWeight: "500",
              fontFamily: typography.fontFamily.primary,
              borderWidth: 0,
              height: spacing.vertical18,
              paddingTop: 0,
              marginTop: 0,
            },
            day_cell: {
              fontSize: 14,
              color: colors.lightBlack,
              fontFamily: typography.fontFamily.primary,
              borderWidth: 0,
              height: spacing.vertical18,
              paddingTop: 0,
              marginTop: 0,
            },
            button_next_image: {
              color: colors.primary,
              width: spacing.horizontal4,
              height: spacing.verticalSmall,
            },
            button_prev_image: {
              color: colors.primary,
              width: spacing.horizontal4,
              height: spacing.verticalSmall,
            },
          }}
        />
      </View>
    </View>
  );
}
