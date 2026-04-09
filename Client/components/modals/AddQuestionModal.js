import React from "react";
import { Modal, View, StyleSheet } from "react-native";
import SmallTitle from "../titles/SmallTitle";
import SmallText from "../texts/SmallText";
import QuestionTypeButton from "../buttons/QuestionTypeButton";
import CustomTextInput from "../inputs/CustomTextInput";
import MinusButton from "../buttons/MinusButton"; // Assuming this component exists
import AddChoiceButton from "../buttons/AddChoiceButton"; // Assuming this component exists
import CancelButton from "../buttons/CancelButton"; // Assuming this component exists
import AddQuestionButton from "../buttons/AddQuestionButton";

const AddQuestionModal = ({
  modalVisible,
  setModalVisible,
  questionType,
  setQuestionType,
  question,
  setQuestion,
  options,
  handleOptionChange,
  addOption,
  removeOption, // Added removeOption function
  handleAddQuestion,
}) => {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={modalVisible}
      onRequestClose={() => setModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <SmallTitle>Soru Ekle</SmallTitle>

          <SmallText fontSize={18} margins={{ vertical: 10 }}>
            Soru Tipi
          </SmallText>
          <View style={styles.buttonGroup}>
            <QuestionTypeButton
              children={"Çoktan Seçmeli"}
              onPress={() => setQuestionType("multiple_choice")}
              questionType={questionType}
              selectedType={"multiple_choice"}
              marginRight={4}
            />
            <QuestionTypeButton
              children={"Klasik"}
              onPress={() => setQuestionType("text")}
              questionType={questionType}
              selectedType={"text"}
              marginLeft={4}
            />
          </View>

          <SmallText fontSize={18} margins={{ vertical: 10 }}>
            Soru
          </SmallText>
          <CustomTextInput
            value={question}
            onChangeText={setQuestion}
            placeholder={"Soruyu buraya yazın"}
            paddings={{ vertical: 20, horizontal: 5 }}
            margins={{ vertical: 2 }}
            borderWidth={1}
          />

          {questionType === "multiple_choice" && (
            <View>
              <SmallText style={styles.label}>Şıklar</SmallText>
              {options.map((option, index) => (
                <View
                  key={index}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    backgroundColor: "#F5F5F5",
                    borderWidth: 1,
                    marginVertical: 2,
                    borderRadius: 5,
                    paddingVertical: 0,
                    paddingHorizontal: 5,
                  }}
                >
                  <CustomTextInput
                    placeholder={`Şık ${index + 1}`}
                    value={option}
                    onChangeText={(value) => handleOptionChange(index, value)}
                    key={index}
                    paddings={{ vertical: 10 }}
                    margins={{ vertical: 2 }}
                    style={{ flex: 1 }}
                  />
                  <MinusButton onPress={() => removeOption(index)} />
                </View>
              ))}
              <AddChoiceButton title="Şık Ekle" onPress={addOption} />
            </View>
          )}

          <View style={styles.buttonGroup}>
            <CancelButton
              flex={1}
              margins={{ vertical: 12, right: 4 }}
              onPress={() => setModalVisible(false)}
            />
            <AddQuestionButton
              flex={1}
              color={"#FDB623"}
              margins={{ vertical: 12, left: 4 }}
              onPress={handleAddQuestion}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default AddQuestionModal;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "#FFFFFF", // Modal içi beyaz
    padding: 20,
    borderRadius: 10,
    width: "80%",
    shadowColor: "#000", // Gölge
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 3,
    elevation: 5,
  },
  buttonGroup: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
});
