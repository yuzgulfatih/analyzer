import {
  View,
  StyleSheet,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../styles/theme/colors";
import { spacing } from "../styles/theme/spacing";

export default function MainPage({ children, header }) {
  return (
    <LinearGradient
      start={{ x: 0, y: 0 }} // Soldan yukarıya başlar
      end={{ x: 1, y: 0 }} // Sağdan yukarıya doğru biter
      colors={[colors.primary, colors.secondary]}
      style={styles.gradient}
    >
      {header}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.childContainer}>
          <LinearGradient
            style={styles.childGradient}
            colors={[colors.darkWhite, colors.white]}
          >
            {children}
          </LinearGradient>
        </View>
      </TouchableWithoutFeedback>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  childContainer: {
    flex: 1,
    marginTop: spacing.verticalMedium, // Daha az boşluk
  },
  childGradient: {
    borderTopLeftRadius: 40,
    flex: 1,
    alignItems: "center",
  },
});
