import React from "react";
import { StyleSheet } from "react-native";
import Slider from "@react-native-community/slider";
import { colors } from "../../styles/theme/colors";

const RatingSlider = ({ value = 5, onValueChange, minValue = 0, maxValue = 10 }) => {
  return (
    <Slider
      style={styles.slider}
      minimumValue={minValue}
      maximumValue={maxValue}
      value={value}
      onValueChange={onValueChange}
      step={1}
      thumbTintColor={colors.tertiary} 
      minimumTrackTintColor={colors.tertiary} 
      maximumTrackTintColor={colors.lightGray} 
    />
  );
};

const styles = StyleSheet.create({
  slider: {
    width: '100%',
    height: 40,
  },
});

export default RatingSlider;
