import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import DropdownSelect from "react-native-input-select";
import useFetchScoreTypeByFactoryId from "../../hooks/useFetchScoreTypeByFactoryId";
import useAddScoreType from "../../hooks/useAddScoreType";
import useUpdateScoreType from "../../hooks/useUpdateScoreType";
import useDeleteScoreType from "../../hooks/useDeleteScoreType";

const ScoreTypeManager = () => {
  const [name, setName] = useState("");
  const [scores, setScores] = useState("");
  const [selectedScoreType, setSelectedScoreType] = useState(null);

  const {
    scoreTypes,
    loading: scoreTypesLoading,
    error: scoreTypesError,
  } = useFetchScoreTypeByFactoryId();
  const { addScoreType, loading, error, successMessage } = useAddScoreType();

  const {
    updateScoreType,
    loading: updateScoreTypeLoading,
    successMessage: updateScoreTypeSuccessMessage,
  } = useUpdateScoreType();

  const {
    deleteScoreType,
    loading: deleteScoreTypeLoading,
    successMessage: deleteScoreTypeSuccessMessage,
  } = useDeleteScoreType();

  const handleAddScoreType = async () => {
    addScoreType(name, scores);
  };

  const handleUpdateScoreType = () => {
    console.log(selectedScoreType);
    if (!selectedScoreType) {
      Alert.alert("Hata!", "Lütfen bir puan türü seçin");
      return;
    }
    updateScoreType(selectedScoreType, name, scores);
  };

  const handleDeleteScoreType = async () => {
    if (!selectedScoreType) {
      Alert.alert("Hata!", "Lütfen bir puan türü seçin");
      return;
    }

    deleteScoreType(selectedScoreType.id);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Score Type Manager</Text>

      {/* Score Type Seçici */}
      {scoreTypesLoading ? (
        <Text>Yükleniyor...</Text>
      ) : scoreTypesError ? (
        <Text>Hata: {scoreTypesError}</Text>
      ) : (
        <DropdownSelect
          options={scoreTypes.map((type) => ({ name: type.name, value: type }))}
          optionLabel={"name"}
          optionValue={"value"}
          onValueChange={(value) => setSelectedScoreType(value)}
          placeholder={"Bir puan türü seçin"}
          selectedValue={selectedScoreType}
          dropdownStyle={styles.dropdown}
          dropdownContainerStyle={styles.dropdownContainer}
        />
      )}

      {/* Seçili puan türünün bilgilerini göster */}
      {selectedScoreType && (
        <View style={styles.selectedTypeInfo}>
          <Text>Seçilen Puan Türü: {selectedScoreType.name}</Text>
          <Text>Mevcut Puan: {selectedScoreType.scores}</Text>
        </View>
      )}

      <TextInput
        style={styles.input}
        placeholder="Puan Türü Adı (Opsiyonel)"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Puan (Pozitif veya Negatif)"
        value={scores}
        keyboardType="numeric"
        onChangeText={setScores}
      />

      <Button title="Puan Türü Ekle" onPress={handleAddScoreType} />
      <Button
        title="Puan Türü Güncelle"
        onPress={handleUpdateScoreType}
        disabled={!selectedScoreType}
      />
      <Button
        title="Puan Türü Sil"
        onPress={handleDeleteScoreType}
        disabled={!selectedScoreType}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    height: 40,
    borderColor: "gray",
    borderWidth: 1,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  dropdown: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "gray",
  },
  dropdownContainer: {
    marginBottom: 20,
  },
  selectedTypeInfo: {
    marginBottom: 20,
  },
});

export default ScoreTypeManager;
