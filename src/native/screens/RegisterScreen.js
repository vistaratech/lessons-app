import React, { useState, useMemo, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import { useData } from "../contexts/DataContext";
import Header from "../components/Header";
import LessonCard from "../components/LessonCard";
import LessonFormModal from "../components/LessonFormModal";

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

export default function RegisterScreen() {
  const { colors } = useTheme();
  const { lessons, classes, deleteLesson, overdue } = useData();

  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(null);

  const scrollY = useRef(new Animated.Value(0)).current;

  const filtered = useMemo(() => {
    return lessons.filter((l) => {
      const matchSearch =
        !search ||
        (l.topic + " " + l.notes + " " + l.cls + " " + l.subject)
          .toLowerCase()
          .includes(search.toLowerCase());
      const matchClass = !selectedClass || l.cls === selectedClass;
      return matchSearch && matchClass;
    });
  }, [lessons, search, selectedClass]);

  const handleEdit = (lesson) => {
    setEditingId(lesson.id);
    setEditData(lesson);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    Alert.alert(
      "Delete Lesson",
      "Remove this lesson record from your register?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteLesson(id) },
      ]
    );
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setEditData(null);
    setShowModal(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Lesson Register"
        subtitle="Daily Classroom Log"
        statBadge={`${lessons.length} Lessons · ${classes.length} Classes`}
        scrollY={scrollY}
      />

      {/* Quick Action Banner */}
      <View style={styles.quickActionRow}>
        <TouchableOpacity
          onPress={handleOpenAdd}
          style={[styles.quickBtn, { backgroundColor: colors.primary }]}
          activeOpacity={0.8}
        >
          <Ionicons name="add-circle" size={18} color="#FFFFFF" />
          <Text style={styles.quickBtnText}>Log Lesson</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleOpenAdd}
          style={[styles.quickBtn, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
          activeOpacity={0.8}
        >
          <Ionicons name="camera" size={18} color={colors.primary} />
          <Text style={[styles.quickBtnText, { color: colors.text }]}>Scan Book</Text>
        </TouchableOpacity>
      </View>

      {/* Single Clean Modern Search Bar */}
      <View style={styles.searchSection}>
        <View
          style={[
            styles.cleanSearchBar,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <Ionicons name="search" size={18} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={[
              styles.cleanSearchInput,
              {
                color: colors.text,
              },
            ]}
            placeholder="Search by topic, subject, notes..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            underlineColorAndroid="transparent"
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch("")} style={styles.clearSearchBtn}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {classes.length > 0 ? (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={["All Classes", ...classes]}
            keyExtractor={(item) => item}
            renderItem={({ item }) => {
              const isAll = item === "All Classes";
              const active = (isAll && !selectedClass) || selectedClass === item;
              return (
                <TouchableOpacity
                  onPress={() => setSelectedClass(isAll ? "" : item)}
                  style={[
                    styles.classChip,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                  activeOpacity={0.7}
                >
                  <Text
                    style={{
                      color: active ? "#FFFFFF" : colors.textSecondary,
                      fontSize: 12,
                      fontWeight: active ? "700" : "600",
                    }}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            }}
            style={styles.classList}
          />
        ) : null}
      </View>

      {/* Overdue alert */}
      {overdue.length > 0 ? (
        <View style={[styles.alertBox, { backgroundColor: colors.accentLight, borderColor: colors.accent }]}>
          <Ionicons name="warning" size={16} color={colors.accent} />
          <Text style={[styles.alertText, { color: colors.accentText }]}>
            {overdue.length} classes haven't had a lesson logged in 7+ days
          </Text>
        </View>
      ) : null}

      {/* Animated Scroll List */}
      <AnimatedFlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <LessonCard lesson={item} onEdit={handleEdit} onDelete={handleDelete} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        ListEmptyComponent={
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.emptyIconBg, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="book-outline" size={36} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Lessons Found</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              {lessons.length === 0
                ? "Start your teaching register today! Tap 'Log Lesson' or use the Camera to scan a textbook page."
                : "No lessons match your search filter. Try clearing your search query."}
            </Text>
            {lessons.length === 0 ? (
              <TouchableOpacity
                onPress={handleOpenAdd}
                style={[styles.emptyAddBtn, { backgroundColor: colors.primary }]}
              >
                <Ionicons name="add" size={18} color="#FFFFFF" />
                <Text style={styles.emptyAddBtnText}>Add First Lesson</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        }
      />

      {/* Floating Add Button */}
      <TouchableOpacity
        onPress={handleOpenAdd}
        style={[styles.fab, { backgroundColor: colors.primary }]}
        activeOpacity={0.85}
        accessibilityLabel="Add lesson"
      >
        <Ionicons name="add" size={30} color="#FFFFFF" />
      </TouchableOpacity>

      <LessonFormModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        editingId={editingId}
        editData={editData}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  quickActionRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    marginTop: 14,
  },
  quickBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  quickBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  searchSection: {
    paddingHorizontal: 16,
    marginTop: 12,
  },
  cleanSearchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  searchIcon: {
    marginRight: 10,
  },
  cleanSearchInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 0,
    height: "100%",
    borderWidth: 0,
    backgroundColor: "transparent",
    outlineStyle: "none",
    outlineWidth: 0,
  },
  clearSearchBtn: {
    padding: 4,
  },
  classList: {
    marginTop: 10,
  },
  classChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 8,
  },
  alertBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  alertText: {
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 110,
  },
  emptyCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    marginTop: 16,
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
});
