import { View, Text, TouchableOpacity } from "react-native";
import { spacing } from "../../styles/theme/spacing";
import { colors } from "../../styles/theme/colors";
import { typography } from "../../styles/theme/typography";
import SmallText from "../texts/SmallText";
import { DropBox } from "../../Icons";
import { useNavigation } from "@react-navigation/native";

export default function ManageRewardPenaltyCard({ style, item, onClose, onDelete }) {
  const navigation = useNavigation();

  const handleDelete = () => {
    onClose();
    onDelete(item);
  };

  return (
    <View
      style={[
        {
          width: spacing.horizontal224,
          height: spacing.vertical110,
          backgroundColor: "#FFFFFF",
          borderRadius: 8,
          shadowColor: "#959DA5",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.2,
          shadowRadius: 24,
          elevation: 5,
        },
        style,
      ]}
    >
      <View
        style={{
          width: spacing.horizontal164,
          height: spacing.vertical12,
          marginHorizontal: spacing.horizontal24,
        }}
      >
        <TouchableOpacity
          style={{
            height: spacing.vertical154 / 4,
            marginTop: spacing.vertical21,
            borderBottomWidth: 0.5,
            borderBottomColor: colors.darkWhite,
          }}
          onPress={() => {
            navigation.navigate("ManageRewardPenaltyScreen", { item });
            onClose();
          }}
        >
          <SmallText
            text={"Düzenle"}
            fontWeight={typography.fontWeight.regular}
            lineHeight={spacing.verticalLarge}
            color={colors.gray}
            textAlign="start"
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            height: spacing.vertical154 / 4,
            marginTop: spacing.vertical12,
          }}
          onPress={handleDelete}
        >
          <View
            style={{
              flexDirection: "row",
              alignContent: "center",
            }}
          >
            <DropBox />
            <SmallText
              text={" Özelliği sil"}
              fontWeight={typography.fontWeight.medium}
              lineHeight={spacing.verticalLarge}
              color={colors.red}
              textAlign="start"
            />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}
