import { Text, TouchableOpacity, StyleSheet } from "react-native";
export default function CancelButton({ onPress, flex, margins, paddings }) {
  const styles = createStyles(flex, margins, paddings);

  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>Cancel</Text>
    </TouchableOpacity>
  );
}
const createStyles = (flex, margins, paddings) =>
  StyleSheet.create({
    button: {
      backgroundColor: "white",
      padding: 10,
      borderRadius: 5,
      marginVertical: margins?.vertical,
      marginHorizontal: margins?.horizontal,
      marginRight: margins?.right,
      marginLeft: margins?.left,
      paddingVertical: paddings?.vertical,
      paddingHorizontal: paddings?.horizontal,
      borderWidth: 1,
      flex: flex,
    },
    buttonText: {
      color: "black",
      fontWeight: "bold",
      textAlign: "center",
    },
  });
