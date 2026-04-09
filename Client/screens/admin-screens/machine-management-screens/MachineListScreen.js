import React, { useState, useEffect } from "react";
import { StyleSheet, View, TouchableOpacity, FlatList, RefreshControl } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import ManageMachineCard from "../../../components/cards/ManageMachineCard";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import { spacing } from "../../../styles/theme/spacing";
import { AddUser } from "../../../Icons";
import GradientText from "../../../components/texts/GradientText";
import { colors } from "../../../styles/theme/colors";
import useFetchMachineByFactoryId from "../../../hooks/useFetchMachineByFactoryId";
import useDeleteMachine from "../../../hooks/useDeleteMachine";

export default function MachineListScreen() {
    const { machines, loading, refresh } = useFetchMachineByFactoryId();
    const [selectedType, setSelectedType] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const navigation = useNavigation();

    // Refresh data when screen comes into focus
    useFocusEffect(
        React.useCallback(() => {
            refresh();
        }, [refresh])
    );

    const handleRefresh = async () => {
        setRefreshing(true);
        await refresh();
        setRefreshing(false);
    };

    const handleTypePress = (type) => {
        setSelectedType(selectedType?.id === type.id ? null : type);
    };

    return(
    <MainPage header={<PageHeader title={"Makina Listesi"} />}>
        <View
            style={{
                width: spacing.horizontal382,
            }}
        >
            <View style={styles.tabContent}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate("AddOrUpdateMachineScreen",{item: undefined})}
                >
                    <View style={{ marginRight: spacing.horizontal12 }}>
                        <AddUser />
                    </View>
                    <GradientText
                        firstColor={colors.primary}
                        secondColor={colors.secondary}
                        text={"Yeni Makine Ekle"}
                        style={{
                            fontSize: 14,
                            fontWeight: "bold",
                            lineHeight: spacing.vertical21,
                        }}
                    />
                </TouchableOpacity>
            </View> 
            <View style={{ width: "100%" }}>
                <FlatList
                    data={machines}
                    style={{ marginTop: spacing.verticalXLarge }}
                    contentContainerStyle={{
                        paddingBottom: 250,
                    }}
                    keyExtractor={(item) => item?.id?.toString()}
                    renderItem={({ item }) => (
                        <ManageMachineCard
                            item={item}
                            isEditable
                            isSelected={selectedType?.id === item.id}
                            onPress={() => handleTypePress(item)}
                            onRefresh={refresh}
                        />
                    )}
                    ItemSeparatorComponent={() => (
                        <View style={{ height: spacing.vertical12 }} />
                    )}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={[colors.primary]}
                            tintColor={colors.primary}
                        />
                    }
                />
            </View>
        </View>
    </MainPage>)
};

const styles = StyleSheet.create({
    tabContent: {
      width: "100%",
      flexDirection: "row", // Yan yana hizalama
      justifyContent: "flex-end", // Bir sağa, bir sola hizalama
      alignItems: "center", // Dikey hizalama
      marginTop: spacing.verticalXLarge, // Üstten boşluk ekleyin
    },
    actionButton: {
      flexDirection: "row",
      alignItems: "center",
    },
  });
  