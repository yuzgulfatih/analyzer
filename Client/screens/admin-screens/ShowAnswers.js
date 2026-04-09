import useFetchUsersByFactoryId from "../../hooks/useFetchUsersByFactoryId";
import useFetchAnswersByQuestionId from "../../hooks/useFetchAnswersByQuestionId";
import useFetchAnswersByUserId from "../../hooks/useFetchAnswersByUserId";
import { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

const ShowAnswers = () => {
  const { users, loading: usersLoading } = useFetchUsersByFactoryId();
  const { selectedUser, setSelectedUser } = useState(null);

  // const { answers, loading: answersLoading } = useFetchAnswersByUserId(selectedUser.id);
  const { answers, loading } = useFetchAnswersByQuestionId(42);

  if (loading || usersLoading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={answers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Adjust these lines to access the correct properties */}
            <Text style={styles.question}>
              {item.question?.questionText || "No question text available"}
            </Text>
            <Text style={styles.answer}>
              {item.answerText || "No answer text available"}
            </Text>
            <Text style={styles.answer}>{item.user.username}</Text>
          </View>
        )}
      />
    </View>
  );
};

export default ShowAnswers;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: "#f0f0f0",
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  question: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  answer: {
    fontSize: 16,
    color: "#333",
  },
});
