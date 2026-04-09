import React from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import useFetchUsersByFactoryId from "../../hooks/useFetchUsersByFactoryId";

const UsersScores = () => {
  const { users, loading } = useFetchUsersByFactoryId(); // Hook'u burada kullanıyoruz

  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.username}>{item.username}</Text>
            <Text style={styles.score}>Overall Score: {item.overallScore}</Text>
          </View>
        )}
      />
    </View>
  );
};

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
  username: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  score: {
    fontSize: 16,
    color: "#666",
    marginTop: 5,
  },
});

export default UsersScores;
