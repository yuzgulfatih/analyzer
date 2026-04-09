import { View, TouchableOpacity } from "react-native";
import { useState } from "react";
import { Edit, DropBox, Machine, MachineInfo } from "../../Icons";
import { spacing } from "../../styles/theme/spacing";
import { colors } from "../../styles/theme/colors";
import { typography } from "../../styles/theme/typography";
import SmallText from "../../components/texts/SmallText";
import { useNavigation } from "@react-navigation/native";
import ConfirmationModal from "../modals/ConfirmationModal";
import CustomTextInputNew from "../../components/inputs/CustomTextInputNew";

export default function MachinePerfCard({ metric, icon, value, isEditable }) {
    const [name, setName] = useState(value ?? "");

    return (
        <View style={{
            alignItems: "center",
        }}>
            <View style={{ position: "absolute", top: "50%", zIndex: 1, left: 15 }}>{icon}</View>
            <CustomTextInputNew
                labelText={metric}
                value={value}
                onChangeText={(text) => setName(text)}
                marginTop={spacing.horizontal10}
                height={spacing.vertical72}
                isEditable={isEditable}
                placeholderText={value?.toString()}
                paddingHorizontal={spacing.horizontal10}
            />
        </View>
    );
}
