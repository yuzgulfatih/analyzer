import React from "react";
import { colors } from "../../../styles/theme/colors";
import { LinearGradient } from "expo-linear-gradient";
import { TouchableWithoutFeedback, Keyboard, StyleSheet, View, Text, SafeAreaView, StatusBar, Button, ImagePicker, TouchableOpacity } from "react-native";
import { spacing } from "../../../styles/theme/spacing";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import { CameraView, useCameraPermissions, Camera } from "expo-camera";
import { useState } from "react";
import { Galery, FlipCamera } from "../../../Icons"
import SmallTitle from "../../../components/titles/SmallTitle";
import { useNavigation } from "@react-navigation/native";
export default function QrMainScreen() {
    const [facing, setFacing] = useState("back");
    const [selectedImage, setSelectedImage] = useState(null);
    const [scannedUrl, setScannedUrl] = useState(null);
    const [permission, requestPermission] = useCameraPermissions();
    const navigation = useNavigation();
  
   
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
        navigation.navigate("AnswerTheQuestionScreen", { id: extractedId });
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
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <LinearGradient
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          colors={[colors.primary, colors.secondary]}
          style={styles.gradient}
        >
          <PageHeader title="QR Kod" />
        </LinearGradient>
        <View style={styles.cameraContainer}>
            
          <CameraView
            style={styles.camera}
            onBarcodeScanned={handleBarcodeScanned}
            barcodeTypes={["qr", "pdf417"]}
            facing={facing}
          >
            <View style={{marginTop:spacing.vertical64, justifyContent:"center", alignItems:"center"}}>
            <SmallTitle title="QR kodu tara ve anketi doldurmaya başla" color={colors.white} width={spacing.horizontal224} height={spacing.vertical300}/>
            <View style={[styles.frameContainer, { marginTop: 100 }]}>
                <View style={[styles.cornerBox, styles.topLeft]} />
                <View style={[styles.cornerBox, styles.topRight]} />
                <View style={[styles.cornerBox, styles.bottomLeft]} />
                <View style={[styles.cornerBox, styles.bottomRight]} />
            </View>
            </View>
          </CameraView>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    height: "15%",
  },
  cameraContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    position: 'absolute',
    bottom: 40,
    width: '100%',
  },
  button: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    padding: 15,
    borderRadius: 50,
  },
  childContainer: {
    width: "100%",
    height: "100%",
    position: "absolute",
    bottom: 0,
  },
  childGradient: {
    borderTopLeftRadius: 40,
    flex: 1,
    marginTop: spacing.vertical120,
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.vertical2XLarge,
    marginLeft: spacing.horizontal2XLarge,
    marginRight: spacing.horizontal164,
    justifyContent: "space-between",
  },

  graphicContainer: {
    marginTop: spacing.verticalMedium,
    marginHorizontal: spacing.horizontal24,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    width: spacing.horizontal382,
    height: spacing.vertical260,
  },

  centerRow: {
    flex: 1,
    flexDirection: "row",
    marginVertical: spacing.verticalMedium,
  },
  row: { flex: 1, flexDirection: "row" },

  frameContainer: {
    position: 'absolute',
    width: 288, // 94 + 100 + 94
    height: 292, // 96 + 100 + 96
    top: '50%',
    left: '50%',
    transform: [{ translateX: -144 }, { translateY: -146 }], // -(width/2), -(height/2)
  },
  cornerBox: {
    position: 'absolute',
    width: 94,
    height: 96,
    borderColor: 'white',
    borderWidth: 3,
    borderRadius: 8,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
});
  
