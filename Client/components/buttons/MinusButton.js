import { TouchableOpacity, StyleSheet } from "react-native";
import { MinusIcon } from "../../Icons";
export default function MinusButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <MinusIcon />
    </TouchableOpacity>
  );
}
const styles = StyleSheet.create({
  button: {
    backgroundColor: "black",
    padding: 5,
    borderRadius: 15,
    marginVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    width: 25,
    height: 25,
  },
});
