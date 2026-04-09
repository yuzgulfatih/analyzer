import { View, TouchableOpacity } from "react-native";
import { Edit, DropBox, Machine, MachineInfo } from "../../Icons";
import { spacing } from "../../styles/theme/spacing";
import { colors } from "../../styles/theme/colors";
import { typography } from "../../styles/theme/typography";
import SmallText from "../../components/texts/SmallText";
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import ConfirmationModal from "../modals/ConfirmationModal";
import useDeleteMachine from "../../hooks/useDeleteMachine";

export default function ManageMachineCard({ item, isEditable, goToMachineDetail, onRefresh }) {
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
    const navigation = useNavigation();
    const {
        deleteMachine,
        loading: deleteLoading,
        successMessage: deleteSuccess,
      } = useDeleteMachine(onRefresh);

    const handlePress = () => {
        setIsDeleteModalVisible(!isDeleteModalVisible);
    };

    const onDelete = async() => {
        await deleteMachine(item.id);
        setIsDeleteModalVisible(false);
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
                    if(goToMachineDetail){
                        navigation.navigate("MachineDetailScreen", { 
                            item: {
                                name: item.name, 
                                detail: [{metric: "Speed", value: item.speed, iconType: "DropBox"}]
                            } 
                        })
                    } else {
                        navigation.navigate("MachinePerfScreen", { 
                            item: {
                                name: item.name, 
                                detail: [{metric: "Speed", value: item.speed, iconType: "DropBox"}]
                            } 
                        })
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
                    <Machine />
                    <SmallText
                        text={item.name}
                        fontWeight={typography.fontWeight.medium}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        lineHeight={spacing.vertical21}
                        marginLeft={spacing.horizontal21}
                    />
                </View>

                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        marginRight: spacing.horizontal21,
                    }}
                >
                    <TouchableOpacity
                        style={{ marginLeft: spacing.horizontal72, padding: 10 }}
                        onPress={handlePress}
                    >
                        <DropBox />
                    </TouchableOpacity>
                    {isEditable && <TouchableOpacity
                        style={{ marginLeft: spacing.horizontal10, padding: 10 }}
                        onPress={() => navigation.navigate("AddOrUpdateMachineScreen",{item})}
                    >
                        <Edit />
                    </TouchableOpacity>}
                </View>
            </TouchableOpacity>

            {isDeleteModalVisible && (
                <ConfirmationModal
                    text={"Bu makinayı silmek istediğinizden emin misiniz?"}
                    onClose={() => setIsDeleteModalVisible(false)}
                    onPress={onDelete}
                />
                )}
        </View>
    );
}
