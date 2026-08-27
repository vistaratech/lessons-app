import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, subjectColors } from "../contexts/ThemeContext";
import { useData } from "../contexts/DataContext";
import Header from "../components/Header";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function TimetableScreen() {
  const { colors, dark } = useTheme();
  const { timetable, addSlot, deleteSlot } = useData();

  const [modalVisible, setModalVisible] = useState(false);
  const [day, setDay] = useState("Monday");
  const [cls, setCls] = useState("");
  const [subject, setSubject] = useState("");

  const handleSaveSlot = () => {
    if (!cls.trim() || !subject.trim()) {
      Alert.alert("Missing Fields", "Please enter Class and Subject.");
      return;
    }
    addSlot({ day, cls: cls.trim(), subject: subject.trim() });
    setCls("");
    setSubject("");
    setModalVisible(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Weekly Schedule"
        subtitle="Timetable & Routine"
        statBadge={`${timetable.length} Class Slots`}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {DAYS.map((d) => {
          const slots = timetable.filter((s) => s.day === d);
          return (
            <View key={d} style={[styles.dayCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.dayHeader}>
                <Text style={[styles.dayTitle, { color: colors.text }]}>{d}</Text>
                <View style={[styles.slotCountBadge, { backgroundColor: colors.primaryLight }]}>
                  <Text style={[styles.slotCountText, { color: colors.primaryText }]}>
                    {slots.length} {slots.length === 1 ? "Class" : "Classes"}
                  </Text>
                </View>
              </View>

              <View style={styles.slotsGrid}>
                {slots.length === 0 ? (
                  <Text style={[styles.noSlot, { color: colors.textMuted }]}>No classes scheduled for {d}</Text>
                ) : (
                  slots.map((s) => {
                    const subStyle = subjectColors[s.subject] || subjectColors.Default;
                    return (
                      <View
                        key={s.id}
                        style={[
                          styles.slotPill,
                          {
                            backgroundColor: dark ? colors.cardSecondary : subStyle.bg,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <View style={[styles.subDot, { backgroundColor: subStyle.dot }]} />
                        <Text style={[styles.slotClass, { color: colors.text }]}>{s.cls}</Text>
                        <Text style={{ color: colors.textMuted }}>·</Text>
                        <Text style={[styles.slotSubject, { color: dark ? colors.textSecondary : subStyle.text }]}>
                          {s.subject}
                        </Text>
                        <TouchableOpacity onPress={() => deleteSlot(s.id)} style={styles.slotRemove}>
                          <Ionicons name="close-circle" size={15} color={colors.textMuted} />
                        </TouchableOpacity>
                      </View>
                    );
                  })
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Floating Add Slot Button */}
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        style={[styles.fab, { backgroundColor: colors.primary }]}
        activeOpacity={0.85}
        accessibilityLabel="Add slot"
      >
        <Ionicons name="add" size={30} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Modal to add slot */}
      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: colors.card }]}>
            <View style={styles.handleBar} />
            <Text style={[styles.modalHeading, { color: colors.text }]}>Add Timetable Slot</Text>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Day of Week</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayPicker}>
              {DAYS.map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setDay(d)}
                  style={[
                    styles.dayChip,
                    {
                      backgroundColor: day === d ? colors.primary : colors.cardSecondary,
                      borderColor: colors.border,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Text style={{ color: day === d ? "#FFF" : colors.text, fontSize: 12, fontWeight: "600" }}>{d}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Class / Section</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              value={cls}
              onChangeText={setCls}
              placeholder="e.g. Grade 7 - B"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>Subject</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              value={subject}
              onChangeText={setSubject}
              placeholder="e.g. Mathematics"
              placeholderTextColor={colors.textMuted}
            />

            <View style={styles.btnRow}>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={[styles.btn, styles.cancelBtn, { borderColor: colors.border, backgroundColor: colors.cardSecondary }]}
              >
                <Text style={{ color: colors.textSecondary, fontWeight: "700" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveSlot} style={[styles.btn, { backgroundColor: colors.primary }]}>
                <Text style={{ color: "#FFF", fontWeight: "800" }}>Add Slot</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 95,
  },
  dayCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  slotCountBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  slotCountText: {
    fontSize: 11,
    fontWeight: "700",
  },
  slotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  noSlot: {
    fontSize: 13,
    fontStyle: "italic",
    paddingVertical: 6,
  },
  slotPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  subDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  slotClass: {
    fontSize: 12,
    fontWeight: "800",
  },
  slotSubject: {
    fontSize: 12,
    fontWeight: "600",
  },
  slotRemove: {
    marginLeft: 4,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
  },
  modalBox: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingBottom: 28,
    paddingTop: 12,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(148, 163, 184, 0.4)",
    alignSelf: "center",
    marginBottom: 12,
  },
  modalHeading: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 5,
  },
  dayPicker: {
    flexDirection: "row",
    marginBottom: 8,
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
    marginRight: 6,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    outlineStyle: "none",
    outlineWidth: 0,
  },
  btnRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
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
