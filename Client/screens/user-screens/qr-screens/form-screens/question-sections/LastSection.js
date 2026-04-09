import { View } from "react-native";
import SmallText from "../../../../../components/texts/SmallText";
import { colors } from "../../../../../styles/theme/colors";
import { spacing } from "../../../../../styles/theme/spacing";
import { typography } from "../../../../../styles/theme/typography";

export default function LastSection(){
    return(
        <View>
            <SmallText 
                text={"Anket Başarıyla Tamamlandı"} 
                color={colors.lightBlack} 
                marginTop={spacing.vertical40} 
                fontWeight={typography.fontWeight.bold}
            />
        </View>
    )
}