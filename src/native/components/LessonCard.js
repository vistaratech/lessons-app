import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, subjectColors } from "../contexts/ThemeContext";

export default function LessonCard({ lesson, onEdit, onDelete }) {
  const { colors, dark } = useTheme();

  const subStyle = subjectColors[lesson.subject] || subjectColors.Default;
  const subBg = dark ? "rgba(255,255,255,0.06)" : subStyle.bg;
  const subTextColor = dark ? "#E2E8F0" : subStyle.text;

  // Format date display
  const d = new Date(lesson.date + "T00:00:00");
  const formattedDate = d.toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
  });

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.shadow,
        },
      ]}
    >
      {/* Top row: Subject pill + Class + Date + Actions */}
      <View style={styles.topRow}>
        <View style={styles.badgeRow}>
          <View style={[styles.subjectPill, { backgroundColor: subBg }]}>
            <View style={[styles.dot, { backgroundColor: subStyle.dot }]} />
            <Text style={[styles.subjectText, { color: subTextColor }]}>{lesson.subject}</Text>
          </View>

          <View style={[styles.classPill, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.classText, { color: colors.primaryText }]}>{lesson.cls}</Text>
          </View>

          {lesson.hw ? (
            <View style={[styles.tagPill, { backgroundColor: colors.accentLight }]}>
              <Text style={[styles.tagText, { color: colors.accentText }]}>HW</Text>
            </View>
          ) : null}

          {lesson.test ? (
            <View style={[styles.tagPill, { backgroundColor: colors.roseLight }]}>
              <Text style={[styles.tagText, { color: colors.roseText }]}>Test</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.rightActions}>
          <Text style={[styles.dateText, { color: colors.textMuted }]}>{formattedDate}</Text>
          <TouchableOpacity onPress={() => onEdit(lesson)} style={styles.actionIcon} activeOpacity={0.6}>
            <Ionicons name="create-outline" size={16} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onDelete(lesson.id)} style={styles.actionIcon} activeOpacity={0.6}>
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main topic */}
      <Text style={[styles.topicTitle, { color: colors.text }]}>{lesson.topic}</Text>

      {/* Optional notes */}
      {lesson.notes ? (
        <View style={[styles.notesContainer, { backgroundColor: colors.cardSecondary }]}>
          <Ionicons name="document-text-outline" size={13} color={colors.textMuted} style={{ marginTop: 2 }} />
          <Text style={[styles.notesText, { color: colors.textSecondary }]} numberOfLines={2}>
            {lesson.notes}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    flex: 1,
  },
  subjectPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  subjectText: {
    fontSize: 12,
    fontWeight: "700",
  },
  classPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  classText: {
    fontSize: 11,
    fontWeight: "700",
  },
  tagPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
  },
  tagText: {
    fontSize: 10,
    fontWeight: "800",
  },
  rightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateText: {
    fontSize: 11,
    fontWeight: "600",
    marginRight: 4,
  },
  actionIcon: {
    padding: 4,
  },
  topicTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 10,
    lineHeight: 22,
  },
  notesContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
  },
  notesText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
});
