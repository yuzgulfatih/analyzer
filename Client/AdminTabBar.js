import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StyleSheet, Text, View, StatusBar } from "react-native";
import { BottomBarQR, History, AddUserIcon } from "./Icons";
import FormDetailsScreen from "./screens/admin-screens/FormDetailsScreen";
import CreateForm from "./screens/admin-screens/CreateForm";
import CreateUser from "./screens/admin-screens/CreateUser";
import LogoutButton from "./components/buttons/LogoutButton";
import AssignScoresScreen from "./screens/admin-screens/AssignScoresScreen";
import ScoreTypeManager from "./screens/admin-screens/ScoreTypeManager";
import UsersScores from "./screens/admin-screens/UsersScores";
import ShowAnswers from "./screens/admin-screens/ShowAnswers";
import UpdateUserScreen from "./screens/admin-screens/UpdateUserScreen";
import MachineManagementScreen from "./screens/admin-screens/MachineManagerScreen";
const Tab = createBottomTabNavigator();

function Screens() {
  return (
    <>
      <Tab.Navigator
        screenOptions={{
          headerShown: true,
          tabBarStyle: styles.tabBarStyles,
          headerRight: LogoutButton,
          headerStyle: {
            backgroundColor: "#3B3B3B", // Başlık çubuğunun arka plan rengi
          },
          headerTintColor: "#FDB623", // Başlık metni rengi
          headerTitleStyle: {
            fontWeight: "bold", // Başlık yazısını kalın yapar
          },
        }}
      >
        <Tab.Screen
          name="CreateForm"
          component={CreateForm}
          options={{
            tabBarIcon: ({ focused }) => (
              <BottomBarQR color={focused ? "#FDB623" : "white"} />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={{ color: focused ? "#FDB623" : "white", fontSize: 10 }}
              >
                Create Form
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="ScoreTypeManager"
          component={ScoreTypeManager}
          options={{
            tabBarIcon: ({ focused }) => (
              <BottomBarQR color={focused ? "#FDB623" : "white"} />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={{ color: focused ? "#FDB623" : "white", fontSize: 10 }}
              >
                STM
              </Text>
            ),
          }}
        />
        <Tab.Screen
          name="List"
          component={FormDetailsScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <History color={focused ? "#FDB623" : "white"} />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={{ color: focused ? "#FDB623" : "white", fontSize: 10 }}
              >
                List
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="CreateUser"
          component={CreateUser}
          options={{
            tabBarIcon: ({ focused }) => (
              <AddUserIcon color={focused ? "#FDB623" : "white"} />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={{ color: focused ? "#FDB623" : "white", fontSize: 10 }}
              >
                Create User
              </Text>
            ),
          }}
        />
        <Tab.Screen
          name="ShowAnswers"
          component={ShowAnswers}
          options={{
            tabBarIcon: ({ focused }) => (
              <AddUserIcon color={focused ? "#FDB623" : "white"} />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={{ color: focused ? "#FDB623" : "white", fontSize: 10 }}
              >
                ShowAnswers
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="AssignScoresScreen"
          component={AssignScoresScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <AddUserIcon color={focused ? "#FDB623" : "white"} />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={{ color: focused ? "#FDB623" : "white", fontSize: 10 }}
              >
                Score
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="UsersScores"
          component={UsersScores}
          options={{
            tabBarIcon: ({ focused }) => (
              <AddUserIcon color={focused ? "#FDB623" : "white"} />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={{ color: focused ? "#FDB623" : "white", fontSize: 10 }}
              >
                UsersScores
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="UpdateUser"
          component={UpdateUserScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <AddUserIcon color={focused ? "#FDB623" : "white"} />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={{ color: focused ? "#FDB623" : "white", fontSize: 10 }}
              >
                UpdateUser
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="MachineManagement"
          component={MachineManagementScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <AddUserIcon color={focused ? "#FDB623" : "white"} />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={{ color: focused ? "#FDB623" : "white", fontSize: 10 }}
              >
                MachineManagement
              </Text>
            ),
          }}
        />
      </Tab.Navigator>
      <StatusBar barStyle="light-content" />
    </>
  );
}

export default Screens;

const styles = StyleSheet.create({
  tabBarStyles: {
    backgroundColor: "#333333",
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
  },
});
