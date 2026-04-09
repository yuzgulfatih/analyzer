import { TouchableOpacity } from "react-native";
import { LogoutIcon } from "../../Icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";

export default function LogoutButton() {
  const navigation = useNavigation();

  const handleLogout = async () => {
    try {
      await AsyncStorage.clear();
      navigation.navigate("Login");
      console.log("Logged out and AsyncStorage cleared");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };
  return (
    <TouchableOpacity onPress={handleLogout} style={{ marginHorizontal: 24 }}>
      <LogoutIcon />
    </TouchableOpacity>
  );
}
