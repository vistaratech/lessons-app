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

export default function SyllabusScreen() {
  const { colors, dark } = useTheme();
  const { syllabus, lessons, addPlan, deletePlan } = useData();

  const [modalVisible, setModalVisible] = useState(false);
  const [cls, setCls] = useState("");
  const [subject, setSubject] = useState("");
  const [total, setTotal] = useState("15");

  const handleSavePlan = () => {
    const totalNum = parseInt(total, 10);
    if (!cls.trim() || !subject.trim() || isNaN(totalNum) || totalNum <= 0) {
      Alert.alert("Invalid Input", "Please enter valid Class, Subject, and Total topics count.");
      return;
    }

    addPlan({ cls: cls.trim(), subject: subject.trim(), total: totalNum });
    setCls("");
    setSubject("");
    setTotal("15");
    setModalVisible(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Syllabus Tracker"
        subtitle="Curriculum Completion"
        statBadge={`${syllabus.length} Subjects Tracked`}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {syllabus.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.emptyIconBg, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="ribbon-outline" size={36} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Subject Plans</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              Set up your syllabus targets to automatically track topics covered vs planned!
            </Text>
            <TouchableOpacity
              onPress={() => setModalVisible(true)}
              style={[styles.emptyAddBtn, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={styles.emptyAddBtnText}>Add Subject Plan</Text>
            </TouchableOpacity>
          </View>
        ) : (
          syllabus.map((p) => {
            const covered = lessons.filter(
              (l) => l.cls.toLowerCase() === p.cls.toLowerCase() && l.subject.toLowerCase() === p.subject.toLowerCase()
            ).length;
            const pct = Math.min(100, Math.round((covered / p.total) * 100));
            const subStyle = subjectColors[p.subject] || subjectColors.Default;

            return (
              <View
                key={p.id}
                style={[
                  styles.planCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    shadowColor: colors.shadow,
                  },
                ]}
              >
                <View style={styles.planHeader}>
                  <View style={styles.planBadgeRow}>
                    <View
                      style={[
                        styles.subjectPill,
                        { backgroundColor: dark ? colors.cardSecondary : subStyle.bg },
                      ]}
                    >
                      <View style={[styles.dot, { backgroundColor: subStyle.dot }]} />
                      <Text style={[styles.subjectText, { color: dark ? colors.text : subStyle.text }]}>
                        {p.subject}
                      </Text>
                    </View>
                    <View style={[styles.classPill, { backgroundColor: colors.primaryLight }]}>
                      <Text style={[styles.classText, { color: colors.primaryText }]}>{p.cls}</Text>
                    </View>
                  </View>

                  <TouchableOpacity onPress={() => deletePlan(p.id)} style={styles.delBtn} activeOpacity={0.6}>
                    <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  </TouchableOpacity>
                </View>

                {/* Progress metrics */}
                <View style={styles.metricsRow}>
                  <Text style={[styles.coveredText, { color: colors.textSecondary }]}>
                    <Text style={{ fontWeight: "800", color: colors.text, fontSize: 16 }}>{covered}</Text> of {p.total} topics
                  </Text>
                  <Text
                    style={[
                      styles.pctText,
                      { color: pct >= 80 ? colors.primary : pct >= 40 ? colors.accent : colors.danger },
                    ]}
                  >
                    {pct}%
                  </Text>
                </View>

                {/* Modern Progress Bar */}
                <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
                  <View
                    style={[
                      styles.progressBar,
                      {
                        backgroundColor: pct >= 80 ? colors.primary : pct >= 40 ? colors.accent : colors.danger,
                        width: `${pct}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Floating Add Plan Button */}
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        style={[styles.fab, { backgroundColor: colors.primary }]}
        activeOpacity={0.85}
        accessibilityLabel="Add plan"
      >
        <Ionicons name="add" size={30} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Add Plan Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: colors.card }]}>
            <View style={styles.handleBar} />
            <Text style={[styles.modalHeading, { color: colors.text }]}>Add Subject Plan</Text>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Class / Section</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              value={cls}
              onChangeText={setCls}
              placeholder="e.g. Grade 6 - A"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>Subject</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              value={subject}
              onChangeText={setSubject}
              placeholder="e.g. Science"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>Total Topics Planned</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              value={total}
              onChangeText={setTotal}
              keyboardType="number-pad"
              placeholder="e.g. 20"
              placeholderTextColor={colors.textMuted}
            />

            <View style={styles.btnRow}>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={[styles.btn, styles.cancelBtn, { borderColor: colors.border, backgroundColor: colors.cardSecondary }]}
              >
                <Text style={{ color: colors.textSecondary, fontWeight: "700" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSavePlan} style={[styles.btn, { backgroundColor: colors.primary }]}>
                <Text style={{ color: "#FFF", fontWeight: "800" }}>Add Plan</Text>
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
  emptyCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    marginTop: 20,
  },
  emptyIconBg: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    paddingHorizontal: 12,
  },
  emptyAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  emptyAddBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  planCard: {
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  planBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  subjectPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  subjectText: {
    fontSize: 13,
    fontWeight: "800",
  },
  classPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  classText: {
    fontSize: 11,
    fontWeight: "700",
  },
  delBtn: {
    padding: 4,
  },
  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 8,
  },
  coveredText: {
    fontSize: 13,
  },
  pctText: {
    fontSize: 18,
    fontWeight: "800",
  },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 5,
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
