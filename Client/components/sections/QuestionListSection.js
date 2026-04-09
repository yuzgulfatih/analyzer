import { FlatList, View } from "react-native";
import CustomTextInputNew from "../inputs/CustomTextInputNew";
import { spacing } from "../../styles/theme/spacing";
import MediumTitle from "../titles/MediumTitle";
import SurveyInfoCard from "../cards/SurveyInfoCard";

export default function QuestionListSection({ 
  questions,
  onEditQuestion
}) {
  return (
    <View>
      <MediumTitle title={"Soru Listesi"} marginBottom={spacing.veritical44} />
      <FlatList
        style={{
          marginBottom: spacing.veritical44,
          height: spacing.vertical478,
        }}
        showsVerticalScrollIndicator={false}
        data={questions}
        renderItem={({ item, index }) => (
          <SurveyInfoCard
            labelText={item.originalType || item.type}
            placeholderText={item.questionText}
            height={spacing.vertical72}
            onPress={() => onEditQuestion(index)}
          />
        )}
        keyExtractor={(item, index) => item.id || index.toString()}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />
    </View>
  );
}
