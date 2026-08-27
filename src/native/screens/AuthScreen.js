import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { colors, dark } = useTheme();
  const { login, register, loginDemo } = useAuth();

  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [school, setSchool] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    Keyboard.dismiss();
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing Details", "Please enter your Email and Password.");
      return;
    }

    if (mode === "register" && !name.trim()) {
      Alert.alert("Missing Details", "Please enter your Full Name.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register({ name, email, password, school });
      }
    } catch (err) {
      Alert.alert("Authentication Notice", err.message || "Could not complete sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    Keyboard.dismiss();
    setLoading(true);
    try {
      await loginDemo();
    } catch (e) {
      console.warn("Demo login error:", e);
    } finally {
      setLoading(false);
    }
  };

  const headerPaddingTop = Platform.OS === "web" ? 36 : Math.max(insets.top + 16, 52);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: dark ? "#090D16" : "#F8FAFC" }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <StatusBar barStyle="light-content" backgroundColor="#047857" translucent />

      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ flex: 1 }}>
          {/* Decorative Background Curved Gradient Hero Header */}
          <View style={[styles.heroHeader, { paddingTop: headerPaddingTop }]}>
            <View style={styles.heroBadge}>
              <Ionicons name="sparkles" size={12} color="#FEF08A" />
              <Text style={styles.heroBadgeText}>AI TEACHER ASSISTANT</Text>
            </View>

            <Text style={styles.heroTitle}>Lesson Register</Text>
            <Text style={styles.heroSubtitle}>Cloud sync, Camera OCR & Syllabus Tracker</Text>
          </View>

          {/* Main Floating Auth Card */}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={true}
          >
            <View
              style={[
                styles.authCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  shadowColor: colors.shadow,
                },
              ]}
            >
              {/* Modern Segmented Pill Switcher */}
              <View style={[styles.pillContainer, { backgroundColor: dark ? "#1E293B" : "#F1F5F9" }]}>
                <TouchableOpacity
                  onPress={() => {
                    Keyboard.dismiss();
                    setMode("login");
                  }}
                  style={[
                    styles.pillTab,
                    mode === "login" && [
                      styles.activePillTab,
                      { backgroundColor: colors.primary, shadowColor: colors.primary },
                    ],
                  ]}
                  activeOpacity={0.85}
                >
                  <Ionicons
                    name="log-in-outline"
                    size={16}
                    color={mode === "login" ? "#FFFFFF" : colors.textMuted}
                  />
                  <Text style={[styles.pillText, { color: mode === "login" ? "#FFFFFF" : colors.textMuted }]}>
                    Sign In
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    Keyboard.dismiss();
                    setMode("register");
                  }}
                  style={[
                    styles.pillTab,
                    mode === "register" && [
                      styles.activePillTab,
                      { backgroundColor: colors.primary, shadowColor: colors.primary },
                    ],
                  ]}
                  activeOpacity={0.85}
                >
                  <Ionicons
                    name="person-add-outline"
                    size={16}
                    color={mode === "register" ? "#FFFFFF" : colors.textMuted}
                  />
                  <Text style={[styles.pillText, { color: mode === "register" ? "#FFFFFF" : colors.textMuted }]}>
                    New Account
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Form Input Fields */}
              {mode === "register" ? (
                <View style={styles.fieldBox}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Full Name</Text>
                  <View
                    style={[
                      styles.inputBox,
                      { backgroundColor: colors.background, borderColor: colors.border },
                    ]}
                  >
                    <View style={[styles.inputIconBg, { backgroundColor: colors.primaryLight }]}>
                      <Ionicons name="person" size={16} color={colors.primary} />
                    </View>
                    <TextInput
                      style={[styles.textInput, { color: colors.text }]}
                      placeholder="e.g. Dr. Ananya Sharma"
                      placeholderTextColor={colors.textMuted}
                      value={name}
                      onChangeText={setName}
                      returnKeyType="next"
                      underlineColorAndroid="transparent"
                    />
                  </View>
                </View>
              ) : null}

              <View style={styles.fieldBox}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Email Address</Text>
                <View
                  style={[
                    styles.inputBox,
                    { backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                >
                  <View style={[styles.inputIconBg, { backgroundColor: colors.indigoLight }]}>
                    <Ionicons name="mail" size={16} color={colors.indigo} />
                  </View>
                  <TextInput
                    style={[styles.textInput, { color: colors.text }]}
                    placeholder="teacher@school.edu"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                    returnKeyType="next"
                    underlineColorAndroid="transparent"
                  />
                </View>
              </View>

              {mode === "register" ? (
                <View style={styles.fieldBox}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                    School / Institution (Optional)
                  </Text>
                  <View
                    style={[
                      styles.inputBox,
                      { backgroundColor: colors.background, borderColor: colors.border },
                    ]}
                  >
                    <View style={[styles.inputIconBg, { backgroundColor: colors.accentLight }]}>
                      <Ionicons name="business" size={16} color={colors.accent} />
                    </View>
                    <TextInput
                      style={[styles.textInput, { color: colors.text }]}
                      placeholder="e.g. Delhi Public School"
                      placeholderTextColor={colors.textMuted}
                      value={school}
                      onChangeText={setSchool}
                      returnKeyType="next"
                      underlineColorAndroid="transparent"
                    />
                  </View>
                </View>
              ) : null}

              <View style={styles.fieldBox}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Password</Text>
                <View
                  style={[
                    styles.inputBox,
                    { backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                >
                  <View style={[styles.inputIconBg, { backgroundColor: colors.roseLight }]}>
                    <Ionicons name="lock-closed" size={16} color={colors.rose} />
                  </View>
                  <TextInput
                    style={[styles.textInput, { color: colors.text }]}
                    placeholder="••••••••"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                    underlineColorAndroid="transparent"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Ionicons
                      name={showPassword ? "eye-off" : "eye"}
                      size={18}
                      color={colors.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Main Submit Action Button */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={loading}
                style={[styles.primarySubmitBtn, { backgroundColor: colors.primary }]}
                activeOpacity={0.88}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <View style={styles.btnRow}>
                    <Text style={styles.primarySubmitText}>
                      {mode === "login" ? "Sign In to Register" : "Create Teacher Account"}
                    </Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                  </View>
                )}
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.dividerBox}>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                <Text style={[styles.dividerLabel, { color: colors.textMuted }]}>OR</Text>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              </View>

              {/* Quick Instant Demo Account Pill */}
              <TouchableOpacity
                onPress={handleDemoLogin}
                disabled={loading}
                style={[
                  styles.demoPillBtn,
                  {
                    backgroundColor: colors.primaryLight,
                    borderColor: colors.primary,
                  },
                ]}
                activeOpacity={0.8}
              >
                <Ionicons name="sparkles" size={18} color={colors.primaryText} />
                <Text style={[styles.demoPillText, { color: colors.primaryText }]}>
                  Try Instant Demo Account
                </Text>
              </TouchableOpacity>
            </View>

            {/* Feature Highlights Row */}
            <View style={styles.featureRow}>
              <View style={[styles.featureTag, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="camera" size={13} color={colors.primary} />
                <Text style={[styles.featureText, { color: colors.textSecondary }]}>Camera OCR</Text>
              </View>
              <View style={[styles.featureTag, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="cloud-upload" size={13} color={colors.indigo} />
                <Text style={[styles.featureText, { color: colors.textSecondary }]}>Neon Cloud Sync</Text>
              </View>
              <View style={[styles.featureTag, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="ribbon" size={13} color={colors.accent} />
                <Text style={[styles.featureText, { color: colors.textSecondary }]}>CBSE Tracker</Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroHeader: {
    backgroundColor: "#047857",
    paddingBottom: 38,
    paddingHorizontal: 24,
    alignItems: "center",
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
    marginBottom: 10,
  },
  heroBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 0.4,
  },
  heroSubtitle: {
    fontSize: 13,
    color: "#A7F3D0",
    marginTop: 3,
    fontWeight: "500",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 140,
  },
  authCard: {
    borderRadius: 28,
    borderWidth: 1,
    padding: 22,
    marginTop: -22,
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },
  pillContainer: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 20,
    marginBottom: 20,
  },
  pillTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 16,
  },
  activePillTab: {
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  pillText: {
    fontSize: 13,
    fontWeight: "800",
  },
  fieldBox: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 10,
    height: 50,
  },
  inputIconBg: {
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    height: "100%",
    outlineStyle: "none",
    paddingVertical: 0,
    borderWidth: 0,
  },
  eyeBtn: {
    padding: 6,
  },
  primarySubmitBtn: {
    paddingVertical: 15,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    elevation: 4,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  btnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  primarySubmitText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  dividerBox: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 18,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerLabel: {
    fontSize: 11,
    fontWeight: "800",
  },
  demoPillBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 20,
    borderWidth: 1,
  },
  demoPillText: {
    fontSize: 13,
    fontWeight: "800",
  },
  featureRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 18,
  },
  featureTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  featureText: {
    fontSize: 11,
    fontWeight: "700",
  },
});
