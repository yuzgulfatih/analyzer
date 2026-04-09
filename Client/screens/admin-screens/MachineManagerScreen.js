import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import DropdownSelect from "react-native-input-select";
import useFetchMachineByFactoryId from "../../hooks/useFetchMachineByFactoryId";
import useCreateMachine from "../../hooks/useCreateMachine";
import useUpdateMachine from "../../hooks/useUpdateMachine";
import useDeleteMachine from "../../hooks/useDeleteMachine";

const MachineManagementScreen = () => {
  const [machineName, setMachineName] = useState("");
  const [selectedMachineId, setSelectedMachineId] = useState(null); // Güncelleme/Silme için seçilen makine ID'si

  const { machines } = useFetchMachineByFactoryId(); // Fabrika ID'sine göre makineleri çek
  const {
    createMachine,
    loading: createLoading,
    successMessage: createSuccess,
  } = useCreateMachine();
  const {
    updateMachine,
    loading: updateLoading,
    successMessage: updateSuccess,
  } = useUpdateMachine();
  const {
    deleteMachine,
    loading: deleteLoading,
    successMessage: deleteSuccess,
  } = useDeleteMachine();

  useEffect(() => {
    if (createSuccess) {
      Alert.alert("Success", createSuccess);
    }
    if (updateSuccess) {
      Alert.alert("Success", updateSuccess);
    }
    if (deleteSuccess) {
      Alert.alert("Success", deleteSuccess);
    }
  }, [createSuccess, updateSuccess, deleteSuccess]);

  const handleCreateMachine = () => {
    if (!machineName) {
      Alert.alert("Error", "Please provide both machine name and factory ID");
      return;
    }
    createMachine({ machineName }); // createMachine hook'u çağırılıyor
  };

  const handleUpdateMachine = () => {
    if (!selectedMachineId || !machineName) {
      Alert.alert("Error", "Please select a machine and provide a new name.");
      return;
    }
    updateMachine(selectedMachineId, machineName); // updateMachine hook'u çağırılıyor
  };

  const handleDeleteMachine = () => {
    if (!selectedMachineId) {
      Alert.alert("Error", "Please select a machine to delete.");
      return;
    }
    deleteMachine(selectedMachineId); // deleteMachine hook'u çağırılıyor
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Machine Management</Text>

      {/* Yeni Makine Ekleme */}
      <TextInput
        style={styles.input}
        placeholder="Enter Machine Name"
        value={machineName}
        onChangeText={setMachineName}
      />
      <Button
        title={createLoading ? "Creating..." : "Create Machine"}
        onPress={handleCreateMachine}
        disabled={createLoading} // İşlem sırasında butonun tıklanmasını engellemek için
      />

      {/* Makine Güncelleme ve Silme */}
      <Text style={styles.label}>Select Machine</Text>
      <DropdownSelect
        placeholder="Select a machine"
        options={machines.map((machine) => ({
          name: machine.name,
          value: machine.id,
        }))}
        optionLabel="name"
        optionValue="value"
        selectedValue={selectedMachineId}
        onValueChange={setSelectedMachineId}
        dropdownStyle={styles.dropdown}
      />

      <Button
        title={updateLoading ? "Updating..." : "Update Machine"}
        onPress={handleUpdateMachine}
        disabled={updateLoading}
      />

      <Button
        title={deleteLoading ? "Deleting..." : "Delete Machine"}
        onPress={handleDeleteMachine}
        color="red"
        disabled={deleteLoading}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    justifyContent: "center",
    backgroundColor: "#f8f8f8",
  },
  label: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    height: 40,
    borderColor: "#ccc",
    borderWidth: 1,
    marginBottom: 20,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  dropdown: {
    marginBottom: 20,
  },
});

export default MachineManagementScreen;
