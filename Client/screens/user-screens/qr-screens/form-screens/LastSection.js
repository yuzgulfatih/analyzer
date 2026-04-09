import { View, Text } from "react-native";
import { colors } from "../../../../../styles/theme/colors";
import { spacing } from "../../../../../styles/theme/spacing";
import { typography } from "../../../../../styles/theme/typography";
import GradientText from "../../../../../components/texts/GradientText";
import CustomButton from "../../../../../components/buttons/CustomButton";

export default function LastSection({ onClose }) {
  return (
    <View style={{ 
      flex: 1, 
      backgroundColor: colors.white,
      padding: spacing.horizontalMedium,
      justifyContent: "center",
      alignItems: "center"
    }}>
      <GradientText
        text="Anketi tamamladınız!"
        firstColor={colors.primary}
        secondColor={colors.secondary}
        fontSize={typography.fontSize.xl}
        fontWeight={typography.fontWeight.bold}
        marginBottom={spacing.verticalMedium}
      />
      
      <Text style={{ 
        fontSize: typography.fontSize.lg,
        color: colors.black,
        textAlign: "center",
        marginBottom: spacing.verticalLarge,
        fontFamily: typography.fontFamily.primary
      }}>
        Anketi başarıyla tamamladınız. Teşekkür ederiz!
      </Text>

      <CustomButton
        text="Kapat"
        onPress={onClose}
        width={spacing.horizontal382}
        height={spacing.vertical52}
        borderRadius={20}
        fontSize={typography.fontSize.lg}
        fontWeight={typography.fontWeight.semiBold}
        backgroundColor={colors.primary}
        textColor={colors.white}
      />
    </View>
  );
} 