import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import UsersTab from "./UsersTab";
import AdminsTab from "./AdminsTab";
import { colors } from "../../../styles/theme/colors";
import GradientText from "../../../components/texts/GradientText";
import { spacing } from "../../../styles/theme/spacing";
import { AddUser, Order } from "../../../Icons";
import OrderCard from "../../../components/cards/OrderCard";
import { useNavigation } from "@react-navigation/native";

export default function MembersScreen() {
  const [activeTab, setActiveTab] = useState("users");
  const [isOrderVisible, setOrderVisible] = useState(false);
  const navigation = useNavigation();
  const [orderType, setOrderType] = useState("");

  const handlePress = () => {
    setOrderVisible(!isOrderVisible);
  };

  return (
    <MainPage header={<PageHeader title="Üyeler" />}>
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === "users" && styles.activeTab]}
          onPress={() => setActiveTab("users")}
        >
          <GradientText
            firstColor={activeTab === "users" ? colors.primary : "#D4D4D4"} // Gri renk aktif olmayan için
            secondColor={activeTab === "users" ? colors.secondary : "#D4D4D4"} // Gri renk aktif olmayan için
            text={"Users"}
            style={styles.tabText}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === "admins" && styles.activeTab]}
          onPress={() => setActiveTab("admins")}
        >
          <GradientText
            firstColor={activeTab === "admins" ? colors.primary : "#D4D4D4"} // Gri renk aktif olmayan için
            secondColor={activeTab === "admins" ? colors.secondary : "#D4D4D4"} // Gri renk aktif olmayan için
            text={"Admins"}
            style={styles.tabText}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.tabContent}>
        <TouchableOpacity style={styles.actionButton} onPress={handlePress}>
          <View style={{ marginRight: spacing.horizontal12 }}>
            <Order />
          </View>
          <GradientText
            firstColor={colors.primary}
            secondColor={colors.secondary}
            text={"Sırala"}
            style={{ fontSize: 14, fontWeight: "bold" }}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate("AddUserScreen")}
        >
          <View style={{ marginRight: spacing.horizontal12 }}>
            <AddUser />
          </View>
          <GradientText
            firstColor={colors.primary}
            secondColor={colors.secondary}
            text={"User Ekle"}
            style={{
              fontSize: 14,
              fontWeight: "bold",
              lineHeight: spacing.vertical21,
            }}
          />
        </TouchableOpacity>
      </View>

      <View>
        {activeTab === "users" ? (
          <UsersTab orderType={orderType} />
        ) : (
          <AdminsTab orderType={orderType} />
        )}
      </View>
      {isOrderVisible && (
        <OrderCard
          orderType={orderType}
          setOrderVisible={setOrderVisible}
          isOrderVisible={isOrderVisible}
          setOrderType={setOrderType}
          style={{
            position: "absolute",
            top: spacing.vertical154,
            left: 20,
            zIndex: 10,
          }}
        />
      )}
    </MainPage>
  );
}

const styles = StyleSheet.create({
  tabs: {
    width: spacing.horizontal382,
    height: spacing.verticalXLarge,
    flexDirection: "row",
    marginTop: 45,
    display: "flex",
    justifyContent: "space-between",
    marginHorizontal: spacing.horizontal24,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: spacing.vertical3,
    borderBottomColor: "#D4D4D4",
  },
  activeTab: {
    borderBottomColor: colors.primary,
    borderBottomWidth: spacing.vertical3,
  },
  tabText: {
    fontSize: 14,
    fontWeight: spacing.vertical500,
    lineHeight: spacing.vertical24,
    fontFamily: "Popins",
  },
  tabContent: {
    width: "100%",
    flexDirection: "row", // Yan yana hizalama
    justifyContent: "space-between", // Bir sağa, bir sola hizalama
    alignItems: "center", // Dikey hizalama
    paddingHorizontal: spacing.horizontal24, // Dışarıya padding ekliyoruz
    marginTop: spacing.verticalXLarge, // Üstten boşluk ekleyin
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
  },
});
