import { View, Text, FlatList, ActivityIndicator } from "react-native";
import { useRoute } from "@react-navigation/native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import MediumTitle from "../../../components/titles/MediumTitle";
import { spacing } from "../../../styles/theme/spacing";
import SurveyUserCard from "../../../components/cards/SurveyUserCard";
import useFetchResponders from "../../../hooks/useFetchResponders";
import { colors } from "../../../styles/theme/colors";

export default function SurveyDetailScreen() {
  const route = useRoute();
  const { item } = route.params;
  const { responders, loading, error } = useFetchResponders(item.id);

  return (
    <MainPage header={<PageHeader title="Survey Detail" />}>
      <View style={{ flex: 1 }}>
        <MediumTitle title={item.title} marginTop={spacing.vertical48} />
        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : error ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: 'red' }}>Hata: {error.message}</Text>
          </View>
        ) : responders?.data?.data && responders.data.data.length > 0 ? (
          <FlatList
            style={{
              marginBottom: spacing.veritical44,
              marginTop: spacing.verticalXLarge,
              flex: 1,
            }}
            showsVerticalScrollIndicator={false}
            data={responders.data.data}
            renderItem={({ item: user }) => (
              <SurveyUserCard 
                user={user}
                survey={item}
                normal={true}
              />
            )}
            keyExtractor={(item) => item.id.toString()}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          />
        ) : (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: spacing.verticalXLarge }}>
            <Text style={{ color: colors.lightBlack }}>Henüz cevaplayan bulunmamaktadır.</Text>
          </View>
        )}
      </View>
    </MainPage>
  );
}
