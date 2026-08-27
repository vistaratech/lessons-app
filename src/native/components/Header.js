import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, Alert, Platform, Animated } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import { Ionicons } from "@expo/vector-icons";

export default function Header({ title, subtitle, statBadge, rightAction, scrollY }) {
  const insets = useSafeAreaInsets();
  const { dark, toggleTheme, colors } = useTheme();
  const auth = useAuth() || {};
  const currentUser = auth.currentUser;
  const logout = auth.logout || (() => {});

  const dynamicPaddingTop = Platform.OS === "web" ? 24 : Math.max(insets.top + 10, 48);

  // Animated interpolations if scrollY is passed
  const badgeOpacity = scrollY
    ? scrollY.interpolate({
        inputRange: [0, 50],
        outputRange: [1, 0],
        extrapolate: "clamp",
      })
    : 1;

  const badgeHeight = scrollY
    ? scrollY.interpolate({
        inputRange: [0, 50],
        outputRange: [30, 0],
        extrapolate: "clamp",
      })
    : 30;

  const titleScale = scrollY
    ? scrollY.interpolate({
        inputRange: [0, 80],
        outputRange: [1, 0.92],
        extrapolate: "clamp",
      })
    : 1;

  const handleConfirmLogout = () => {
    if (Platform.OS === "web") {
      const isConfirmed = typeof window !== "undefined" && window.confirm
        ? window.confirm(`Are you sure you want to sign out, ${currentUser?.name || "Teacher"}?`)
        : true;
      if (isConfirmed) {
        logout();
      }
    } else {
      Alert.alert(
        "Sign Out",
        `Are you sure you want to sign out, ${currentUser?.name || "Teacher"}?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Sign Out", style: "destructive", onPress: () => logout() },
        ]
      );
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: colors.headerGradStart,
          paddingTop: dynamicPaddingTop,
        },
      ]}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.headerGradStart} translucent />

      {/* Top action row */}
      <View style={styles.topRow}>
        <View style={styles.greetingBox}>
          <View style={styles.greetingBadge}>
            <Ionicons name="school-outline" size={13} color="#A7F3D0" />
            <Text style={styles.greeting}>
              {currentUser?.name ? `WELCOME, ${currentUser.name.toUpperCase()}` : "TEACHER'S DESK"}
            </Text>
          </View>

          <Animated.View style={{ transform: [{ scale: titleScale }] }}>
            <Text style={styles.title}>{title}</Text>
          </Animated.View>

          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity onPress={toggleTheme} style={styles.iconBtn} activeOpacity={0.7} accessibilityLabel="Toggle Theme">
            <Ionicons name={dark ? "sunny" : "moon"} size={18} color="#FFFFFF" />
          </TouchableOpacity>
          
          {currentUser ? (
            <TouchableOpacity onPress={handleConfirmLogout} style={styles.iconBtn} activeOpacity={0.7} accessibilityLabel="Sign Out">
              <Ionicons name="log-out-outline" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          ) : null}

          {rightAction}
        </View>
      </View>

      {/* Stats / info pill with smooth collapse on scroll */}
      {statBadge ? (
        <Animated.View
          style={[
            styles.badgeContainer,
            {
              opacity: badgeOpacity,
              maxHeight: badgeHeight,
              overflow: "hidden",
            },
          ]}
        >
          <View style={styles.badgePill}>
            <Ionicons name="sparkles" size={13} color="#FEF08A" />
            <Text style={styles.badgeText}>{statBadge}</Text>
          </View>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    elevation: 8,
    shadowColor: "#047857",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  greetingBox: {
    flex: 1,
  },
  greetingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 2,
  },
  greeting: {
    fontSize: 11,
    fontWeight: "800",
    color: "#A7F3D0",
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.85)",
    marginTop: 2,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },
  badgeContainer: {
    marginTop: 12,
    flexDirection: "row",
  },
  badgePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
});
