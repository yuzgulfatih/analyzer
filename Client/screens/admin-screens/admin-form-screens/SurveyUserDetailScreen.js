import React from "react";
import { View, FlatList, Text } from "react-native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import { spacing } from "../../../styles/theme/spacing";
import SurveyUserCard from "../../../components/cards/SurveyUserCard";
import MediumTitle from "../../../components/titles/MediumTitle";
import SurveyInfoCard from "../../../components/cards/SurveyInfoCard";
import { useRoute } from "@react-navigation/native";
import useFetchAnswers from "../../../hooks/useFetchAnswers";

export default function SurveyUserDetailScreen() {
  const route = useRoute();
  const { user, survey } = route.params;
 
  const { answers, loading, error } = useFetchAnswers(survey.id, user.id);


  // Get all questions without filtering for uniqueness
  const allQuestions = React.useMemo(() => {
    if (!answers || !answers.data || !answers.data.data || !answers.data.data.answers) {
      return [];
    }
    
    return answers.data.data.answers.map(answer => ({
      ...answer.question,
      answerText: answer.answerText,
      optionText: answer?.option?.optionText,
      answerId: answer.id
    }));
  }, [answers]);
  
  const renderQuestionItem = ({ item }) => {
    return (
      <SurveyInfoCard
        key={item.id}
        labelText={item.type}
        placeholderText={item.questionText}
        isInDetail={true}
        item={item}
        marginTop={spacing.vertical10}
        user={user}
      />
    );
  }; 
  
  return (
    <MainPage header={<PageHeader title="Survey User Detail" />}>
      <View>
        <MediumTitle
          title="Survey User Detail"
          marginTop={spacing.vertical48}
        />
        <View style={{ marginTop: spacing.vertical12 }}>
          <SurveyUserCard user={user} survey={survey} isInDetail={true} />
        </View>
        
        {loading ? (
          <View style={{ marginTop: spacing.vertical12 }}>
            <Text>Loading questions...</Text>
          </View>
        ) : error ? (
          <View style={{ marginTop: spacing.vertical12 }}>
            <Text>Error loading questions: {error.message}</Text>
          </View>
        ) : allQuestions.length === 0 ? (
          <View style={{ marginTop: spacing.vertical12 }}>
            <Text>No questions found</Text>
          </View>
        ) : (
          <FlatList
            data={allQuestions}
            renderItem={renderQuestionItem}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            contentContainerStyle={{ paddingBottom: spacing.vertical24 }}
          />
        )}
      </View> 
    </MainPage>
  );
}
