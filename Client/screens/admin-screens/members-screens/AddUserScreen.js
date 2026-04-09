import React, { useState } from "react";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import { spacing } from "../../../styles/theme/spacing";
import { View, Image, Alert, TouchableOpacity } from "react-native";
import CustomTextInputNew from "../../../components/inputs/CustomTextInputNew";
import TextButton from "../../../components/buttons/TextButton";
import { colors } from "../../../styles/theme/colors";
import { MarkAsAdmin, Galery } from "../../../Icons";
import NoneBorderRightTopButton from "../../../components/buttons/NoneBorderRightTopButton";
import ConfirmationDialog from "../../../components/modals/ConfirmationModal";
import useAddUser from "../../../hooks/useAddUser";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AddUserScreen() {
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState(null);
  const [imageUri, setImageUri] = useState(null);
  const [role, setRole] = useState("user");
  const { addUser, loading } = useAddUser();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const navigation = useNavigation();

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert("Hata", "Fotoğraf seçmek için galeri izni gereklidir!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.02,
      base64: true,
      maxWidth: 150,
      maxHeight: 150,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      setImage(result.assets[0].base64);
    }
  };

  const handleAddUser = async () => {
    if (!username || !password || !email || !role) {
      Alert.alert("Hata", "Tüm alanlar doldurulmalıdır.");
      return;
    }

    try {
      const factoryId = await AsyncStorage.getItem("factoryId");
      await addUser(name, surname, username, password, email, role, image ? `data:image/jpeg;base64,${image}` : "", factoryId);
      setIsModalVisible(false);
      navigation.navigate("MembersScreen");
    } catch (error) {
      Alert.alert("Hata", "Kullanıcı eklenirken bir hata oluştu. Lütfen tekrar deneyin.");
    }
  };

  const handleOpenModal = () => {
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };

  return (
    <MainPage header={<PageHeader title={"User Ekle"} />}>
      <View
        style={{
          width: spacing.horizontal349,
          height: spacing.vertical413,
          marginTop: spacing.vertical52,
          alignItems: "center",
        }}
      >
        <TouchableOpacity onPress={pickImage}>
          <Image
            source={imageUri ? { uri: imageUri } : require("../../../assets/defaults/avatar.png")}
            style={{
              width: spacing.horizontal68,
              height: spacing.vertical68,
              borderRadius: 30,
            }}
          />
        </TouchableOpacity>
        <CustomTextInputNew
          labelText={"İsim"}
          placeholderText={"İsim"}
          value={name}
          onChangeText={setName}
          marginTop={spacing.horizontal36}
          height={spacing.vertical72}
        />
        <CustomTextInputNew
          value={surname}
          onChangeText={setSurname}
          labelText={"Soyisim"}
          placeholderText={"Soyisim"}
          marginTop={spacing.horizontal12}
          height={spacing.vertical72}
        />
        <CustomTextInputNew
          value={email}
          onChangeText={setEmail}
          labelText={"Email"}
          placeholderText={"Email"}
          marginTop={spacing.horizontal12}
          height={spacing.vertical72}
        />
        <CustomTextInputNew
          value={username}
          onChangeText={setUsername}
          labelText={"Kullanıcı Adı"}
          placeholderText={"Kullanıcı Adı"}
          marginTop={spacing.horizontal12}
          height={spacing.vertical72}
        />
        <CustomTextInputNew
          value={password}
          onChangeText={setPassword}
          labelText={"Şifre"}
          placeholderText={"Şifre"}
          marginTop={spacing.horizontal12}
          height={spacing.vertical72}
        />

        <TextButton
          text={role === "admin" ? "User olarak ata" : "Admin olarak ata"}
          icon={<MarkAsAdmin />}
          color={colors.gray}
          onPress={() => {
            setRole(role === "admin" ? "user" : "admin");
          }}
          marginTop={spacing.vertical36}
        />

        <NoneBorderRightTopButton
          backgroundColor={colors.yellow}
          text={"Ekle"}
          width="100%"
          textColor={colors.white}
          marginTop={spacing.veritical44}
          onPress={handleOpenModal}
          disabled={loading}
        />
      </View>

      <ConfirmationDialog
        text={"Kullanıcıyı eklemek istediğinize emin misiniz?"}
        visible={isModalVisible}
        onClose={handleCloseModal}
        onPress={handleAddUser}
      />
    </MainPage>
  );
}
