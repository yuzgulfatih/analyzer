import {
  StyleSheet,
  View,
  TextInput,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import SmallText from "../texts/SmallText";
import { colors } from "../../styles/theme/colors";
import { spacing } from "../../styles/theme/spacing";
import { typography } from "../../styles/theme/typography";
import { Edit } from "../../Icons";

export default function CustomTextInputNew({
  isEditable,
  labelText,
  marginTop,
  marginHorizontal,
  paddingHorizontal,
  placeholderText,
  value,
  onChangeText,
  height,
  keyboardType = "default", // keyboardType prop'u varsayılan olarak "default"
}) {
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View
        style={[
          styles.inputContainer,
          {
            marginTop: marginTop,
            marginHorizontal: marginHorizontal,
            paddingHorizontal: paddingHorizontal,
            height: height,
          },
        ]}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <SmallText
            text={labelText}
            color={colors.lightBlack}
            marginTop={spacing.verticalMedium}
            marginLeft={spacing.horizontalXLarge}
            fontWeight={typography.fontWeight.medium}
            lineHeight={spacing.vertical21}
            textAlign="left"
          />
          {isEditable && (
            <View
              style={{
                marginRight: spacing.horizontalLarge,
                marginTop: spacing.horizontalLarge,
              }}
            >
              <Edit />
            </View>
          )}
        </View>
        <TextInput
          placeholder={placeholderText}
          style={styles.inputText}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
        />
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  inputText: {
    fontSize: typography.fontSize.xs,
    lineHeight: spacing.vertical18,
    fontWeight: typography.fontWeight.regular,
    fontFamily: typography.fontFamily.primary,
    color: colors.gray,
    marginLeft: spacing.horizontalXLarge,
  },
  inputContainer: {
    backgroundColor: "#FFFFFF",
    alignSelf: "stretch",
  },
});
