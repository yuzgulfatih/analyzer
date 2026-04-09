import React, { useState } from "react";
import { View, Text, Button, FlatList, StyleSheet, Alert } from "react-native";
import AddQuestionButton from "../../components/buttons/AddQuestionButton";
import UpdateQuestionModal from "../../components/modals/UpdateQuestionModal";
import AddQuestionModal from "../../components/modals/AddQuestionModal";
import { createBBA } from "../../services/createSurvey";
import SendFormButton from "../../components/buttons/SendFormButton";
import UpdateButton from "../../components/buttons/UpdateButton";
import DeleteButton from "../../components/buttons/DeleteButton";
import { Option, QuestionMark } from "../../Icons";
import CustomTextInput from "../../components/inputs/CustomTextInput";

function CreateForm() {
  const [modalVisible, setModalVisible] = useState(false);
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [questionType, setQuestionType] = useState("");
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(null);
  const [title, setTitle] = useState("");

  const addOption = () => {
    setOptions([...options, ""]);
  };
  const removeOption = (index) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleAddQuestion = () => {
    if (!questionType) {
      Alert.alert("Uyarı", "Lütfen bir soru tipi seçin.");
      return;
    }

    if (!question.trim()) {
      Alert.alert("Uyarı", "Soru metni boş olamaz.");
      return;
    }

    if (questionType === "multiple_choice" && options.length < 2) {
      Alert.alert("Uyarı", "En az iki şık girmelisiniz.");
      return;
    }

    const newQuestion = {
      type: questionType,
      questionText: question,
      options: questionType === "multiple_choice" ? options : null,
    };

    setQuestions([...questions, newQuestion]);
    setQuestion("");
    setQuestionType("");
    setOptions([]);
    setModalVisible(false);
  };

  const handleSubmitForm = async () => {
    if (!title.trim()) {
      Alert.alert("Uyarı", "Lütfen başlığı girin.");
      return;
    }
    try {
      console.log("Gönderilecek Sorular:", questions);
      createBBA(questions, title);
      Alert.alert("Form Gönderildi.", "QR kod email adresinize gönderildi", [
        {
          text: "Tamam",
          onPress: () => console.log("Popup kapandı."),
        },
      ]);
      setQuestions([]);
      setTitle("");
    } catch (error) {
      console.log("error", error);
    }
  };

  const handleDeleteQuestion = (index) => {
    Alert.alert(
      "Silme İşlemi",
      "Bu soruyu silmek istediğinizden emin misiniz?",
      [
        { text: "Hayır", style: "cancel" },
        {
          text: "Evet",
          onPress: () => {
            const updatedQuestions = questions.filter((_, i) => i !== index);
            setQuestions(updatedQuestions);
          },
        },
      ]
    );
  };

  const handleUpdateQuestion = (index) => {
    const questionToUpdate = questions[index];
    setQuestion(questionToUpdate.questionText);
    setQuestionType(questionToUpdate.type);
    setOptions(questionToUpdate.options || []);
    setCurrentQuestionIndex(index);
    setUpdateModalVisible(true);
  };

  const handleSaveUpdatedQuestion = () => {
    if (!questionType) {
      Alert.alert("Uyarı", "Lütfen bir soru tipi seçin.");
      return;
    }

    if (!question.trim()) {
      Alert.alert("Uyarı", "Soru metni boş olamaz.");
      return;
    }

    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex] = {
      type: questionType,
      questionText: question,
      options: questionType === "multiple_choice" ? options : null,
    };
    setQuestions(updatedQuestions);
    setUpdateModalVisible(false);
    setQuestion("");
    setQuestionType("");
    setOptions([]);
    setCurrentQuestionIndex(null);
    setTitle("");
  };

  return (
    <View style={styles.container}>
      {questions.length > 0 && (
        <SendFormButton
          backgroundColor={"#3B3B3B"}
          onPress={handleSubmitForm}
          text={"Anket Oluştur"}
          color={"#FDB623"}
          paddings={{ vertical: 10, horizontal: 0 }}
        />
      )}
      <View style={{ marginVertical: 10 }}>
        <AddQuestionButton onPress={() => setModalVisible(true)} />
        <CustomTextInput
          value={title}
          onChangeText={setTitle}
          placeholder={"Anket başlığını giriniz."}
          paddings={{ vertical: 10, horizontal: 10 }}
          margins={{ vertical: 16 }}
          borderWidth={1}
          placeholderTextColor={"#3B3B3B"}
        />
      </View>
      <UpdateQuestionModal
        updateModalVisible={updateModalVisible}
        setUpdateModalVisible={setUpdateModalVisible}
        questionType={questionType}
        setQuestionType={setQuestionType}
        question={question}
        setQuestion={setQuestion}
        options={options}
        handleOptionChange={handleOptionChange}
        removeOption={removeOption}
        addOption={addOption}
        handleSaveUpdatedQuestion={handleSaveUpdatedQuestion}
      />
      <AddQuestionModal
        modalVisible={modalVisible}
        setModalVisible={setModalVisible}
        questionType={questionType}
        setQuestionType={setQuestionType}
        question={question}
        setQuestion={setQuestion}
        options={options}
        handleOptionChange={handleOptionChange}
        removeOption={removeOption}
        addOption={addOption}
        handleAddQuestion={handleAddQuestion}
      />

      <FlatList
        data={questions}
        style={{ marginTop: 0, marginBottom: 100 }}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {item.type === "multiple_choice"
                ? "Çoktan Seçmeli Soru"
                : "Klasik Soru"}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <QuestionMark />
              <Text style={styles.cardQuestion}>{item.questionText}</Text>
            </View>
            {item.options && (
              <View>
                {item.options.map((option, idx) => (
                  <View
                    key={option.id}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginLeft: 16,
                    }}
                  >
                    <Option />
                    <Text key={idx} style={styles.cardOption}>
                      {option}
                    </Text>
                  </View>
                ))}
              </View>
            )}
            <View style={styles.cardActions}>
              <UpdateButton onPress={() => handleUpdateQuestion(index)} />
              <DeleteButton onPress={() => handleDeleteQuestion(index)} />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
    backgroundColor: "#FDB623", // Arka plan rengi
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
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333333", // Başlık rengi
  },

  buttonGroup: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  card: {
    backgroundColor: "#3B3B3B",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 20,
    color: "#FFF", // Kart başlık rengi
  },
  cardQuestion: {
    fontSize: 18,
    marginLeft: 4,
    color: "#FFF", // Kart soru rengi
  },
  cardOption: {
    marginLeft: 10,
    fontSize: 14,
    color: "#FFFFFF", // Kart şık rengi
  },
  cardActions: {
    flexDirection: "row",
    marginTop: 10,
  },
});

export default CreateForm;
