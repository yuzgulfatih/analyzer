import { View, Image, TouchableOpacity } from "react-native";
import { Exit, TreePoint } from "../../Icons";
import { spacing } from "../../styles/theme/spacing";
import { colors } from "../../styles/theme/colors";
import { typography } from "../../styles/theme/typography";
import SmallText from "../../components/texts/SmallText";
import XSmallText from "../texts/XSmallText";
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import ManageRewardPenaltyCard from "./ManageRewardPenaltyCard";

export default function SelectScoreTypeCard({
  item,
  onPress,
  selectedType,
  setSelectedType,
}) {
  const handlePress = () => {
    setSelectedType(null);
  };

  return (
    <View
      style={{
        position: "relative",
        width: spacing.horizontal382,
        height: spacing.vertical3XLarge,
        backgroundColor: colors.white,
      }}
    >
      <TouchableOpacity
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          height: spacing.vertical3XLarge,
        }}
        onPress={onPress}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginLeft: spacing.horizontal21,
          }}
        >
          <SmallText
            text={item.name}
            fontWeight={typography.fontWeight.medium}
            numberOfLines={1}
            ellipsizeMode="tail"
            lineHeight={spacing.vertical21}
            width={spacing.horizontal164}
          />
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginRight: spacing.horizontal21,
          }}
        >
          <XSmallText
            text={` ${item.scores} puan`}
            color={colors.tertiary}
            fontWeight={typography.fontWeight.bold}
          />
          {item === selectedType ? (
            <TouchableOpacity
              style={{ marginLeft: spacing.horizontal72, padding: 10 }}
              onPress={handlePress} // Make sure `handlePress` is defined and does what you expect
            >
              <Exit />
            </TouchableOpacity>
          ) : null}
        </View>
      </TouchableOpacity>
    </View>
  );
}
