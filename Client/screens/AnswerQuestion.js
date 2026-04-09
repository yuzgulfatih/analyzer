import React, { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
} from "react-native";
import { RadioButton } from "react-native-paper";
import useFetchSurveyById from "../hooks/useFetchSurveyById";
import { answerSurvey } from "../services/createSurvey";
import { useNavigation } from "@react-navigation/native";

const AnswerQuestion = ({ route }) => {
  const { id } = route.params;
  const { survey, loading, error } = useFetchSurveyById(id);
  const navigation = useNavigation();

  const [answers, setAnswers] = useState({});

  const handleMultipleChoiceChange = (questionId, optionText) => {
    setAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: optionText,
    }));
  };

  const handleTextInputChange = (questionId, text) => {
    setAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: text,
    }));
  };

  const handleSubmit = async () => {
    const formattedAnswers = Object.keys(answers).map((questionId) => {
      const answer = answers[questionId];
      const question = survey.questions.find(
        (q) => q.id === parseInt(questionId)
      );

      if (question.type === "text") {
        return {
          questionId: question.id,
          answerText: answer,
        };
      }

      const option = question.options.find((opt) => opt.optionText === answer);
      return {
        questionId: question.id,
        optionId: option ? option.id : null,
      };
    });
    const userId = await AsyncStorage.getItem("userId");
    const submissionData = {
      userId: userId,
      surveyId: id,
      answers: formattedAnswers,
    };

    try {
      const response = await answerSurvey(submissionData);
      console.log(response, response);

      Alert.alert("Başarılı", "Form başarılı bir şekilde gönderildi.", [
        {
          text: "Tamam",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.error("Error submitting survey:", error);
      Alert.alert(
        "Error",
        "There was an issue submitting the form. Please try again."
      );
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#FDB623" />;
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {error.message}</Text>
      </View>
    );
  }

  if (!survey || !survey.questions) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>No survey data available.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <ScrollView style={styles.container}>
        <Text style={styles.header}>Answer the Questions</Text>
        {survey.questions.map((question) => (
          <View key={question.id} style={styles.card}>
            <Text style={styles.questionText}>{question.questionText}</Text>

            {question.type === "multiple_choice" && (
              <View style={styles.optionsContainer}>
                {question.options.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={styles.optionContainer}
                    onPress={() =>
                      handleMultipleChoiceChange(question.id, option.optionText)
                    }
                  >
                    <View style={styles.radioContainer}>
                      <RadioButton
                        value={option.optionText}
                        status={
                          answers[question.id] === option.optionText
                            ? "checked"
                            : "unchecked"
                        }
                        onPress={() =>
                          handleMultipleChoiceChange(
                            question.id,
                            option.optionText
                          )
                        }
                        color="#FDB623"
                      />
                      <Text style={styles.optionText}>{option.optionText}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {question.type === "text" && (
              <TextInput
                style={styles.textInput}
                placeholder="Your answer"
                value={answers[question.id] || ""}
                onChangeText={(text) =>
                  handleTextInputChange(question.id, text)
                }
                placeholderTextColor={"white"}
              />
            )}
          </View>
        ))}

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Submit</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F1F1F1",
  },
  container: {
    padding: 20,
  },
  header: {
    fontSize: 24,
    color: "#FDB623",
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#333333",
    marginBottom: 20,
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  questionText: {
    fontSize: 18,
    color: "#FDB623",
    marginBottom: 10,
    fontWeight: "bold",
  },
  optionsContainer: {
    marginTop: 10,
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#FDB623",
    borderRadius: 5,
    padding: 5,
  },
  radioContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  optionText: {
    color: "#FDB623",
    marginLeft: 10,
    fontSize: 16,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#FDB623",
    borderRadius: 5,
    padding: 10,
    color: "white",
    fontSize: 16,
    marginTop: 10,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  errorText: {
    fontSize: 18,
    color: "#FF0000",
  },
  submitButton: {
    backgroundColor: "#FDB623",
    borderRadius: 5,
    padding: 15,
    marginTop: 20,
    alignItems: "center",
  },
  submitButtonText: {
    color: "#333333",
    fontSize: 18,
    fontWeight: "bold",
  },
});

export default AnswerQuestion;
