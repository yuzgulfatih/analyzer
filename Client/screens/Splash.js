import { StatusBar, StyleSheet, View, Modal, Text, Button } from "react-native";
import React, { useState } from "react";

function AdminModal({ navigation }) {
  const [isAdminModalVisible, setAdminModalVisible] = useState(true);

  const handleAdminCheck = (isAdmin) => {
    setAdminModalVisible(false);
    if (isAdmin) {
      navigation.navigate("AdminTabBar");
    } else {
      navigation.navigate("Screens");
    }
  };

  return (
    <Modal
      visible={isAdminModalVisible}
      transparent={true}
      animationType="slide"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text>Are you an admin?</Text>
          <Button title="Yes" onPress={() => handleAdminCheck(true)} />
          <Button title="No" onPress={() => handleAdminCheck(false)} />
        </View>
      </View>
    </Modal>
  );
}

function Splash({ navigation }) {
  return (
    <View>
      <AdminModal navigation={navigation} />
    </View>
  );
}

export default Splash;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: 300,
    padding: 20,
    backgroundColor: "white",
    borderRadius: 10,
    alignItems: "center",
  },
});
