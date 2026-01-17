import { supabase } from "@/services/supabase";
import { Task } from "@/types";
import * as Haptics from "expo-haptics";
import { Alert } from "react-native";

const tableName = "appnotes";

/* ----------------------------------
   Helper: Get current user ID
----------------------------------- */
const getUserId = async () => {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session) {
    throw new Error("No active session");
  }

  return session.user.id;
};

/* ----------------------------------
   FETCH TASKS (Current User Only)
----------------------------------- */
export const fetchTask = async (
  setGetTask: React.Dispatch<React.SetStateAction<Task[]>>,
  setLoading: (loading: boolean) => void
) => {
  setLoading(true);
  try {
    const userId = await getUserId();

    const { data, error } = await supabase
      .from(tableName)
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    setGetTask(data ?? []);
  } catch (err) {
    console.error(err);
    Alert.alert("Something went wrong", "Unable to load your notes.");
  } finally {
    setLoading(false);
  }
};

/* ----------------------------------
   CREATE NOTE
----------------------------------- */
export const handleSubmit = async (
  newTitle: string,
  newDesc: string,
  setNewTitle: (title: string) => void,
  setNewDesc: (desc: string) => void,
  setIsAddModalVisible: (visible: boolean) => void,
  setGetTask: React.Dispatch<React.SetStateAction<Task[]>>,
  setLoading: (loading: boolean) => void
) => {
  if (!newTitle.trim()) {
    await Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Error
    );
    return Alert.alert("Missing title", "Please enter a note title.");
  }

  setLoading(true);
  try {
    const userId = await getUserId();

    const { data, error } = await supabase
      .from(tableName)
      .insert([
        {
          title: newTitle.trim(),
          description: newDesc.trim(),
          user_id: userId,
        },
      ])
      .select();

    if (error) throw error;

    if (data?.[0]) {
      setGetTask((prev) => [data[0], ...prev]);
    }

    setNewTitle("");
    setNewDesc("");
    setIsAddModalVisible(false);

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch (err) {
    console.error(err);
    Alert.alert("Error", "Failed to create note.");
  } finally {
    setLoading(false);
  }
};

/* ----------------------------------
   UPDATE NOTE
----------------------------------- */
export const updateTask = async (
  selectedTask: Task | null,
  updateTitle: string,
  updateDesc: string,
  setIsEditModalVisible: (visible: boolean) => void,
  setSelectedTask: (task: Task | null) => void,
  setGetTask: React.Dispatch<React.SetStateAction<Task[]>>,
  setLoading: (loading: boolean) => void
) => {
  if (!selectedTask) return;

  setLoading(true);
  try {
    const userId = await getUserId();

    if (selectedTask.user_id !== userId) {
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error
      );
      return Alert.alert(
        "Permission denied",
        "You can only edit your own notes."
      );
    }

    const { data, error } = await supabase
      .from(tableName)
      .update({
        title: updateTitle.trim(),
        description: updateDesc.trim(),
      })
      .eq("id", selectedTask.id)
      .select();

    if (error) throw error;

    setGetTask((prev) =>
      prev.map((task) =>
        task.id === selectedTask.id ? data![0] : task
      )
    );

    setSelectedTask(null);
    setIsEditModalVisible(false);

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch (err) {
    console.error(err);
    Alert.alert("Error", "Failed to update note.");
  } finally {
    setLoading(false);
  }
};

/* ----------------------------------
   DELETE NOTE
----------------------------------- */
export const deleteTask = async (
  id: number,
  setGetTask: React.Dispatch<React.SetStateAction<Task[]>>,
  setLoading: (loading: boolean) => void
) => {
  setLoading(true);
  try {
    const userId = await getUserId();

    const { data, error } = await supabase
      .from(tableName)
      .select("user_id")
      .eq("id", id)
      .single();

    if (error || data.user_id !== userId) {
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error
      );
      return Alert.alert(
        "Permission denied",
        "You can only delete your own notes."
      );
    }

    const { error: deleteError } = await supabase
      .from(tableName)
      .delete()
      .eq("id", id);

    if (deleteError) throw deleteError;

    setGetTask((prev) => prev.filter((task) => task.id !== id));

    await Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success
    );
  } catch (err) {
    console.error(err);
    Alert.alert("Error", "Failed to delete note.");
  } finally {
    setLoading(false);
  }
};
