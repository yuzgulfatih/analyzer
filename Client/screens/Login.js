import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { LoginApp } from "../services/AuthService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import SmallTitle from "../components/titles/SmallTitle";
import CustomTextInput from "../components/inputs/CustomTextInput";
import { useActiveShift } from "../context/ActiveShiftContext";

const Login = ({ navigation }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { checkActiveShift } = useActiveShift();

  const handleLogin = async () => {
    try {
      console.log("1233 email, password", username, password);
      const { token, role, factoryId, userId, email, name } = await LoginApp({
        username,
        password,
      });

      await AsyncStorage.setItem("userToken", token);
      await AsyncStorage.setItem("userRole", role);
      await AsyncStorage.setItem("factoryId", factoryId);
      await AsyncStorage.setItem("email", email);
      await AsyncStorage.setItem("userId", userId.toString());
      // Only store name if it's not null or undefined
      if (name !== null && name !== undefined) {
        await AsyncStorage.setItem("name", name);
      }

      if (role === "admin") {
        navigation.navigate("AdminTabBar");
      } else if (role === "user") {
        navigation.navigate("UserMainScreen");
      } else {
        await checkActiveShift(navigation);
      }
    } catch (error) {
      Alert.alert("Error", "Login failed");
      console.error(error);
    }
  };

  return (
    <LinearGradient
      start={{ x: 0, y: 0 }} // Soldan yukarıya başlar
      end={{ x: 1, y: 0 }} // Sağdan yukarıya doğru biter
      colors={["#7C5DE5", "#B39EF9"]}
      style={styles.gradient}
    >
      <View style={styles.childContainer}>
        <LinearGradient
          style={styles.childGradient}
          colors={["#F7F7F7", "#FFFFFF"]}
        >
          <Text style={styles.title}>Giriş yap</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              placeholder="Email"
              style={styles.inputText}
              value={username}
              onChangeText={setUsername}
            />
          </View>

          <View style={styles.inputPasswordContainer}>
            <Text style={styles.inputLabel}>Şifre</Text>
            <TextInput
              placeholder="Şifre"
              inputMode="password"
              style={styles.inputText}
              secureTextEntry={true}
              value={password}
              onChangeText={setPassword}
            />
          </View>
          <TouchableOpacity
            activeOpacity={0.5}
            style={styles.buttonContainer}
            onPress={handleLogin}
          >
            <Text style={styles.buttonText}>Giriş yap</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  childContainer: {
    width: "100%",
    height: "100%", // Burada istediğin yüksekliği belirleyebilirsin
    position: "absolute", // Üst üste binmeyi önlemek için
    bottom: 0, // Altta sabitlemek için
  },
  childGradient: {
    borderTopLeftRadius: 40,
    flex: 1,
    marginTop: 246, // İstediğin kadar yukarıdan başlatmak için
  },
  title: {
    marginTop: 57,
    fontSize: 24,
    lineHeight: 36,
    marginHorizontal: 161.5,
    fontWeight: 500,
    fontFamily: "Poppins",
    width: 107,
    height: 36,
    color: "#1E1E1E",
  },
  inputContainer: {
    marginTop: 40,
    marginHorizontal: 24,
    backgroundColor: "#FFFFFF",
    minHeight: 76,
    alignSelf: "stretch", // Ekranın genişliğine göre kendini esnetir
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 21,
    fontFamily: "Poppins",
    color: "#1E1E1E",
    marginTop: 16,
    marginLeft: 32,
  },
  inputText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: 400,
    fontFamily: "Poppins",
    color: "#C0C0C0",
    marginTop: 5,
    marginLeft: 32,
  },

  inputPasswordContainer: {
    marginTop: 12,
    marginHorizontal: 24,
    backgroundColor: "#FFFFFF",
    minHeight: 76,
    alignSelf: "stretch", // Ekranın genişliğine göre kendini esnetir
  },
  buttonContainer: {
    marginTop: 40,
    marginHorizontal: 41.5,
    backgroundColor: "#FFC44C", // Düzgün renk kodu
    minHeight: 52, // Yüksekliği net bir şekilde belirle
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: 500,
    fontSize: 14,
    fontFamily: "Poppins",
    lineHeight: 21,
  },
});

export default Login;
