import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Text,
  Button,
  Linking,
  Image,
  SafeAreaView,
  StatusBar,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Galery, FlipCamera, HomePageQR, BottomBarHomeQR } from "./Icons";
import LogoutButton from "./components/buttons/LogoutButton";
import { Camera } from "expo-camera";
import SmallTitle from "./components/titles/SmallTitle";

const { width, height } = Dimensions.get("window");

export default HomeScreen = ({ navigation }) => {
  const [facing, setFacing] = useState("back");
  const [selectedImage, setSelectedImage] = useState(null);
  const [scannedUrl, setScannedUrl] = useState(null);
  const [permission, requestPermission] = useCameraPermissions();

 
  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <Text style={{ textAlign: "center" }}>
          We need your permission to show the camera
        </Text>
        <Button onPress={requestPermission} title="Grant Permission" />
      </SafeAreaView>
    );
  }

  function toggleCameraFacing() {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }

  const handleBarcodeScanned = (data) => {
    const extractedId = data.data.split("/").pop();
    if (extractedId) {
      navigation.navigate("AnswerQuestion", { id: extractedId });
    }
  };

  const openGallery = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      alert("We need permission to access your photos!");
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaType: "image",
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!pickerResult.canceled) {
      setSelectedImage(pickerResult.assets[0].uri);
      scanQRCodeFromURL(pickerResult.assets[0].uri);
    }
  };

  const scanQRCodeFromURL = async (uri) => {
    try {
      const scannedData = await Camera.scanFromURLAsync(uri, ["qr", "pdf417"]);
      if (scannedData && scannedData.length > 0) {
        const qrCode = scannedData[0].data;
        if (qrCode.startsWith("http") || qrCode.startsWith("https")) {
          setScannedUrl(qrCode);
          const extractedId = qrCode.split("/").pop();
          console.log("Extracted ID:", extractedId);
          if (extractedId) {
            navigation.navigate("AnswerQuestion", { id: extractedId });
          }
        } else {
          alert(`Scanned data: ${qrCode}`);
        }
      } else {
        alert("No QR code detected in the image.");
      }
    } catch (error) {
      console.error("Error scanning QR code from image: ", error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <SmallTitle
          fontSize={18}
          children="QR Kod Tarayıcı"
          color="#FDB623"
          margins={{ left: 10 }}
        />
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.shiftButton}
            onPress={() => navigation.navigate('ShiftManagement')}
          >
            <Text style={styles.shiftButtonText}>Mesai Yönetimi</Text>
          </TouchableOpacity>
          <LogoutButton />
        </View>
      </View>
      <CameraView
        style={styles.camera}
        onBarcodeScanned={handleBarcodeScanned}
        barcodeTypes={["qr", "pdf417"]}
        facing={facing}
      >
        <View style={styles.container}>
          <View style={styles.mainContent}>
            {scannedUrl ? (
              <Text style={{ color: "#fff" }}>Scanned URL: {scannedUrl}</Text>
            ) : selectedImage ? (
              <Image
                source={{ uri: selectedImage }}
                style={{ width: width * 0.6, height: height * 0.4 }}
              />
            ) : (
              <HomePageQR width={width * 0.6} height={height * 0.4} />
            )}
          </View>

          <View
            style={{
              backgroundColor: "#FDB623",
              width: 80,
              height: 80,
              borderRadius: 40,
              alignItems: "center",
              justifyContent: "center",
              position: "absolute",
              bottom: height * 0.02,
              zIndex: 1,
              shadowColor: "#FDB623",
              shadowOffset: {
                width: 0,
                height: 0,
              },
              shadowOpacity: 0.32,
              shadowRadius: 10.46,
              elevation: 14,
            }}
          >
            <BottomBarHomeQR size={40} />
          </View>

          <View style={styles.bottomBar}>
            <TouchableOpacity onPress={openGallery} style={styles.iconButton}>
              <Galery size={30} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={toggleCameraFacing}
              style={styles.iconButton}
            >
              <FlipCamera size={30} />
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#3B3B3B",
  },
  container: {
    alignItems: "center",
    flex: 1,
  },
  mainContent: {
    alignItems: "center",
    marginTop: height * 0.05,
  },
  camera: {
    flex: 1,
    justifyContent: "center",
    width: "100%",
    height: "100%",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 60,
    backgroundColor: "#3B3B3B",
    paddingVertical: 10,
  },
  iconButton: {
    padding: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  shiftButton: {
    backgroundColor: '#FDB623',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  shiftButtonText: {
    color: '#3B3B3B',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
