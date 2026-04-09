import { View, Image, TouchableOpacity } from "react-native";
import { TreePoint } from "../../Icons";
import { spacing } from "../../styles/theme/spacing";
import { colors } from "../../styles/theme/colors";
import { typography } from "../../styles/theme/typography";
import SmallText from "../../components/texts/SmallText";
import XSmallText from "../texts/XSmallText";
import { useState } from "react";
import ManageUserCard from "./ManageUserCard";
import { useNavigation } from "@react-navigation/native";

export default function UserCard({ item, onDeleteSuccess }) {
  const [isManageVisible, setIsManageVisible] = useState(false);
  const navigation = useNavigation();
  const [modalPosition, setModalPosition] = useState({ x: 0, y: 0 });

  const handlePress = (event) => {
    const { pageX, pageY } = event.nativeEvent;
    setModalPosition({ x: pageX, y: pageY + 2 });
    setIsManageVisible(!isManageVisible);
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
        onPress={() => {
          setIsManageVisible(false),
            navigation.navigate("UserDetailScreen", { item });
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginLeft: spacing.horizontal21,
          }}
        >
          <Image
            source={
              item.image
                ? { uri: item.image } // Base64 resmi kullan
                : require("../../assets/defaults/avatar.png") // Varsayılan avatar
            }
            style={{
              width: spacing.horizontal44,
              height: spacing.veritical44,
              borderRadius: 25,
              marginRight: spacing.horizontal21,
            }}
          />

          <SmallText
            text={`${item.name} ${item.surname}`}
            fontWeight={typography.fontWeight.medium}
            numberOfLines={1}
            ellipsizeMode="tail"
            lineHeight={spacing.vertical21}
            width={spacing.horizontal94}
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
            text={`Puan: ${item.overallScore}`}
            color={colors.tertiary}
            fontWeight={typography.fontWeight.bold}
          />
          <TouchableOpacity
            style={{ marginLeft: spacing.horizontal72, padding: 10 }}
            onPress={handlePress}
          >
            <TreePoint />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      {isManageVisible && (
        <ManageUserCard
          position={modalPosition}
          item={item}
          style={{
            position: "absolute",
            top: spacing.vertical3XLarge,
            right: 0,
            zIndex: 10,
          }}
          onDeleteSuccess={() => {
            setIsManageVisible(false);
            if (onDeleteSuccess) {
              onDeleteSuccess();
            }
            navigation.navigate("MembersScreen");
          }}
        />
      )}
    </View>
  );
}
