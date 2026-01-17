import React from "react";
import {
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
  Dimensions,
} from "react-native";

interface NoteModalProps {
  visible: boolean;
  title: string;
  description: string;
  onClose: () => void;
  onSubmit: () => void;
  onTitleChange: (text: string) => void;
  onDescriptionChange: (text: string) => void;
}

export default function NoteModal({
  visible,
  title,
  description,
  onClose,
  onSubmit,
  onTitleChange,
  onDescriptionChange,
}: NoteModalProps) {
  const screenHeight = Dimensions.get("window").height;
  const lineCount = Math.floor(screenHeight / 26);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.container}>
        {/* Subtle notebook lines */}
        <View style={StyleSheet.absoluteFill}>
          {Array.from({ length: lineCount }).map((_, index) => (
            <View key={index} style={styles.line} />
          ))}
        </View>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>

          <Text style={styles.titleText}>New Note</Text>

          <TouchableOpacity onPress={onSubmit}>
            <Text style={styles.doneText}>Done</Text>
          </TouchableOpacity>
        </View>

        {/* Inputs */}
        <ScrollView
          style={styles.inputContainer}
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            style={styles.noteTitle}
            placeholder="Title"
            placeholderTextColor="#64748B"
            value={title}
            onChangeText={onTitleChange}
            autoFocus
          />

          <TextInput
            style={styles.noteDesc}
            placeholder="Start typing..."
            placeholderTextColor="#64748B"
            value={description}
            onChangeText={onDescriptionChange}
            multiline
            textAlignVertical="top"
          />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
    paddingTop: 48,
  },
  line: {
    borderBottomWidth: 0.5,
    borderBottomColor: "rgba(255,255,255,0.04)",
    height: 26,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  cancelText: {
    color: "#94A3B8",
    fontSize: 16,
  },
  doneText: {
    color: "#FACC15",
    fontSize: 16,
    fontWeight: "600",
  },
  titleText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#F8FAFC",
  },
  inputContainer: {
    flex: 1,
    paddingHorizontal: 24,
  },
  noteTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#F8FAFC",
    marginTop: 16,
    marginBottom: 8,
  },
  noteDesc: {
    fontSize: 16,
    color: "#CBD5F5",
    minHeight: 220,
    lineHeight: 22,
  },
});
