import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  ScrollView,
  Animated,
} from "react-native";
import { colors } from "../../styles/theme/colors";
import { typography } from "../../styles/theme/typography";
import { spacing } from "../../styles/theme/spacing";
import SmallText from "../texts/SmallText";
import XSmallText from "../texts/XSmallText";
import GradientText from "../texts/GradientText";
import { ArrowDown, SelectBox } from "../../Icons";

const CustomSelectBox = ({
  data,
  value,
  onChange,
  placeholder = "Seçiniz",
  label,
  error,
  containerStyle,
  buttonStyle,
  modalStyle,
  disabled = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const slideAnimation = useRef(new Animated.Value(0)).current;
  const selectedItem = data?.find((item) => item.value === value);

  useEffect(() => {
    if (isVisible) {
      Animated.timing(slideAnimation, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      slideAnimation.setValue(0);
    }
  }, [isVisible]);

  useEffect(() => {
    return () => {
      setIsVisible(false);
    };
  }, []);

  useEffect(() => {
    setIsVisible(false);
  }, [value]);

  const handleSelect = (item) => {
    onChange?.(item.value);
    setIsVisible(false);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {isVisible && (
        <TouchableWithoutFeedback onPress={() => setIsVisible(false)}>
          <View style={styles.overlay} />
        </TouchableWithoutFeedback>
      )}

      <XSmallText
        text={label}
        color={colors.lightBlack}
        marginBottom={spacing.verticalMedium}
        fontWeight={typography.fontWeight.medium}
      />

      <View style={styles.selectContainer}>
        <TouchableOpacity
          style={[
            styles.selectButton,
            error && styles.errorBorder,
            disabled && styles.disabledButton,
            buttonStyle,
            isVisible && styles.activeButton,
          ]}
          onPress={() => !disabled && setIsVisible(!isVisible)}
          disabled={disabled}
        >
          <GradientText
            firstColor={colors.primary}
            secondColor={colors.secondary}
            text={selectedItem ? selectedItem.label : placeholder}
          />
          <ArrowDown />
        </TouchableOpacity>

        {isVisible && (
          <Animated.View
            style={[
              styles.dropdownContainer,
              modalStyle,
              {
                transform: [
                  {
                    translateY: slideAnimation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-10, 0],
                    }),
                  },
                ],
                opacity: slideAnimation,
              },
            ]}
          >
            <ScrollView
              style={styles.scrollView}
              bounces={false}
              showsVerticalScrollIndicator={false}
            >
              {data?.map((item, index) => (
                <TouchableOpacity
                  key={item.id || `option-${index}`}
                  style={[
                    styles.option,
                    value === item.value && styles.selectedOption,
                    index === data.length - 1 && styles.lastOption,
                  ]}
                  onPress={() => handleSelect(item)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      value === item.value && styles.selectedOptionText,
                    ]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>
        )}
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.verticalMedium,
  },
  overlay: {
    position: "absolute",
    zIndex: 1,
  },
  selectContainer: {
    position: "relative",
    zIndex: 2,
    borderWidth: 1,
    borderColor: colors.primary,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderTopLeftRadius: 8,
  },
  selectButton: {
    minHeight: 48,
    paddingHorizontal: spacing.horizontalLarge,
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
  },
  activeButton: {
    borderColor: colors.yellow,
  },
  selectButtonText: {
    fontSize: typography.fontSize.md,
    color: colors.black,
  },
  placeholderText: {
    color: colors.gray,
  },
  errorBorder: {
    borderColor: colors.red,
  },
  errorText: {
    color: colors.red,
    fontSize: typography.fontSize.sm,
  },
  disabledButton: {
    backgroundColor: colors.darkWhite,
    opacity: 0.7,
  },
  disabledText: {
    color: colors.gray,
  },
  dropdownContainer: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderRadius: 8,
    maxHeight: 200,
    shadowColor: colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 3,
  },
  scrollView: {
    maxHeight: 200,
  },
  option: {
    padding: spacing.vertical12,
    minHeight: 48,
    justifyContent: "center",
    color: colors.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.darkWhite,
    paddingHorizontal: spacing.horizontalLarge,
  },
  lastOption: {
    borderBottomWidth: 0,
  },
  selectedOption: {
    backgroundColor: colors.primary + "20",
  },
  optionText: {
    fontSize: typography.fontSize.md,
    color: colors.primary,
  },
  selectedOptionText: {
    color: colors.primary,
    fontWeight: typography.fontWeight.medium,
  },
});

export default CustomSelectBox;
