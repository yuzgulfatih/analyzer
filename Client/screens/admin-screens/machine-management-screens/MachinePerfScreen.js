import { useRoute } from "@react-navigation/native";
import { StyleSheet, View } from "react-native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import { DropBox } from "../../../Icons";
import { spacing } from "../../../styles/theme/spacing";
import ManageMachineCard from "../../../components/cards/ManageMachineCard";
import MachinePerfCard from "../../../components/cards/MachinePerfCard";

export default function MachinePerfScreen() {
    const route = useRoute();
    const { item } = route.params;
    console.log("itemms", item);
    
    const renderIcon = (iconType) => {
        switch (iconType) {
            case "DropBox":
                return <DropBox />;
            default:
                return <DropBox />;
        }
    };

    return(<MainPage header={<PageHeader title={"Makina Performansı"} />}>
        <View
            style={{
                width: spacing.horizontal382,
                marginTop: spacing.horizontal36
            }}
        >
            <ManageMachineCard
                goToMachineDetail
                item={item}
            />
            {item.detail.map((detail, index) => (
                <MachinePerfCard 
                    key={index}
                    metric={detail.metric} 
                    value={detail.value} 
                    icon={renderIcon(detail.iconType)} 
                    isEditable
                />
            ))}
        </View>
    </MainPage>
)}