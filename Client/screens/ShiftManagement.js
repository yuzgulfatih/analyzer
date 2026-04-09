import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import Picker from "react-native-picker";
import LogoutButton from "../components/buttons/LogoutButton";
import { useActiveShift } from "../context/ActiveShiftContext";
import useEndShift from "../hooks/useEndShift";
import useStartShift from "../hooks/useStartShift";
import useFetchMachineByFactoryId from "../hooks/useFetchMachineByFactoryId";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ShiftManagement = ({ navigation }) => {
  const { activeShift, setActiveShift, lastShiftTime, checkActiveShift } =
    useActiveShift();

  const [selectedMachine, setSelectedMachine] = useState(null);
  const {
    startShift,
    loading: startLoading,
    error: startError,
  } = useStartShift({
    navigation,
    setActiveShift,
  });

  const {
    endShift,
    loading: endLoading,
    error: endError,
  } = useEndShift({
    navigation,
    activeShift,
    checkActiveShift,
  });

  const {
    machines,
    loading: machinesLoading,
    error: machinesError,
  } = useFetchMachineByFactoryId();

  useEffect(() => {
    if (machines && machines.length > 0) {
      Picker.init({
        pickerData: machines.map((machine) => ({
          label: machine.name,
          value: machine.id,
        })),
        selectedValue: [selectedMachine],
        pickerTitleText: "Makine Seçin",
        pickerConfirmBtnText: "Onayla",
        pickerCancelBtnText: "İptal",
        pickerBg: [255, 255, 255, 1],
        pickerToolBarBg: [253, 182, 35, 1],
        pickerTitleColor: [59, 59, 59, 1],
        pickerConfirmBtnColor: [59, 59, 59, 1],
        pickerCancelBtnColor: [59, 59, 59, 1],
        pickerTextColor: [59, 59, 59, 1],
        onPickerConfirm: (data) => {
          if (data && data[0]) {
            setSelectedMachine(data[0].value);
          }
        },
      });
    }

    return () => {
      Picker.hide();
    };
  }, [machines]);

  const loading = startLoading || endLoading;

  const formatDate = (date) => {
    return date.toLocaleString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleStartShift = () => {
    startShift(selectedMachine);
  };

  const showPicker = () => {
    if (machines && machines.length > 0) {
      Picker.show();
    }
  };

  if (machinesLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FDB623" />
      </View>
    );
  }

  if (machinesError || startError || endError) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>
          {machinesError || startError || endError}
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Mesai Yönetimi</Text>
        <LogoutButton />
      </View>

      <View style={styles.content}>
        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>
            Durum: {activeShift ? "Mesai Devam Ediyor" : "Mesai Dışı"}
          </Text>
          {activeShift && (
            <Text style={styles.startTimeText}>
              Başlangıç: {formatDate(new Date(activeShift.startTime))}
            </Text>
          )}
        </View>

        {lastShiftTime && !activeShift && (
          <View style={styles.lastShiftContainer}>
            <Text style={styles.lastShiftTitle}>Son Mesai Bilgisi:</Text>
            <Text style={styles.lastShiftText}>
              Başlangıç: {formatDate(lastShiftTime.start)}
            </Text>
            <Text style={styles.lastShiftText}>
              Bitiş: {formatDate(lastShiftTime.end)}
            </Text>
          </View>
        )}

        {!activeShift && (
          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Makine Seçin</Text>
            <TouchableOpacity style={styles.pickerButton} onPress={showPicker}>
              <Text style={styles.pickerButtonText}>
                {selectedMachine
                  ? machines.find((m) => m.id === selectedMachine)?.name
                  : "Makine seçin"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.button,
            !activeShift ? styles.startButton : styles.endButton,
            loading && styles.disabledButton,
          ]}
          onPress={!activeShift ? handleStartShift : endShift}
          disabled={(!selectedMachine && !activeShift) || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {!activeShift ? "Mesai Başlat" : "Mesai Sonlandır"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#3B3B3B",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#3B3B3B",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#FDB623",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FDB623",
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: "space-between",
  },
  statusContainer: {
    backgroundColor: "#4A4A4A",
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },
  statusText: {
    fontSize: 18,
    color: "#FFF",
    marginBottom: 10,
  },
  startTimeText: {
    fontSize: 16,
    color: "#FDB623",
  },
  lastShiftContainer: {
    backgroundColor: "#4A4A4A",
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },
  lastShiftTitle: {
    fontSize: 16,
    color: "#FFF",
    marginBottom: 10,
  },
  lastShiftText: {
    fontSize: 14,
    color: "#FDB623",
    marginBottom: 5,
  },
  pickerContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: "#FFF",
  },
  pickerButton: {
    backgroundColor: "#4A4A4A",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FDB623",
    padding: 15,
    height: 50,
    justifyContent: "center",
  },
  pickerButtonText: {
    color: "#FDB623",
    fontSize: 16,
  },
  button: {
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  startButton: {
    backgroundColor: "#4CAF50",
  },
  endButton: {
    backgroundColor: "#f44336",
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  errorText: {
    color: "#f44336",
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
  },
});

export default ShiftManagement;
