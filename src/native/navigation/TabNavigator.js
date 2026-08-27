import React from "react";
import { View, StyleSheet, Platform } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";

import RegisterScreen from "../screens/RegisterScreen";
import TimetableScreen from "../screens/TimetableScreen";
import SyllabusScreen from "../screens/SyllabusScreen";
import DashboardScreen from "../screens/DashboardScreen";

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  const { colors, dark } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: {
          backgroundColor: colors.tabBarBg,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: Platform.OS === "ios" ? 88 : 68,
          paddingBottom: Platform.OS === "ios" ? 28 : 8,
          paddingTop: 6,
          elevation: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: dark ? 0.3 : 0.06,
          shadowRadius: 6,
        },
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "700",
          marginBottom: 4,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === "Register") {
            iconName = focused ? "book" : "book-outline";
          } else if (route.name === "Timetable") {
            iconName = focused ? "calendar" : "calendar-outline";
          } else if (route.name === "Syllabus") {
            iconName = focused ? "ribbon" : "ribbon-outline";
          } else if (route.name === "Dashboard") {
            iconName = focused ? "stats-chart" : "stats-chart-outline";
          }

          return (
            <View
              style={[
                styles.iconWrapper,
                focused && {
                  backgroundColor: colors.primaryLight,
                },
              ]}
            >
              <Ionicons name={iconName} size={20} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Register" component={RegisterScreen} options={{ tabBarLabel: "Register" }} />
      <Tab.Screen name="Timetable" component={TimetableScreen} options={{ tabBarLabel: "Timetable" }} />
      <Tab.Screen name="Syllabus" component={SyllabusScreen} options={{ tabBarLabel: "Syllabus" }} />
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ tabBarLabel: "Analytics" }} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconWrapper: {
    paddingHorizontal: 12,
    paddingVertical: 2,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
