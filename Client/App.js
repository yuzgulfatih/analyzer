import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { StatusBar, StyleSheet, View, ActivityIndicator } from "react-native";
import React, { useEffect, useState } from "react";
import Login from "./screens/Login";
import AdminTabBar from "./AdminTabBar";
import MembersScreen from "./screens/admin-screens/members-screens/MembersScreen";
import AdminMainScreen from "./screens/admin-screens/AdminMainScreen";
import Screens from "./Screens";
import AnswerQuestion from "./screens/AnswerQuestion";
import AnswerTheQuestionScreen from "./screens/user-screens/qr-screens/form-screens/AnswerTheQuestionScreen";
import ShiftManagement from "./screens/ShiftManagement";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActiveShiftProvider } from "./context/ActiveShiftContext";
import UserDetailScreen from "./screens/admin-screens/members-screens/UserDetailScreen";
import ManageUserScreen from "./screens/admin-screens/members-screens/ManageUserScreen";
import AddUserScreen from "./screens/admin-screens/members-screens/AddUserScreen";
import RewardPenaltyScreen from "./screens/admin-screens/reward-penalty-screens/RewardPenaltyScreen";
import MachineListScreen from "./screens/admin-screens/machine-management-screens/MachineListScreen";
import AddOrUpdateMachineScreen from "./screens/admin-screens/machine-management-screens/AddOrUpdateMachine";
import MachineDetailScreen from "./screens/admin-screens/machine-management-screens/MachineDetailScreen";
import MachinePerfScreen from "./screens/admin-screens/machine-management-screens/MachinePerfScreen";
import ManageRewardPenaltyScreen from "./screens/admin-screens/reward-penalty-screens/ManageRewardPenaltyScreen";
import AddRewardPenaltyScreen from "./screens/admin-screens/reward-penalty-screens/AddRewardPenaltyScreen";
import LogStream from "./screens/admin-screens/reward-penalty-screens/LogStreamScreen";
import LogStreamScreen from "./screens/admin-screens/reward-penalty-screens/LogStreamScreen";
import AssignScoreScreen from "./screens/admin-screens/reward-penalty-screens/AssignScoreScreen";
import AdminFormScreem from "./screens/admin-screens/admin-form-screens/AdminFormScreen";
import FormCreateScreen from "./screens/admin-screens/admin-form-screens/FormCreateScreen";
import SurveyDetailScreen from "./screens/admin-screens/admin-form-screens/SurveyDetailScreen";
import SurveyUserDetailScreen from "./screens/admin-screens/admin-form-screens/SurveyUserDetailScreen";
import UserQuestionDetail from "./screens/admin-screens/admin-form-screens/UserQuestionDetail";
import UpdateSurveyScreen from "./screens/admin-screens/admin-form-screens/UpdateSurveyScreen";
import UserMainScreen from "./screens/user-screens/UserMainScreen";
import QrMainScreen from "./screens/user-screens/qr-screens/QrMainScreen";
import PenaltyRewardMainScreen from "./screens/user-screens/penalty-reward-screens/PenaltyRewarMainScreen";
import AnalysisScreen from "./screens/admin-screens/AnalysisScreen";
import CustomerWasteDetailScreen from "./screens/admin-screens/CustomerWasteDetailScreen";
import { setAuthToken } from "./services/axiosClient";
const Stack = createStackNavigator();

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await AsyncStorage.getItem("userToken");
        const role = await AsyncStorage.getItem("userRole");
        // --- TOKEN'I BELLEĞE AL ---
        if (token) setAuthToken(token);
        // ---
        if (token && role) {
          if (role === "admin") {
            setInitialRoute("AdminTabBar");
          } else if (role === "user") {
            setInitialRoute("UserMainScreen");
          }
        } else {
          setInitialRoute("Login");
        }
      } catch (error) {
        console.error("Failed to load token and role from storage", error);
      } finally {
        setIsLoading(false);
      }
    };

    checkToken();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FDB623" />
      </View>
    );
  }

  return (
    <ActiveShiftProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName={initialRoute}>
          <Stack.Screen
            name="Login"
            component={Login}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="MembersScreen"
            component={MembersScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="AdminTabBar"
            component={AdminMainScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="UserDetailScreen"
            component={UserDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddUserScreen"
            component={AddUserScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ManageUserScreen"
            component={ManageUserScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ShiftManagement"
            component={ShiftManagement}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Screens"
            component={Screens}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="RewardPenaltyScreen"
            component={RewardPenaltyScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ManageRewardPenaltyScreen"
            component={ManageRewardPenaltyScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="MachineListScreen"
            component={MachineListScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddOrUpdateMachineScreen"
            component={AddOrUpdateMachineScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="MachineDetailScreen"
            component={MachineDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="MachinePerfScreen"
            component={MachinePerfScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AnswerQuestion"
            component={AnswerQuestion}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddRewardPenaltyScreen"
            component={AddRewardPenaltyScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="LogStreamScreen"
            component={LogStreamScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="AssignScoreScreen"
            component={AssignScoreScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="AdminFormScreen"
            component={AdminFormScreem}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="FormCreateScreen"
            component={FormCreateScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SurveyDetailScreen"
            component={SurveyDetailScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="SurveyUserDetailScreen"
            component={SurveyUserDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="UserQuestionDetail"
            component={UserQuestionDetail}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="UpdateSurveyScreen"
            component={UpdateSurveyScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="UserMainScreen"
            component={UserMainScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="QrMainScreen"
            component={QrMainScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AnswerTheQuestionScreen"
            component={AnswerTheQuestionScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="PenaltyRewarMainScreen"
            component={PenaltyRewardMainScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AnalysisScreen"
            component={AnalysisScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="CustomerWasteDetailScreen"
            component={CustomerWasteDetailScreen}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </ActiveShiftProvider>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FDB623",
  },
});
