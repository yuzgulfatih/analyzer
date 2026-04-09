import { View, FlatList } from "react-native";
import { useEffect, useState, useCallback } from "react";
import { spacing } from "../../../styles/theme/spacing";
import UserCard from "../../../components/cards/UserCard";
import useFetchGetUsersByFactoryIdAndOrderByOverallScore from "../../../hooks/useFetchGetUsersByFactoryIdAndOrderByOverallScore";
import useFetchUsersByFactoryId from "../../../hooks/useFetchUsersByFactoryId";
import useFetchGetUsersByFactoryIdAndOrderByUsername from "../../../hooks/useFetchGetUsersByFactoryIdAndOrderByUsername";

export default function UsersTab({ orderType }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const { users: overallScore, loading: loadingOverallScore } =
    useFetchGetUsersByFactoryIdAndOrderByOverallScore(orderType, refreshKey);
  const { users: username, loading: loadingUsername } =
    useFetchGetUsersByFactoryIdAndOrderByUsername(orderType, refreshKey);

  const { users: normal, loading: loadingNormal } = useFetchUsersByFactoryId(refreshKey);

  const refreshData = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    if (orderType === "rating" && !loadingOverallScore) {
      setUsers(overallScore);
    } else if (orderType === "alphabetical" && !loadingUsername) {
      setUsers(username);
    } else {
      setUsers(normal);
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

  const handleUserPress = (user) => {
    setSelectedUser(selectedUser?.id === user.id ? null : user);
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={users}
        style={{ marginTop: spacing.verticalXLarge }}
        contentContainerStyle={{
          paddingBottom: 150,
        }}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <UserCard
            item={item}
            isSelected={selectedUser?.id === item.id}
            onPress={() => handleUserPress(item)}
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
