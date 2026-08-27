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
  const { colors } = useTheme();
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
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.headerGradStart} translucent />

      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={true}
          >
            {/* Full Spacious Hero Banner */}
            <View style={[styles.headerBanner, { backgroundColor: colors.headerGradStart, paddingTop: headerPaddingTop }]}>
              <View style={styles.iconCircle}>
                <Ionicons name="school" size={32} color="#FFFFFF" />
              </View>
              <Text style={styles.appTitle}>Lesson Register</Text>
              <Text style={styles.appSubtitle}>Teacher's Cloud Workspace</Text>

              <View style={styles.heroFeatureRow}>
                <View style={styles.heroPill}>
                  <Ionicons name="cloud-done-outline" size={12} color="#A7F3D0" />
                  <Text style={styles.heroPillText}>Cloud Sync</Text>
                </View>
                <View style={styles.heroPill}>
                  <Ionicons name="camera-outline" size={12} color="#A7F3D0" />
                  <Text style={styles.heroPillText}>Book OCR</Text>
                </View>
                <View style={styles.heroPill}>
                  <Ionicons name="shield-checkmark-outline" size={12} color="#A7F3D0" />
                  <Text style={styles.heroPillText}>Secure</Text>
                </View>
              </View>
            </View>

            {/* Auth Form Card */}
            <View style={styles.formContainer}>
              <View style={[styles.authCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {/* Segmented Mode Switcher */}
                <View style={[styles.switcherContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <TouchableOpacity
                    onPress={() => {
                      Keyboard.dismiss();
                      setMode("login");
                    }}
                    style={[
                      styles.switcherTab,
                      mode === "login" && { backgroundColor: colors.primary, borderRadius: 12 },
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.switcherText, { color: mode === "login" ? "#FFFFFF" : colors.textMuted }]}>
                      Sign In
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      Keyboard.dismiss();
                      setMode("register");
                    }}
                    style={[
                      styles.switcherTab,
                      mode === "register" && { backgroundColor: colors.primary, borderRadius: 12 },
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.switcherText, { color: mode === "register" ? "#FFFFFF" : colors.textMuted }]}>
                      Create Account
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Form Fields */}
                {mode === "register" ? (
                  <View style={styles.fieldBox}>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>Full Name</Text>
                    <View style={[styles.inputRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                      <Ionicons name="person-outline" size={18} color={colors.textMuted} />
                      <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder="e.g. Dr. Ananya Sharma"
                        placeholderTextColor={colors.textMuted}
                        value={name}
                        onChangeText={setName}
                        returnKeyType="next"
                      />
                    </View>
                  </View>
                ) : null}

                <View style={styles.fieldBox}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>Email Address</Text>
                  <View style={[styles.inputRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                    <Ionicons name="mail-outline" size={18} color={colors.textMuted} />
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      placeholder="teacher@school.edu"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={email}
                      onChangeText={setEmail}
                      returnKeyType="next"
                    />
                  </View>
                </View>

                {mode === "register" ? (
                  <View style={styles.fieldBox}>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>School / Institution (Optional)</Text>
                    <View style={[styles.inputRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                      <Ionicons name="business-outline" size={18} color={colors.textMuted} />
                      <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder="e.g. Delhi Public School"
                        placeholderTextColor={colors.textMuted}
                        value={school}
                        onChangeText={setSchool}
                        returnKeyType="next"
                      />
                    </View>
                  </View>
                ) : null}

                <View style={styles.fieldBox}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>Password</Text>
                  <View style={[styles.inputRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                    <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textMuted}
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                      returnKeyType="done"
                      onSubmitEditing={handleSubmit}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color={colors.textMuted} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Main Submit Button */}
                <TouchableOpacity
                  onPress={handleSubmit}
                  disabled={loading}
                  style={[styles.submitBtn, { backgroundColor: colors.primary }]}
                  activeOpacity={0.85}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.submitBtnText}>
                      {mode === "login" ? "Sign In to Register" : "Create Teacher Account"}
                    </Text>
                  )}
                </TouchableOpacity>

                {/* Quick Demo Button */}
                <View style={styles.dividerRow}>
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />
                  <Text style={[styles.dividerText, { color: colors.textMuted }]}>OR</Text>
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />
                </View>

                <TouchableOpacity
                  onPress={handleDemoLogin}
                  disabled={loading}
                  style={[styles.demoBtn, { backgroundColor: colors.primaryLight }]}
                  activeOpacity={0.8}
                >
                  <Ionicons name="sparkles" size={16} color={colors.primaryText} />
                  <Text style={[styles.demoBtnText, { color: colors.primaryText }]}>
                    Try Instant Demo Account
                  </Text>
                </TouchableOpacity>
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
  scrollContent: {
    paddingBottom: 140,
  },
  headerBanner: {
    paddingBottom: 32,
    alignItems: "center",
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    paddingHorizontal: 20,
    elevation: 4,
    shadowColor: "#047857",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  appTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
  appSubtitle: {
    fontSize: 13,
    color: "#A7F3D0",
    marginTop: 3,
    fontWeight: "600",
  },
  heroFeatureRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  heroPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },
  heroPillText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  formContainer: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  authCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  switcherContainer: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 18,
  },
  switcherTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  switcherText: {
    fontSize: 13,
    fontWeight: "700",
  },
  fieldBox: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    height: "100%",
    outlineStyle: "none",
  },
  submitBtn: {
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    elevation: 3,
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 18,
    gap: 10,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: "700",
  },
  demoBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 18,
  },
  demoBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
});
