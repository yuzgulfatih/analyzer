import { View, StyleSheet, TouchableOpacity, Text } from "react-native";
import { colors } from "../styles/theme/colors";
import { GoBack } from "../Icons";
import { spacing } from "../styles/theme/spacing";
import PageTitle from "./titles/PageTitle";
import { useNavigation } from "@react-navigation/native";
import { LogoutIcon } from "../Icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAuthToken } from "../services/axiosClient";

export default function PageHeader({ title, showLogout = false }) {
  const navigation = useNavigation();

  const handleLogout = async () => {
    console.log("Logout button pressed!");
    try {
      // AsyncStorage'ı temizle
      await AsyncStorage.multiRemove([
        "userToken",
        "userRole", 
        "factoryId",
        "email",
        "userId",
        "name"
      ]);
      
      // Axios token'ını da temizle
      setAuthToken(null);
      
      navigation.reset({
        index: 0,
        routes: [{ name: "Login" }],
      });
      console.log("Logged out successfully");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  return (
    <View style={styles.header}>
      <View style={styles.leftSection}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <GoBack style={styles.goBack} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.centerSection}>
        <PageTitle
          title={title}
          color={colors.white}
          lineHeight={spacing.horizontalXLarge}
        />
      </View>
      
      <View style={styles.rightSection}>
        {showLogout && (
          <TouchableOpacity 
            onPress={handleLogout}
            style={styles.logoutButton}
            activeOpacity={0.6}
          >
            <LogoutIcon />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.vertical36,
    paddingHorizontal: spacing.horizontal21,
    height: 60,
  },
  leftSection: {
    width: 60,
    alignItems: "flex-start",
  },
  centerSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    left: 0,
    right: 0,
  },
  rightSection: {
    width: 80,
    alignItems: "flex-end",
    position: "absolute",
    right: spacing.horizontal21,
    zIndex: 1,
  },
  goBack: {
    marginLeft: 0,
  },
  logoutButton: {
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
