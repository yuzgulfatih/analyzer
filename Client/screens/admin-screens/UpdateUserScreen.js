import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Button, Alert, StyleSheet } from "react-native";
import useFetchUsersByFactoryId from "../../hooks/useFetchUsersByFactoryId";
import DropdownSelect from "react-native-input-select"; // DropdownSelect bileşenini ekliyoruz
import useUpdateUser from "../../hooks/useUpdateUser";

const UpdateUserScreen = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);

  const { users, loading: usersLoading } = useFetchUsersByFactoryId();
  const { updateUser, loading, error, successMessage } = useUpdateUser();

  const handleUserSelection = (userId) => {
    const selectedUser = users.find((user) => user.id === userId);
    if (selectedUser) {
      setUsername(selectedUser.username);
      setEmail(selectedUser.email);
      setSelectedUserId(userId);
    }
  };

  const handleUpdateUser = () => {
    if (selectedUserId) {
      updateUser(selectedUserId, username, email);
    } else {
      Alert.alert("Error", "Please select a user to update.");
    }
  };

  useEffect(() => {
    if (successMessage) {
      Alert.alert("Success", successMessage);
    }
    if (error) {
      Alert.alert("Error", error.message || "An error occurred");
    }
  }, [successMessage, error]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select User to Update</Text>

      {/* DropdownSelect kullanıyoruz */}
      <DropdownSelect
        placeholder="Select a user"
        options={users.map((user) => ({ name: user.username, value: user.id }))}
        optionLabel="name"
        optionValue="value"
        selectedValue={selectedUserId}
        onValueChange={handleUserSelection}
        dropdownStyle={styles.dropdown}
        loading={usersLoading} // Yüklenme durumu için
      />

      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />
      <Button
        title={loading ? "Updating..." : "Update User"}
        onPress={handleUpdateUser}
        disabled={loading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    backgroundColor: "#f8f8f8",
  },
  label: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: "center",
  },
  dropdown: {
    marginBottom: 20,
  },
  input: {
    height: 40,
    borderColor: "#ccc",
    borderWidth: 1,
    marginBottom: 20,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
});

export default UpdateUserScreen;
