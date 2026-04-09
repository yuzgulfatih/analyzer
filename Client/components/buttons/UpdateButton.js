import { StyleSheet, Text, TouchableOpacity } from "react-native";
export default function UpdateButton({ onPress, flex, margins }) {
  const styles = createStyles(flex, margins);
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>Update</Text>
    </TouchableOpacity>
  );
}
const createStyles = (flex, margins) =>
  StyleSheet.create({
    button: {
      flex: flex,
      backgroundColor: "#FDB623",
      padding: 10,
      borderRadius: 5,
      marginVertical: margins?.vertical || 10,
      marginLeft: margins?.left || 0,
      marginRight: margins?.right || 5,
    },
    buttonText: {
      color: "#FFFFFF",
      fontWeight: "bold",
      textAlign: "center",
    },
  });
