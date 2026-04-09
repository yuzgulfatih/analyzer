import React from "react";
import { View, FlatList } from "react-native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import { spacing } from "../../../styles/theme/spacing";
import SurveyUserCard from "../../../components/cards/SurveyUserCard";
import MediumTitle from "../../../components/titles/MediumTitle";
import SurveyInfoCard from "../../../components/cards/SurveyInfoCard";
import { useRoute } from "@react-navigation/native";

export default function UserQuestionDetail() {
  const route = useRoute();
  const { item, user } = route.params;

  console.log(item);

  return (
    <MainPage header={<PageHeader title="User Question Detail" />}>
      <View>
        <MediumTitle
          title="User Question Detail"
          marginTop={spacing.vertical48}
        />
        <View style={{ marginTop: spacing.vertical12 }}>
          <SurveyUserCard user={user} question={item}  isInQuestionDetail={true}/>
        </View>
        {<SurveyInfoCard
          labelText={item.type}
          placeholderText={item.questionText}
          isInDetailQuestion={true}
          item={item}
          marginTop={spacing.vertical10}
        /> }
      </View>
    </MainPage>
  );
}
