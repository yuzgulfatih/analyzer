import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { PlusIcon } from "../../Icons";
export default function AddChoiceButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <PlusIcon />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#FDB623",
    padding: 5,
    borderRadius: 15,
    marginVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    width: 30,
    height: 30,
  },
});
