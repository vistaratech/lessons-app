import React, { useMemo } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import { useData } from "../contexts/DataContext";
import Header from "../components/Header";

export default function DashboardScreen() {
  const { colors, dark } = useTheme();
  const { lessons, classes, subjects, syllabus } = useData();

  const totalLessons = lessons.length;
  const hwCount = useMemo(() => lessons.filter((l) => l.hw).length, [lessons]);
  const testCount = useMemo(() => lessons.filter((l) => l.test).length, [lessons]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Teaching Analytics"
        subtitle="Progress & Classroom Metrics"
        statBadge="Active Semester"
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Stat Cards 2x2 Grid */}
        <View style={styles.grid}>
          {/* Total Lessons */}
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.shadow },
            ]}
          >
            <View style={[styles.iconPill, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="book" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{totalLessons}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total Lessons</Text>
          </View>

          {/* Classes */}
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.shadow },
            ]}
          >
            <View style={[styles.iconPill, { backgroundColor: colors.indigoLight }]}>
              <Ionicons name="people" size={18} color={colors.indigo} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{classes.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Active Classes</Text>
          </View>

          {/* Subjects */}
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.shadow },
            ]}
          >
            <View style={[styles.iconPill, { backgroundColor: colors.accentLight }]}>
              <Ionicons name="layers" size={18} color={colors.accent} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{subjects.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Subjects Taught</Text>
          </View>

          {/* Syllabus count */}
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.shadow },
            ]}
          >
            <View style={[styles.iconPill, { backgroundColor: colors.roseLight }]}>
              <Ionicons name="ribbon" size={18} color={colors.rose} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{syllabus.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Syllabus Plans</Text>
          </View>
        </View>

        {/* Teaching Breakdown Card */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="pie-chart" size={18} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Teaching Breakdown</Text>
          </View>

          <View style={styles.breakdownRow}>
            <View style={[styles.breakdownBox, { backgroundColor: colors.accentLight }]}>
              <Ionicons name="clipboard" size={20} color={colors.accentText} />
              <Text style={[styles.breakdownVal, { color: colors.accentText }]}>{hwCount}</Text>
              <Text style={[styles.breakdownLbl, { color: colors.accentText }]}>Homework Given</Text>
            </View>

            <View style={[styles.breakdownBox, { backgroundColor: colors.roseLight }]}>
              <Ionicons name="school" size={20} color={colors.roseText} />
              <Text style={[styles.breakdownVal, { color: colors.roseText }]}>{testCount}</Text>
              <Text style={[styles.breakdownLbl, { color: colors.roseText }]}>Assessments</Text>
            </View>
          </View>
        </View>

        {/* Recent Activity Timeline */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="time" size={18} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Logged Lessons</Text>
          </View>

          {lessons.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No lessons logged yet.</Text>
          ) : (
            lessons.slice(0, 5).map((l, index) => (
              <View
                key={l.id}
                style={[
                  styles.activityItem,
                  { borderBottomColor: colors.border },
                  index === Math.min(lessons.length, 5) - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <View style={[styles.dateBadge, { backgroundColor: colors.cardSecondary }]}>
                  <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                    {new Date(l.date + "T00:00:00").toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                  </Text>
                </View>

                <View style={styles.activityContent}>
                  <Text style={[styles.actClass, { color: colors.primary }]}>
                    {l.cls} · <Text style={{ color: colors.textSecondary }}>{l.subject}</Text>
                  </Text>
                  <Text style={[styles.actTopic, { color: colors.text }]} numberOfLines={1}>
                    {l.topic}
                  </Text>
                </View>

                {l.hw ? (
                  <View style={[styles.smallTag, { backgroundColor: colors.accentLight }]}>
                    <Text style={[styles.smallTagText, { color: colors.accentText }]}>HW</Text>
                  </View>
                ) : null}
              </View>
            ))
          )}
        </View>
      </ScrollView>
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    width: "48%",
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
  },
  iconPill: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 26,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 2,
  },
  sectionCard: {
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 16,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  breakdownRow: {
    flexDirection: "row",
    gap: 12,
  },
  breakdownBox: {
    flex: 1,
    padding: 16,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  breakdownVal: {
    fontSize: 24,
    fontWeight: "800",
  },
  breakdownLbl: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 13,
    fontStyle: "italic",
    paddingVertical: 8,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  dateBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dateText: {
    fontSize: 11,
    fontWeight: "700",
  },
  activityContent: {
    flex: 1,
  },
  actClass: {
    fontSize: 11,
    fontWeight: "700",
  },
  actTopic: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
  },
  smallTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  smallTagText: {
    fontSize: 10,
    fontWeight: "800",
  },
});
