import { View, FlatList, TouchableOpacity } from "react-native";
import CustomNoneRightBorderTextInput from "../inputs/CustomNoneRightBorderTextInput";
import { spacing } from "../../styles/theme/spacing";
import { useState, useEffect } from "react";
import { AddUser, RadioButton, FullRadioButton } from "../../Icons";
import GradientText from "../texts/GradientText";
import { colors } from "../../styles/theme/colors";

export default function DropdownQuestionSection({ 
  question, 
  onQuestionChange, 
  options = [], 
  onOptionsChange,
  onDefaultOptionChange,
  defaultOption = 0
}) {
  const [localOptions, setLocalOptions] = useState([]);
  const [defaultOptionIndex, setDefaultOptionIndex] = useState(defaultOption);

  // Initialize options from props
  useEffect(() => {
    if (options && options.length > 0) {
      const updatedOptions = options.map((value, index) => ({
        id: Date.now().toString() + index,
        value: value || ""
      }));
      setLocalOptions(updatedOptions);
    }
  }, []);

  // Initialize default option from props
  useEffect(() => {
    setDefaultOptionIndex(defaultOption);
  }, []);

  // Update parent when options change
  const handleOptionChange = (index, value) => {
    const updatedOptions = localOptions.map((option, i) =>
      i === index ? { ...option, value } : option
    );
    setLocalOptions(updatedOptions);
    const currentValues = updatedOptions.map(opt => opt.value);
    onOptionsChange(currentValues);
  };

  // Update parent when default option changes
  const handleDefaultOptionChange = (index) => {
    setDefaultOptionIndex(index);
    onDefaultOptionChange(index);
  };

  const addOption = () => {
    const newOptions = [...localOptions, { id: Date.now().toString(), value: "" }];
    setLocalOptions(newOptions);
    const currentValues = newOptions.map(opt => opt.value);
    onOptionsChange(currentValues);
  };

  const renderOption = ({ item, index }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ width: "100%" }}>
        <TouchableOpacity 
          onPress={() => handleDefaultOptionChange(index)}
          style={{ padding: 10 }}
        >
          {index === defaultOptionIndex ? <FullRadioButton /> : <RadioButton />}
        </TouchableOpacity>
        <CustomNoneRightBorderTextInput
          value={item.value}
          setValue={(text) => handleOptionChange(index, text)}
          placeholderText={`Seçenek ${index + 1}`}
          height={spacing.vertical52}
          label={`Seçenek ${index + 1}:`}
        />
      </View>
    </View>
  );

  return (
    <View style={{ width: "100%" }}>
      <CustomNoneRightBorderTextInput
        value={question}
        setValue={onQuestionChange}
        placeholderText={"Menü başlığını giriniz"}
        height={spacing.vertical52}
        label={"Menü başlığını giriniz:"}
      />
      <TouchableOpacity
        onPress={addOption}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-end",
          marginTop: spacing.vertical28,
        }}
      >
        <View style={{ marginRight: spacing.horizontal12 }}>
          <AddUser />
        </View>
        <GradientText
          firstColor={colors.primary}
          secondColor={colors.secondary}
          text={"Yeni seçenek ekle"}
          style={{
            fontSize: 14,
            fontWeight: "bold",
          }}
        />
      </TouchableOpacity>
      <FlatList
        data={localOptions}
        renderItem={renderOption}
        keyExtractor={(item) => item.id}
        style={{ marginTop: spacing.vertical12, height: spacing.vertical300 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
