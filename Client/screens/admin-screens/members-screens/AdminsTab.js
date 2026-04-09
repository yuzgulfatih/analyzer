import { View, FlatList } from "react-native";
import { spacing } from "../../../styles/theme/spacing";
import UserCard from "../../../components/cards/UserCard";
import { useState, useEffect, useCallback } from "react";
import useFetchGetAdminsByFactoryIdAndOrderByOverallScore from "../../../hooks/useFetchGetAdminsByFactoryIdAndOrderByOverallScore";
import useFetchAdminsByFactoryId from "../../../hooks/useFetchAdminsByFactoryId";
import useFetchGetAdminsByFactoryIdAndOrderByUsername from "../../../hooks/useFetchGetAdminsByFactoryIdAndOrderByUsername";

export default function AdminsTab({ orderType }) {
  const [admins, setAdmins] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const { admins: overallScore, loading: loadingOverallScore } =
    useFetchGetAdminsByFactoryIdAndOrderByOverallScore(orderType, refreshKey);
  const { admins: username, loading: loadingUsername } =
    useFetchGetAdminsByFactoryIdAndOrderByUsername(orderType, refreshKey);

  const { admins: normal, loading: loadingNormal } =
    useFetchAdminsByFactoryId(refreshKey);

  const refreshData = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    if (orderType === "rating" && !loadingOverallScore) {
      setAdmins(overallScore);
    } else if (orderType === "alphabetical" && !loadingUsername) {
      setAdmins(username);
    } else {
      setAdmins(normal);
    }
  }, [
    orderType,
    overallScore,
    username,
    normal,
    loadingOverallScore,
    loadingNormal,
    refreshKey
  ]);

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={admins}
        style={{ marginTop: spacing.verticalXLarge }}
        contentContainerStyle={{
          paddingBottom: 150,
        }}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <UserCard 
            item={item} 
            onDeleteSuccess={refreshData}
          />
        )}
        ItemSeparatorComponent={() => (
          <View style={{ height: spacing.vertical12 }} />
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
