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

  const bottomInset = Math.max(insets.bottom, Platform.OS === "ios" ? 20 : 10);
  const tabHeight = 60 + bottomInset;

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
          paddingTop: 8,
          elevation: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: dark ? 0.3 : 0.06,
          shadowRadius: 6,
        },
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarLabelStyle: {
          fontSize: 11,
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
    paddingVertical: 3,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
