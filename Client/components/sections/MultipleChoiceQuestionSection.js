import { View, FlatList, TouchableOpacity, Alert } from "react-native";
import CustomNoneRightBorderTextInput from "../inputs/CustomNoneRightBorderTextInput";
import { spacing } from "../../styles/theme/spacing";
import { useState, useEffect } from "react";
import { FullRadioButton, RadioButton } from "../../Icons";

export default function MultipleChoiceQuestionSection({
  question,
  onQuestionChange,
  options = [],
  onOptionsChange,
  onDefaultOptionChange,
  defaultOption: propDefaultOption = 0,
}) {
  // Sabit 4 adet şık seçeneği
  const [localOptions, setLocalOptions] = useState([
    {
      id: "A",
      value: "",
      label: "A şıkkı için cevap giriniz:",
      placeholder: "A seçeneği",
    },
    {
      id: "B",
      value: "",
      label: "B şıkkı için cevap giriniz:",
      placeholder: "B seçeneği",
    },
    {
      id: "C",
      value: "",
      label: "C şıkkı için cevap giriniz:",
      placeholder: "C seçeneği",
    },
    {
      id: "D",
      value: "",
      label: "D şıkkı için cevap giriniz:",
      placeholder: "D seçeneği",
    },
  ]);

  const [defaultOption, setDefaultOption] = useState("A");

  // Initialize options from props, ensuring exactly 4 options
  useEffect(() => {
    if (options && options.length > 0) {
      // Gelen options dizisinden en fazla 4 öğe alınacak
      const optionsToUse = [...options];
      if (optionsToUse.length > 4) {
        optionsToUse.splice(4); // İlk 4 öğeyi sakla, diğerlerini at
      }
      
      // Eksik şıklar için boş değerlerle tamamla
      while (optionsToUse.length < 4) {
        optionsToUse.push("");
      }
      
      // Şıkları güncelle
      const updatedOptions = localOptions.map((option, index) => ({
        ...option,
        value: optionsToUse[index] || "",
      }));
      
      setLocalOptions(updatedOptions);
      
      // Eğer parent'a options dizisi 4 şıktan farklı boyuttaysa, düzeltilmiş diziyi bildir
      if (options.length !== 4) {
        const currentValues = updatedOptions.map((opt) => opt.value);
        onOptionsChange(currentValues);
      }
    }
  }, []);

  // Initialize default option from props
  useEffect(() => {
    if (propDefaultOption >= 0 && propDefaultOption < localOptions.length) {
      setDefaultOption(localOptions[propDefaultOption].id);
    }
  }, []);

  // Update parent when options change
  const handleOptionChange = (id, newValue) => {
    const newOptions = localOptions.map((option) =>
      option.id === id ? { ...option, value: newValue } : option
    );
    setLocalOptions(newOptions);
    const currentValues = newOptions.map((opt) => opt.value);
    onOptionsChange(currentValues);
  };

  // Update parent when default option changes
  const handleDefaultOptionChange = (id) => {
    setDefaultOption(id);
    const defaultIndex = localOptions.findIndex(opt => opt.id === id);
    if (defaultIndex >= 0) {
      onDefaultOptionChange(defaultIndex);
    }
  };

  const renderOption = ({ item }) => (
    <View>
      <CustomNoneRightBorderTextInput
        value={item.value}
        setValue={(text) => handleOptionChange(item.id, text)}
        placeholderText={item.placeholder}
        height={spacing.vertical100}
        label={item.label}
        isMultipleChoice={true}
        radioButtonIcon={
          item.id === defaultOption ? <FullRadioButton /> : <RadioButton />
        }
        onRadioButtonPress={() => handleDefaultOptionChange(item.id)}
      />
    </View>
  );

  return (
    <View style={{ width: "100%" }}>
      <CustomNoneRightBorderTextInput
        value={question}
        setValue={onQuestionChange}
        placeholderText={"Soruyu yazınız"}
        height={spacing.vertical52}
        label={"Soruyu yazınız:"}
      />
      <FlatList
        data={localOptions}
        renderItem={renderOption}
        keyExtractor={(item) => item.id}
        style={{ height: spacing.vertical358, marginTop: spacing.vertical20 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
