import { View, TouchableOpacity } from "react-native";
import { TreePoint } from "../../Icons";
import { spacing } from "../../styles/theme/spacing";
import { colors } from "../../styles/theme/colors";
import { typography } from "../../styles/theme/typography";
import SmallText from "../../components/texts/SmallText";
import XSmallText from "../texts/XSmallText";
import { useState, useRef } from "react";
import { useNavigation } from "@react-navigation/native";

export default function RewardPenaltyCard({ 
  item, 
  isUser, 
  isMenuOpen, 
  onMenuOpen, 
  onMenuClose 
}) {
  const navigation = useNavigation();
  const cardRef = useRef(null);

  const handlePress = () => {
    if (isMenuOpen) {
      onMenuClose();
    } else {
      if (cardRef.current) {
        cardRef.current.measure((fx, fy, width, height, px, py) => {
          onMenuOpen(item, { x: px, y: py, width, height });
        });
      } else {
        onMenuOpen(item, { x: 0, y: 0, width: 0, height: 0 });
      }
    }
  };

  return (
    <View
      ref={cardRef}
      style={{
        position: "relative",
        width: spacing.horizontal382,
        height: spacing.vertical3XLarge,
        backgroundColor: colors.white,
        zIndex: 1,
      }}
    >
      <TouchableOpacity
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          height: spacing.vertical3XLarge,
        }}
        onPress={() => {
          if (!isUser) {
            navigation.navigate("ManageRewardPenaltyScreen", { item });
          }
        }}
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
          {!isUser && (
            <TouchableOpacity
              style={{ marginLeft: spacing.horizontal72, padding: 10 }}
              onPress={handlePress}
            >
              <TreePoint />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}
