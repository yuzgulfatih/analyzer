import {
  FlatList,
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import useFetchAllSurveys from "../../hooks/useFetchAllSurveys"; // doğru import edildiğine emin olun
import SmallText from "../../components/texts/SmallText";
import SmallTitle from "../../components/titles/SmallTitle";
import MediumText from "../../components/texts/MediumText";
import { Option, QuestionMark } from "../../Icons";

const FormDetailsScreen = () => {
  const { surveys, loading, error } = useFetchAllSurveys();

  const factoryName = surveys?.length > 0 ? surveys[0].factory.name : null;
  console.log(factoryName);

  const renderItem = ({ item }) => (
    <View style={styles.formContainer}>
      {/* Burada factoryName artık yazdırılmıyor */}
      <SmallTitle children={`Title: ${item.title}`} color={"#FDB623"} />

      {/* Soruların her biri burada listelenmeye devam edecek */}
      {item.questions.map((question, index) => (
        <View key={index} style={styles.questionContainer}>
          <View
            style={{
              borderWidth: 1,
              borderColor: "white",
              padding: 5,
              borderRadius: 10,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <QuestionMark />
            <MediumText margins={{ horizontal: 5 }} color={"white"}>
              {question.questionText}
            </MediumText>
          </View>
          {question.options && question.options.length > 0 && (
            <View>
              {question.options.map((option, optIndex) => (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginHorizontal: 10,
                    marginVertical: 5,
                  }}
                  key={optIndex}
                >
                  <Option />
                  <SmallText
                    key={optIndex}
                    style={styles.answer}
                    margins={{ horizontal: 5 }}
                  >
                    Option {optIndex + 1}: {option.optionText}
                  </SmallText>
                </View>
              ))}
            </View>
          )}
        </View>
      ))}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Error fetching surveys: {error.message}
        </Text>
      </View>
    );
  }

  if (!surveys || surveys.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>No surveys available</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#FDB623" }}>
      {/* FactoryName yalnızca bir kez burada yazdırılıyor */}
      {factoryName && (
        <View style={{ alignItems: "center", justifyContent: "center" }}>
          <SmallTitle
            margins={{ vertical: 10 }}
            children={factoryName}
            color={"#3B3B3B"}
          />
        </View>
      )}
      <FlatList
        data={surveys}
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

export default FormDetailsScreen;

const styles = StyleSheet.create({
  listContainer: {
    padding: 20,
    backgroundColor: "#FDB623",
    paddingBottom: 100,
  },
  formContainer: {
    padding: 10,
    marginHorizontal: 10,
    marginVertical: 5,
    backgroundColor: "#3B3B3B",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  formDetail: {
    fontSize: 14,
    marginBottom: 5,
  },
  questionContainer: {
    marginTop: 10,
  },
  question: {
    fontSize: 16,
    fontWeight: "bold",
  },
  answer: {
    fontSize: 14,
    marginLeft: 10,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "red",
    fontSize: 16,
  },
  emptyText: {
    fontSize: 16,
    color: "gray",
  },
});
