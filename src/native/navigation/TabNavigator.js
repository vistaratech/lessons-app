import React from "react";
import { View, StyleSheet, Platform } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";

import RegisterScreen from "../screens/RegisterScreen";
import TimetableScreen from "../screens/TimetableScreen";
import SyllabusScreen from "../screens/SyllabusScreen";
import DashboardScreen from "../screens/DashboardScreen";

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  const { colors, dark } = useTheme();
  const insets = useSafeAreaInsets();

  const bottomInset = Platform.OS === "ios" ? Math.max(insets.bottom, 20) : 6;
  const tabHeight = Platform.OS === "ios" ? 58 + bottomInset : 64;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: {
          backgroundColor: colors.tabBarBg,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: tabHeight,
          paddingBottom: bottomInset,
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
          marginTop: 2,
        },
        tabBarIcon: ({ focused, color }) => {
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
              style={{
                width: 44,
                height: 28,
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: focused ? colors.primaryLight : "transparent",
              }}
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
