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
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Galery, Flash, FlipCamera, HomePageQR } from "../Icons";
import { Camera } from "expo-camera";

const { width, height } = Dimensions.get("window");

export default HomeScreen = ({ navigation })  =>{
  const [facing, setFacing] = useState("back");
  const [selectedImage, setSelectedImage] = useState(null);
  const [scannedUrl, setScannedUrl] = useState(null);
  const [permission, requestPermission] = useCameraPermissions();

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: "center" }}>
          We need your permission to show the camera
        </Text>
        <Button onPress={requestPermission} title="Grant Permission" />
      </View>
    );
  }

  function toggleCameraFacing() {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }

  const handleBarcodeScanned = (data) => {
    console.log("data", data.data);
    const extractedId = data.data.split('/').pop();
    console.log("extractedId", extractedId);
    if(extractedId){
      navigation.navigate('AnswerQuestion', { id: extractedId });
    }
  };

  const openGallery = async () => {
    // Galeriye erişim izni iste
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
          setScannedUrl(qrCode); // URL'yi sakla
          Linking.openURL(qrCode).catch((err) =>
            console.error("An error occurred trying to open the URL: ", err)
          );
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
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        onBarcodeScanned={handleBarcodeScanned}
        barcodeTypes={["qr", "pdf417"]}
        facing={facing}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerIcons}>
              <TouchableOpacity onPress={openGallery}>
                <Galery size={25} />
              </TouchableOpacity>

              <TouchableOpacity>
                <Flash />
              </TouchableOpacity>
              <TouchableOpacity onPress={toggleCameraFacing}>
                <FlipCamera />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.mainContent}>
            {scannedUrl ? (
              <Text>Scanned URL: {scannedUrl}</Text>
            ) : selectedImage ? (
              <Image
                source={{ uri: selectedImage }}
                style={{ width: width * 0.6, height: height * 0.4 }}
              />
            ) : (
              <HomePageQR width={width * 0.6} height={height * 0.4} />
            )}
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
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
  header: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.8,
    shadowRadius: 9.11,
    elevation: 20,
    marginTop: height * 0.12,
    paddingLeft: width * 0.08,
    paddingRight: width * 0.08,
    backgroundColor: "rgba(0,0,0,0.7)",
    width: width * 0.9,
    height: height * 0.07,
    borderRadius: 6,
    justifyContent: "center",
  },
  headerIcons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
