import React, { useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import CustomTextInput from "../../components/inputs/CustomTextInput";
import SmallTitle from "../../components/titles/SmallTitle";
import SendFormButton from "../../components/buttons/SendFormButton";

const CreateUser = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("user");
  const [items, setItems] = useState([
    { label: "User", value: "user" },
    { label: "Admin", value: "admin" },
  ]);
  const factoryId = "2";

  const handleCreateUser = async () => {
    if (!username || !email || !password) {
      Alert.alert("Uyarı", "Lütfen tüm alanları doldurun.");
      return;
    }

    const user = {
      username,
      email,
      password,
      factoryId,
      role: value,
    };
    console.log("Creating user:", user);

    try {
      const response = await fetch("http://165.22.95.181:3000/user/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(user),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();
      console.log("User created:", data);

      Alert.alert("Başarılı!", "Kullanıcı başarıyla oluşturuldu.", [
        {
          text: "Tamam",
          onPress: () => {
            setUsername("");
            setEmail("");
            setPassword("");
            setValue("user");
          },
        },
      ]);
    } catch (error) {
      console.error("Error creating user:", error);

      Alert.alert("Hata", "Kullanıcı oluşturulurken bir hata oluştu.", [
        {
          text: "Tamam",
          onPress: () => console.log("Hata pop-up'ı kapatıldı"),
        },
      ]);
    }
  };
  return (
    <View style={styles.container}>
      <View
        style={{ backgroundColor: "#3B3B3B", padding: 20, borderRadius: 10 }}
      >
        <View style={{ alignItems: "center" }}>
          <SmallTitle color="white" margins={{ vertical: 5, horizontal: 5 }}>
            Create New User
          </SmallTitle>
        </View>

        <CustomTextInput
          placeholder="Username"
          placeholderTextColor={"white"}
          borderWidth={1}
          paddings={{ vertical: 10, horizontal: 10 }}
          margins={{ vertical: 5, horizontal: 0 }}
          value={username}
          onChangeText={setUsername}
          color={"white"}
        />
        <CustomTextInput
          placeholder="Email"
          placeholderTextColor={"white"}
          keyboardType="email-address"
          borderWidth={1}
          paddings={{ vertical: 10, horizontal: 10 }}
          margins={{ vertical: 5, horizontal: 0 }}
          value={email}
          onChangeText={setEmail}
          color={"white"}
        />
        <CustomTextInput
          placeholder="Password"
          placeholderTextColor={"white"}
          borderWidth={1}
          paddings={{ vertical: 10, horizontal: 10 }}
          margins={{ vertical: 5, horizontal: 0 }}
          value={password}
          onChangeText={setPassword}
          color={"white"}
        />
        <DropDownPicker
          open={open}
          value={value}
          setOpen={setOpen}
          setValue={setValue}
          items={items}
          containerStyle={{ marginTop: 10 }}
          placeholder="Select a role"
        />
        <SendFormButton
          paddings={{ vertical: 10, horizontal: 10 }}
          margins={{ vertical: 10, horizontal: 0 }}
          onPress={handleCreateUser}
          backgroundColor={"#FDB623"}
          color={"#3B3B3B"}
          text={"Kullanıcı Oluştur"}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    backgroundColor: "#FDB623",
  },
});

export default CreateUser;
