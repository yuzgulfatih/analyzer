import { View, FlatList } from "react-native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import useFetchUserScoreLogs from "../../../hooks/useFetchUserScoreLogs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import RewardPenaltyCard from "../../../components/cards/RewardPenaltyCard";
import { spacing } from "../../../styles/theme/spacing";
import { colors } from "../../../styles/theme/colors";
import SmallText from "../../../components/texts/SmallText";
import formatDate from "../../../utils/formDate";
import MediumTitle from "../../../components/titles/MediumTitle";

export default function PenaltyRewardMainScreen() {
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const fetchUserId = async () => {
      const userId = await AsyncStorage.getItem("userId");
      setUserId(userId);
    };
    fetchUserId();
  }, []);

  const { logs, loading, error } = useFetchUserScoreLogs(userId);

  const groupedLogs = logs.reduce((groups, log) => {
    const date = formatDate(log.date);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push({
      ...log,
      name: log.scoreType.name,
      scores: log.scoreType.scores,
      detail: log.detail
    });
    return groups;
  }, {});

  const groupedLogsArray = Object.entries(groupedLogs)
    .map(([date, logs]) => ({
      date,
      logs: logs.sort((a, b) => new Date(b.date) - new Date(a.date))
    }))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const renderGroup = ({ item }) => (
    <View style={{ marginBottom: spacing.vertical28 }}>
      <SmallText
        text={item.date}
        color={colors.gray}
        style={{ marginBottom: spacing.vertical12, marginLeft: spacing.horizontal21 }}
        textAlign="left"      
        marginBottom={spacing.vertical20}
    />
      <View style={{ gap: spacing.vertical12 }}>
        {item.logs.map((log) => (
          <RewardPenaltyCard 
            isUser={true}
            key={log.id} 
            item={{
              name: log.name,
              scores: log.scores,
              detail: log.detail
            }} 
          />
        ))}
      </View>
    </View>
  );

  return (
    <MainPage header={<PageHeader title="Ödül/Ceza" />}>
      <MediumTitle title="Log"  
        color={colors.lightBlack}
        marginTop={spacing.verticalXLarge}
        lineHeight={spacing.verticalXLarge}
    />
      <View style={{ flex: 1 }}>
        <FlatList
          data={groupedLogsArray}
          style={{ marginTop: spacing.vertical28 }}
          contentContainerStyle={{
            paddingBottom: spacing.vertical28,
          }}
          keyExtractor={(item) => item.date}
          renderItem={renderGroup}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </MainPage>
  );
}
