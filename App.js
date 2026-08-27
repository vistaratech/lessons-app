import React from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ThemeProvider, useTheme } from "./src/native/contexts/ThemeContext";
import { AuthProvider, useAuth } from "./src/native/contexts/AuthContext";
import { DataProvider } from "./src/native/contexts/DataContext";
import TabNavigator from "./src/native/navigation/TabNavigator";
import AuthScreen from "./src/native/screens/AuthScreen";

function MainApp() {
  const { dark, colors } = useTheme();
  const { currentUser, loadingAuth } = useAuth();

  if (loadingAuth) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!currentUser) {
    return <AuthScreen />;
  }

  return (
    <NavigationContainer>
      <StatusBar style={dark ? "light" : "light"} />
      <TabNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <MainApp />
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
