import { Modal, View, StyleSheet } from "react-native";
import SmallTitle from "../../components/titles/SmallTitle";
import SmallText from "../../components/texts/SmallText";
import QuestionTypeButton from "../../components/buttons/QuestionTypeButton";
import CustomTextInput from "../../components/inputs/CustomTextInput";
import AddChoiceButton from "../../components/buttons/AddChoiceButton";
import CancelButton from "../../components/buttons/CancelButton";
import UpdateButton from "../../components/buttons/UpdateButton";
import MinusButton from "../../components/buttons/MinusButton";

const UpdateQuestionModal = ({
  updateModalVisible,
  setUpdateModalVisible,
  questionType,
  setQuestionType,
  question,
  setQuestion,
  options,
  handleOptionChange,
  removeOption,
  addOption,
  handleSaveUpdatedQuestion,
}) => {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={updateModalVisible}
      onRequestClose={() => setUpdateModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <SmallTitle
            children={"Soruyu Güncelle"}
            margins={{ horizontal: 0, vertical: 5 }}
          />

          <SmallText children={"Soru Tipi"} paddings={{ vertical: 10 }} />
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

          <SmallText children={"Soru"} paddings={{ vertical: 10 }} />
          <CustomTextInput
            value={question}
            onChangeText={setQuestion}
            placeholder={"Soruyu buraya yazın"}
            paddings={{ vertical: 10, horizontal: 10 }}
            margins={{ vertical: 2 }}
            borderWidth={1}
          />

          {questionType === "multiple_choice" && (
            <View>
              <SmallText children={"Şıklar"} paddings={{ vertical: 10 }} />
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
                    paddings={{ vertical: 10 }}
                    margins={{ vertical: 2 }}
                  />
                  <MinusButton onPress={() => removeOption(index)} />
                </View>
              ))}
              <AddChoiceButton onPress={addOption} />
            </View>
          )}

          <View style={styles.buttonGroup}>
            <CancelButton
              flex={1}
              margins={{ vertical: 12, right: 4 }}
              onPress={() => setUpdateModalVisible(false)}
            />
            <UpdateButton
              flex={1}
              color={"#FDB623"}
              margins={{ vertical: 12, left: 4, right: 0 }}
              onPress={handleSaveUpdatedQuestion}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default UpdateQuestionModal;

const styles = StyleSheet.create({
  buttonGroup: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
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
});
