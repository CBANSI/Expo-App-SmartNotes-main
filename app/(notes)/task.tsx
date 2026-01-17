import EditNoteModal from "@/components/modals/EditNoteModal";
import NoteModal from "@/components/modals/NoteModal";
import { noteColors } from "@/lib/color-notes";
import { getNumColumns } from "@/lib/notes-column";
import AntDesign from "@expo/vector-icons/AntDesign";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect, useState, useRef } from "react";

import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  RefreshControl,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated,
  StyleSheet,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import {
  deleteTask,
  fetchTask,
  handleSubmit,
  updateTask,
} from "../../components/functions/NotesFunctions";
import { Task } from "../../types";
import { supabase } from "@/services/supabase";

export default function TaskScreen() {
  const [loadingSession, setLoadingSession] = useState(true);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [getTask, setGetTask] = useState<Task[]>([]);
  const [updateDesc, setUpdateDesc] = useState("");
  const [updateTitle, setUpdateTitle] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [screenWidth, setScreenWidth] = useState(
    Dimensions.get("window").width
  );
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const numColumns = getNumColumns(screenWidth);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) router.replace("/(auth)/SignIn/signin");
      setLoadingSession(false);
    };

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) router.replace("/(auth)/SignIn/signin");
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    fetchTask(setGetTask, setLoading);

    const subscription = Dimensions.addEventListener(
      "change",
      ({ window }) => {
        setScreenWidth(window.width);
      }
    );

    return () => subscription?.remove();
  }, []);

  if (loadingSession) {
    return (
      <View style={styles.sessionLoading}>
        <ActivityIndicator size="large" color="#FACC15" />
        <Text style={styles.sessionText}>Checking session…</Text>
      </View>
    );
  }

  const onSubmit = () => {
    handleSubmit(
      newTitle,
      newDesc,
      setNewTitle,
      setNewDesc,
      setIsAddModalVisible,
      setGetTask,
      setLoading
    );
  };

  const onUpdate = () => {
    updateTask(
      selectedTask,
      updateTitle,
      updateDesc,
      setIsEditModalVisible,
      setSelectedTask,
      setGetTask,
      setLoading
    );
  };

  const onDelete = (id: number) => {
    deleteTask(id, setGetTask, setLoading);
  };

  const openEditModal = async (task: Task) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedTask(task);
    setUpdateTitle(task.title);
    setUpdateDesc(task.description || "");
    setIsEditModalVisible(true);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await fetchTask(setGetTask, setLoading);
    setRefreshing(false);
  };

  const filteredTasks = getTask.filter(
    (task) =>
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description &&
        task.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />

      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Notes</Text>
            <TouchableOpacity
              style={styles.logoutBtn}
              onPress={async () => {
                await supabase.auth.signOut();
                router.replace("/(auth)/SignIn/signin");
              }}
            >
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchBar}>
            <TextInput
              placeholder="Search notes…"
              placeholderTextColor="#64748B"
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Notes */}
        <FlatList
          data={filteredTasks}
          numColumns={numColumns}
          key={numColumns}
          contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
          columnWrapperStyle={
            numColumns > 1 ? { justifyContent: "space-between" } : undefined
          }
          keyExtractor={(item) => item.id.toString()}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#FACC15"
              colors={["#FACC15"]}
            />
          }
          renderItem={({ item, index }) => (
            <TouchableOpacity
              style={[
                styles.noteCard,
                {
                  backgroundColor:
                    noteColors[index % noteColors.length],
                  width:
                    numColumns === 1
                      ? "100%"
                      : `${100 / numColumns - 2}%`,
                },
              ]}
              onPress={() => openEditModal(item)}
              activeOpacity={0.8}
            >
              <Text style={styles.noteTitle} numberOfLines={3}>
                {item.title}
              </Text>

              {item.description && (
                <Text style={styles.noteDesc} numberOfLines={2}>
                  {item.description}
                </Text>
              )}

              <View style={styles.noteFooter}>
                <Text style={styles.noteDate}>
                  {formatDate(item.created_at)}
                </Text>
                <Text style={styles.editIcon}>✎</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>No notes yet</Text>
                <Text style={styles.emptySub}>
                  Tap + to create your first note
                </Text>
              </View>
            ) : null
          }
        />

        {/* FAB */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setIsAddModalVisible(true)}
          activeOpacity={0.85}
        >
          <AntDesign name="plus" size={36} color="#020617" />
        </TouchableOpacity>

        {/* Modals */}
        <NoteModal
          visible={isAddModalVisible}
          onClose={() => setIsAddModalVisible(false)}
          onSubmit={onSubmit}
          title={newTitle}
          description={newDesc}
          onTitleChange={setNewTitle}
          onDescriptionChange={setNewDesc}
        />

        <EditNoteModal
          visible={isEditModalVisible}
          onClose={() => setIsEditModalVisible(false)}
          onUpdate={onUpdate}
          onDelete={() =>
            selectedTask && onDelete(selectedTask.id)
          }
          title={updateTitle}
          description={updateDesc}
          onTitleChange={setUpdateTitle}
          onDescriptionChange={setUpdateDesc}
        />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  sessionLoading: {
    flex: 1,
    backgroundColor: "#020617",
    justifyContent: "center",
    alignItems: "center",
  },
  sessionText: {
    marginTop: 12,
    color: "#94A3B8",
  },
  header: {
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#F8FAFC",
  },
  logoutBtn: {
    backgroundColor: "#EF4444",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  logoutText: {
    color: "#FFF",
    fontWeight: "600",
  },
  searchBar: {
    marginTop: 14,
    backgroundColor: "#020617",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1E293B",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: {
    color: "#F8FAFC",
    fontSize: 15,
  },
  noteCard: {
    borderRadius: 18,
    padding: 16,
    minHeight: 150,
    marginBottom: 16,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#020617",
    marginBottom: 6,
  },
  noteDesc: {
    fontSize: 14,
    color: "#020617",
    opacity: 0.85,
  },
  noteFooter: {
    marginTop: "auto",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  noteDate: {
    fontSize: 12,
    color: "#020617",
    opacity: 0.7,
  },
  editIcon: {
    fontSize: 14,
    color: "#020617",
  },
  empty: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: "#94A3B8",
  },
  emptySub: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 4,
  },
  fab: {
    position: "absolute",
    bottom: 28,
    right: 28,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#FACC15",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#FACC15",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
  },
});
