import React from "react";
import {
  TextInput,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../../styles/theme/colors";
import { spacing } from "../../styles/theme/spacing";
import GradientText from "../texts/GradientText";
import XSmallText from "../texts/XSmallText";
import { typography } from "../../styles/theme/typography";
import { RadioButton } from "../../Icons";

const CustomNoneRightBorderTextInput = ({
  value,
  setValue,
  placeholderText,
  margingTop,
  width,
  height,
  multiline,
  label,
  keyboardType,
  isMultipleChoice,
  radioButtonIcon,
  onRadioButtonPress,
}) => {
  const CustomPlaceholder = () => (
    <View style={styles.placeholderContainer}>
      <GradientText
        firstColor={colors.primary}
        secondColor={colors.secondary}
        text={placeholderText}
      />
    </View>
  );

  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <XSmallText
          text={label}
          color={colors.lightBlack}
          marginBottom={spacing.verticalMedium}
          fontWeight={typography.fontWeight.medium}
        />
        {isMultipleChoice && (
          <TouchableOpacity 
            onPress={onRadioButtonPress}
            style={{ padding: 5 }}
          >
            {radioButtonIcon}
          </TouchableOpacity>
        )}
      </View>
      <LinearGradient
        colors={[colors.primary, colors.secondary]}
        style={{
          padding: 1,
          borderTopLeftRadius: 8,
          borderBottomLeftRadius: 8,
          borderBottomRightRadius: 8,
          borderTopRightRadius: 0,
          marginTop: margingTop,
          width: width,
          height: height,
        }}
      >
        <View style={styles.inputContainer}>
          {!value && <CustomPlaceholder />}
          <TextInput
            value={value}
            onChangeText={setValue}
            style={styles.textInput}
            placeholderTextColor="#999"
            multiline={multiline}
            keyboardType={keyboardType}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderTopRightRadius: 0,
    justifyContent: "center",
    paddingHorizontal: spacing.horizontalLarge,
  },
  textInput: {
    height: "100%",
    color: colors.black, // TextInput içindeki metin rengi
  },
  placeholderContainer: {
    position: "absolute", // Placeholder'ın TextInput üzerinde olması için
    left: spacing.horizontalLarge,
  },
});

export default CustomNoneRightBorderTextInput;
