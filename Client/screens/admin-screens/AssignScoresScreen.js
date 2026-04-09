import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
} from "react-native";
import DropdownSelect from "react-native-input-select";
import useFetchScoreTypeByFactoryId from "../../hooks/useFetchScoreTypeByFactoryId";
import useScoreAssign from "../../hooks/useScoreAssign";
import CustomTextInput from "../../components/inputs/CustomTextInput";
import SendFormButton from "../../components/buttons/SendFormButton";

const AssignScoresScreen = () => {
  const [userId, setUserId] = useState("");
  const [scoreTypeId, setScoreTypeId] = useState("");
  const [detail, setDetail] = useState("");

  const {
    scoreTypes,
    loading: scoreTypesLoading,
    error: scoreTypesError,
  } = useFetchScoreTypeByFactoryId();

  const { assignScores, loading, error, successMessage } = useScoreAssign();

  const handleAssignScores = () => {
    assignScores(userId, scoreTypeId, detail);
  };

  return (
    <View style={styles.container}>
      <CustomTextInput
        placeholder="Kullanıcı ID'si"
        value={userId}
        onChangeText={setUserId}
        keyboardType="numeric"
        borderWidth={1}
        paddings={{ vertical: 10, horizontal: 10 }}
        margins={{ vertical: 5, horizontal: 0 }}
        color={"#3B3B3B"} // 3B3B3B
        placeholderTextColor={"#3B3B3B"} // 3B3B3B
      />

      <CustomTextInput
        placeholder="Detay"
        value={detail}
        onChangeText={setDetail}
        borderWidth={1}
        paddings={{ vertical: 10, horizontal: 10 }}
        margins={{ vertical: 5, horizontal: 0 }}
        color={"#3B3B3B"} // 3B3B3B
        placeholderTextColor={"#3B3B3B"} // 3B3B3B
      />

      {scoreTypesLoading ? (
        <Text>Veriler yükleniyor...</Text>
      ) : scoreTypesError ? (
        <Text>Hata: {scoreTypesError}</Text>
      ) : (
        <DropdownSelect
          label="Puan Türü Seçin"
          options={scoreTypes.map((item) => ({
            value: item.id,
            label: item.name,
          }))}
          selectedValue={scoreTypeId}
          labelStyle={{ color: "#3B3B3B", fontSize: 16 }}
          onValueChange={(itemValue) => setScoreTypeId(itemValue)}
          dropdownContainerStyle={{ paddingTop: 10, marginTop: 10 }}
          dropdownStyle={{ backgroundColor: "#3B3B3B" }}
          placeholderStyle={{ color: "#FDB623" }}
          selectedItemStyle={{ color: "#FDB623" }}
        />
      )}

      {successMessage && (
        <Text style={styles.successMessage}>{successMessage}</Text>
      )}
      {error && <Text style={styles.errorMessage}>{error}</Text>}

      <SendFormButton
        onPress={handleAssignScores}
        text={loading ? "Yükleniyor..." : "Puan Ata"}
        margins={{ vertical: 10 }}
        paddings={{ vertical: 10, horizontal: 10 }}
        color={"#FDB623"}
        backgroundColor={"#3B3B3B"}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#FDB623",
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
    color: "#3B3B3B", // 3B3B3B rengi
  },
  input: {
    height: 40,
    borderColor: "#D3D3D3",
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 10,
    backgroundColor: "#FFF",
    color: "#3B3B3B", // 3B3B3B rengi
  },
  assignButton: {
    backgroundColor: "#FDB623", // FDB623 rengi
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "bold",
  },
  successMessage: {
    color: "green",
    fontSize: 16,
    marginVertical: 10,
  },
  errorMessage: {
    color: "red",
    fontSize: 16,
    marginVertical: 10,
  },
});

export default AssignScoresScreen;
