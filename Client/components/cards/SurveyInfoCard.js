import React, { useState } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  Keyboard,
  TouchableWithoutFeedback,
  TouchableOpacity,
} from "react-native";
import SmallText from "../texts/SmallText";
import { colors } from "../../styles/theme/colors";
import { spacing } from "../../styles/theme/spacing";
import { typography } from "../../styles/theme/typography";
import { Edit, ShowDetail } from "../../Icons";
import XSmallText from "../texts/XSmallText";
import { useNavigation } from "@react-navigation/native";
import GradientText from "../texts/GradientText";

export default function SurveyInfoCard({
  item,
  user,
  labelText,
  marginTop,
  marginHorizontal,
  placeholderText,
  height,
  isInDetail,
  isInDetailQuestion,
}) {
  const [showAnswer, setShowAnswer] = useState(false); // Yeni state eklemesi
  const navigation = useNavigation();


  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View
        style={[
          styles.inputContainer,
          {
            marginTop: marginTop,
            marginHorizontal: marginHorizontal,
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
          {isInDetail && (
            <TouchableOpacity
              style={{
                marginRight: spacing.horizontalLarge,
                marginTop: spacing.horizontalLarge,
              }}
              onPress={() => {
                navigation.navigate("UserQuestionDetail", { item, user});
              }}
            >
              <ShowDetail />
            </TouchableOpacity>
          )}
          {isInDetailQuestion && (
            <TouchableOpacity
              style={{
                marginRight: spacing.horizontalLarge,
                marginTop: spacing.horizontalLarge,
              }}
              onPress={() => {
                setShowAnswer(!showAnswer);
              }}
            >
              <ShowDetail />
            </TouchableOpacity>
          )}
        </View>
        <XSmallText
          text={placeholderText}
          color={colors.gray}
          marginLeft={spacing.horizontalXLarge}
          marginBottom={spacing.vertical12}
          fontWeight={typography.fontWeight.medium}
          lineHeight={spacing.vertical21}
          textAlign="left"
        />
        {showAnswer && (
          <View>
            {item.answerText || item.optionText ? (
              <>
                {item.answerText && (
                  <GradientText
                    text={`Cevap: ${item.answerText}`}
                    firstColor={colors.primary}
                    secondColor={colors.secondary}
                    style={{
                      marginLeft: spacing.horizontalXLarge,
                      marginBottom: spacing.vertical12,
                      fontWeight: typography.fontWeight.medium,
                      lineHeight: spacing.vertical21,
                      textAlign: "left",
                    }}
                  />
                )}
                {item.optionText && (
                  <GradientText
                    text={`Seçenek: ${item.optionText}`}
                    firstColor={colors.primary}
                    secondColor={colors.secondary}
                    style={{
                      marginLeft: spacing.horizontalXLarge,
                      marginBottom: spacing.vertical12,
                      fontWeight: typography.fontWeight.medium,
                      lineHeight: spacing.vertical21,
                      textAlign: "left",
                    }}
                  />
                )}
              </>
            ) : (
              <GradientText
                text="Cevap yok"
                firstColor={colors.primary}
                secondColor={colors.secondary}
                style={{
                  marginLeft: spacing.horizontalXLarge,
                  marginBottom: spacing.vertical12,
                  fontWeight: typography.fontWeight.medium,
                  lineHeight: spacing.vertical21,
                  textAlign: "left",
                }}
              />
            )}
          </View>
        )}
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
  answerContainer: {
    marginTop: spacing.vertical12,
    marginLeft: spacing.horizontalXLarge,
    backgroundColor: colors.lightGray,
    padding: spacing.vertical12,
  },
});
