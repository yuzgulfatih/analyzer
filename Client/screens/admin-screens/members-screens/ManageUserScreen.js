import MainPage from "../../../components/MainPage";
import { useRoute, useNavigation } from "@react-navigation/native";
import PageHeader from "../../../components/PageHeader";
import { spacing } from "../../../styles/theme/spacing";
import { View, Image, Alert, TouchableOpacity } from "react-native";
import CustomTextInputNew from "../../../components/inputs/CustomTextInputNew";
import TextButton from "../../../components/buttons/TextButton";
import { colors } from "../../../styles/theme/colors";
import { DropBox, MarkAsAdmin, Galery } from "../../../Icons";
import NoneBorderRightTopButton from "../../../components/buttons/NoneBorderRightTopButton";
import useUpdateUser from "../../../hooks/useUpdateUser";
import { useState, useEffect } from "react";
import useDeleteUser from "../../../hooks/useDeleteUser";
import ConfirmationDialog from "../../../components/modals/ConfirmationModal";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ManageUserScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { item } = route.params;
  const [name, setName] = useState(item.name || "");
  const [surname, setSurname] = useState(item.surname || "");
  const [username, setUsername] = useState(item.username || "");
  const [email, setEmail] = useState(item.email || "");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState(item.image || null);
  const [imageUri, setImageUri] = useState(item.image || null);
  const [role, setRole] = useState(item.role);
  const [currentUserId, setCurrentUserId] = useState(null);
  const { updateUser, loading, error, successMessage } = useUpdateUser();
  const {
    deleteUser,
    loading: deleteUserLoading,
    error: deleteUserError,
    successMessage: deleteUserSuccesMessage,
  } = useDeleteUser();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

  useEffect(() => {
    const getCurrentUserId = async () => {
      const userId = await AsyncStorage.getItem("userId");
      setCurrentUserId(userId);
    };
    getCurrentUserId();
  }, []);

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

  const handleOpenDeleteModal = () => {
    if (currentUserId === item.id.toString()) {
      Alert.alert("Hata", "Kendi hesabınızı silemezsiniz!");
      return;
    }
    setIsDeleteModalVisible(true);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalVisible(false);
  };

  const handleUpdateUser = async () => {
    if (currentUserId === item.id.toString()) {
      Alert.alert("Hata", "Kendi hesabınızı güncelleyemezsiniz!");
      return;
    }

    if (!name || !surname || !username || !email || !role) {
      Alert.alert("Error", "All fields must be filled.");
      return;
    }

    if (item.id) {
      const imageToUpdate = image 
        ? (image.startsWith('data:image/jpeg;base64,') ? image : `data:image/jpeg;base64,${image}`)
        : item.image;
      const passwordToUpdate = password || item.password;
      const factoryId = await AsyncStorage.getItem("factoryId");
      updateUser(item.id, name, surname, username, email, passwordToUpdate, role, imageToUpdate, factoryId);
      setTimeout(() => {
        setIsDeleteModalVisible(false);
        setIsModalVisible(false);
        navigation.navigate("MembersScreen");
      }, 1000);
    } else {
      Alert.alert("Error", "Please select a user to update.");
    }
  };

  const handleOpenModal = () => {
    if (currentUserId === item.id.toString()) {
      Alert.alert("Hata", "Kendi hesabınızı güncelleyemezsiniz!");
      return;
    }
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };

  const handleDeleteUser = () => {
    if (currentUserId === item.id.toString()) {
      Alert.alert("Hata", "Kendi hesabınızı silemezsiniz!");
      return;
    }

    if (item.id) {
      deleteUser(item.id);
      setTimeout(() => {
        setIsModalVisible(false);
        setIsDeleteModalVisible(false);
        navigation.navigate("MembersScreen");
      }, 1000);
    } else {
      Alert.alert("Error", "Please select a user to delete.");
    }
  };
  return (
    <MainPage header={<PageHeader title={"User Güncelleme"} />}>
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
            source={
              imageUri
                ? { uri: imageUri }
                : item.image
                ? { uri: item.image }
                : require("../../../assets/defaults/avatar.png")
            }
            style={{
              width: spacing.horizontal68,
              height: spacing.vertical68,
              borderRadius: 30,
            }}
          />
        </TouchableOpacity>
        <CustomTextInputNew
          isEditable={true}
          labelText={"İsim"}
          placeholderText={"İsim"}
          value={name}
          onChangeText={setName}
          marginTop={spacing.horizontal36}
          height={spacing.vertical72}
        />
        <CustomTextInputNew
          isEditable={true}
          labelText={"Soyisim"}
          placeholderText={"Soyisim"}
          value={surname}
          onChangeText={setSurname}
          marginTop={spacing.horizontal12}
          height={spacing.vertical72}
        />
        <CustomTextInputNew
          isEditable={true}
          labelText={"Kullanıcı Adı"}
          placeholderText={"Kullanıcı Adı"}
          value={username}
          onChangeText={setUsername}
          marginTop={spacing.horizontal12}
          height={spacing.vertical72}
        />
        <CustomTextInputNew
          isEditable={true}
          labelText={"Email"}
          value={email}
          onChangeText={setEmail}
          placeholderText={"Email"}
          marginTop={spacing.horizontal12}
          height={spacing.vertical72}
        />
        <CustomTextInputNew
          isEditable={true}
          labelText={"Şifre"}
          value={password}
          onChangeText={setPassword}
          placeholderText={"Şifre"}
          marginTop={spacing.horizontal12}
          height={spacing.vertical72}
        />
        <View
          style={{
            flexDirection: "row",
            width: "100%",
            justifyContent: "space-between",
            marginTop: spacing.vertical36,
          }}
        >
          <TextButton
            text={"Kullanıcı sil"}
            color={colors.red}
            icon={<DropBox />}
            onPress={handleOpenDeleteModal}
          />
          <TextButton
            text={role === "admin" ? "User olarak ata" : "Admin olarak ata"}
            icon={<MarkAsAdmin />}
            color={colors.gray}
            onPress={() => {
              setRole(role === "admin" ? "user" : "admin");
            }}
          />
        </View>
        <NoneBorderRightTopButton
          backgroundColor={colors.yellow}
          text={"Güncelle"}
          width="100%"
          marginTop={spacing.vertical58}
          textColor={colors.white}
          onPress={handleOpenModal}
        />
      </View>
      <ConfirmationDialog
        text={"Kullanıcıyı silmek istediğinize emin misiniz?"}
        visible={isDeleteModalVisible}
        onClose={handleCloseDeleteModal}
        onPress={handleDeleteUser}
      />

      <ConfirmationDialog
        text={"Kullanıcıyı güncellemek istediğinize emin misiniz?"}
        visible={isModalVisible}
        onClose={handleCloseModal}
        onPress={handleUpdateUser}
      />
    </MainPage>
  );
}
