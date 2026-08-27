import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "../contexts/ThemeContext";
import { useData, todayStr } from "../contexts/DataContext";
import { CBSE_CURRICULUM } from "../../data/preloadedCurriculum";
import { recognizeTextFromNativeImage } from "../lib/ocr";

const emptyForm = { date: "", cls: "", subject: "", topic: "", notes: "", hw: false, test: false };

export default function LessonFormModal({ visible, onClose, editingId, editData }) {
  const { colors, dark } = useTheme();
  const { addLesson, updateLesson } = useData();

  const [form, setForm] = useState(emptyForm);
  const [showCurriculum, setShowCurriculum] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState("Grade 6");
  const [selectedSubject, setSelectedSubject] = useState("Science");
  const [isScanning, setIsScanning] = useState(null); // 'topic' | 'notes' | null

  useEffect(() => {
    if (visible) {
      if (editData) {
        setForm({
          date: editData.date,
          cls: editData.cls,
          subject: editData.subject,
          topic: editData.topic,
          notes: editData.notes || "",
          hw: !!editData.hw,
          test: !!editData.test,
        });
      } else {
        setForm({ ...emptyForm, date: todayStr() });
      }
      setShowCurriculum(false);
      setIsScanning(null);
    }
  }, [visible, editData]);

  // Native Camera Scan for Topic or Notes
  const handleLaunchCamera = async (targetField) => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Camera Permission", "Please allow camera access to scan textbook topics and notes.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        setIsScanning(targetField);

        const extracted = await recognizeTextFromNativeImage(asset.base64, "image/jpeg", targetField);

        if (targetField === "topic") {
          setForm((prev) => ({ ...prev, topic: extracted }));
        } else {
          setForm((prev) => ({
            ...prev,
            notes: prev.notes ? `${prev.notes}\n${extracted}` : extracted,
          }));
        }
      }
    } catch (err) {
      Alert.alert("Scan Error", err.message || "Could not read text from photo. Please take a clear, well-lit photo of the book.");
    } finally {
      setIsScanning(null);
    }
  };

  const handleSave = () => {
    if (!form.date || !form.cls.trim() || !form.subject.trim() || !form.topic.trim()) {
      Alert.alert("Missing Fields", "Please enter Class, Subject, and Topic.");
      return;
    }

    if (editingId) {
      updateLesson(editingId, form);
    } else {
      addLesson(form);
    }
    onClose();
  };

  const curriculumTopics = CBSE_CURRICULUM[selectedGrade]?.[selectedSubject] || [];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
          {/* Drag handle bar */}
          <View style={styles.handleBar} />

          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {editingId ? "Edit Lesson Record" : "Log a Lesson"}
            </Text>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.cardSecondary }]}>
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
            {isScanning ? (
              <View style={[styles.scanIndicator, { backgroundColor: colors.primaryLight }]}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.scanText, { color: colors.primaryText }]}>
                  Reading text from book camera...
                </Text>
              </View>
            ) : null}

            {/* Date */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>Date (YYYY-MM-DD)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              value={form.date}
              onChangeText={(text) => setForm({ ...form, date: text })}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textMuted}
            />

            {/* Class */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>Class / Section</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              value={form.cls}
              onChangeText={(text) => setForm({ ...form, cls: text })}
              placeholder="e.g. Grade 6 - A"
              placeholderTextColor={colors.textMuted}
            />

            {/* Subject */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>Subject</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              value={form.subject}
              onChangeText={(text) => setForm({ ...form, subject: text })}
              placeholder="e.g. Science"
              placeholderTextColor={colors.textMuted}
            />

            {/* Topic with Native Camera button */}
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Topic Taught</Text>
              <TouchableOpacity onPress={() => setShowCurriculum(!showCurriculum)} activeOpacity={0.7}>
                <Text style={[styles.linkText, { color: colors.primary }]}>
                  {showCurriculum ? "Type manually" : "Pick from CBSE ▾"}
                </Text>
              </TouchableOpacity>
            </View>

            {showCurriculum ? (
              <View style={[styles.curriculumBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
                  {Object.keys(CBSE_CURRICULUM).map((g) => (
                    <TouchableOpacity
                      key={g}
                      onPress={() => setSelectedGrade(g)}
                      style={[
                        styles.chip,
                        { backgroundColor: selectedGrade === g ? colors.primary : colors.card, borderColor: colors.border, borderWidth: 1 },
                      ]}
                    >
                      <Text style={{ color: selectedGrade === g ? "#FFF" : colors.text, fontSize: 12, fontWeight: "600" }}>{g}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <ScrollView style={{ maxHeight: 150 }}>
                  {curriculumTopics.map((t, idx) => (
                    <TouchableOpacity
                      key={idx}
                      onPress={() => {
                        setForm({ ...form, topic: t });
                        setShowCurriculum(false);
                      }}
                      style={[styles.topicOption, { borderBottomColor: colors.border }]}
                    >
                      <Text style={{ color: colors.text, fontSize: 13 }}>{idx + 1}. {t}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            ) : (
              <View style={styles.inputWithCamera}>
                <TextInput
                  style={[styles.input, styles.inputFlex, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                  value={form.topic}
                  onChangeText={(text) => setForm({ ...form, topic: text })}
                  placeholder="e.g. Photosynthesis or tap camera"
                  placeholderTextColor={colors.textMuted}
                />
                <TouchableOpacity
                  onPress={() => handleLaunchCamera("topic")}
                  style={[styles.cameraBtn, { backgroundColor: colors.primary }]}
                  activeOpacity={0.8}
                  accessibilityLabel="Scan topic with camera"
                >
                  <Ionicons name="camera" size={17} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            )}

            {/* Notes with Native Camera button */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>Notes (optional)</Text>
            <View style={styles.inputWithCamera}>
              <TextInput
                style={[styles.input, styles.textarea, styles.inputFlex, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                value={form.notes}
                onChangeText={(text) => setForm({ ...form, notes: text })}
                placeholder="Key concepts or scan directly from book..."
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={3}
              />
              <TouchableOpacity
                onPress={() => handleLaunchCamera("notes")}
                style={[styles.cameraBtnTop, { backgroundColor: colors.primary }]}
                activeOpacity={0.8}
                accessibilityLabel="Scan notes with camera"
              >
                <Ionicons name="camera" size={17} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Switches */}
            <View style={[styles.switchCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <View style={styles.switchItem}>
                <Switch
                  value={form.hw}
                  onValueChange={(val) => setForm({ ...form, hw: val })}
                  thumbColor={form.hw ? colors.primary : "#CCC"}
                  trackColor={{ true: colors.primaryLight, false: colors.border }}
                />
                <Text style={[styles.switchLabel, { color: colors.text }]}>Homework Given</Text>
              </View>
              <View style={styles.switchItem}>
                <Switch
                  value={form.test}
                  onValueChange={(val) => setForm({ ...form, test: val })}
                  thumbColor={form.test ? colors.danger : "#CCC"}
                  trackColor={{ true: colors.roseLight, false: colors.border }}
                />
                <Text style={[styles.switchLabel, { color: colors.text }]}>Test Conducted</Text>
              </View>
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.footerBtns}>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.btn, styles.cancelBtn, { borderColor: colors.border, backgroundColor: colors.cardSecondary }]}
              activeOpacity={0.7}
            >
              <Text style={{ color: colors.textSecondary, fontWeight: "700" }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.btn, { backgroundColor: colors.primary }]}
              activeOpacity={0.85}
            >
              <Text style={{ color: "#FFFFFF", fontWeight: "800", fontSize: 14 }}>
                {editingId ? "Save Changes" : "Add to Register"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
  },
  modalCard: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 12,
    maxHeight: "88%",
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(148, 163, 184, 0.4)",
    alignSelf: "center",
    marginBottom: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  formScroll: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 5,
    marginTop: 12,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 5,
  },
  linkText: {
    fontSize: 12,
    fontWeight: "700",
  },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    outlineStyle: "none",
    outlineWidth: 0,
  },
  inputWithCamera: {
    position: "relative",
    justifyContent: "center",
  },
  inputFlex: {
    paddingRight: 48,
  },
  cameraBtn: {
    position: "absolute",
    right: 8,
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraBtnTop: {
    position: "absolute",
    right: 8,
    top: 8,
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  textarea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  scanIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
  },
  scanText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  curriculumBox: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 10,
  },
  chipRow: {
    flexDirection: "row",
    marginBottom: 10,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 6,
  },
  topicOption: {
    paddingVertical: 10,
    borderBottomWidth: 0.5,
  },
  switchCard: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 14,
    marginBottom: 8,
    padding: 10,
    borderRadius: 16,
    borderWidth: 1,
  },
  switchItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  switchLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  footerBtns: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  btn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtn: {
    borderWidth: 1,
  },
});
