import { AddCategoryModal } from "@/components/categories/AddCategoryModal";
import { CategoryFilter } from "@/components/categories/CategoryFilter";
import { LoadingScreen } from "@/components/common/LoadingScreen";
import { EditNoteModal } from "@/components/EditNoteModal";
import { EmptyState } from "@/components/notes/EmptyState";
import { FloatingRecordButton } from "@/components/notes/FloatingRecordButton";
import { Header } from "@/components/notes/Header";
import { NoteCard } from "@/components/notes/NoteCard";
import { RecordingBox } from "@/components/notes/RecordingBox";
import showAlert from "@/components/showAlert";
import { useCategories } from "@/hooks/useCategories";
import { useNotes } from "@/hooks/useNotes";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import type { Note } from "@/types";
import { filterNotesByCategory } from "@/utils/notes";
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import React, { useState } from "react";
import { FlatList, StyleSheet, useColorScheme, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function Page() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const { notes, isLoading, addNote, updateNote, deleteNote: removeNote } = useNotes();
  const {
    categories,
    selectedCategory,
    setSelectedCategory,
    addCategory,
  } = useCategories();

  const {
    isRecording,
    currentTranscript,
    permissionGranted,
    startRecording,
    stopRecording,
    requestPermissions,
  } = useSpeechRecognition({
    onFinalTranscript: (transcript) => addNote(transcript, selectedCategory || "general"),
  });

  const filteredNotes = filterNotesByCategory(notes, selectedCategory);

  const handleDeleteNote = (id: string) => {

    showAlert(
      "Delete Note",
      "Are you sure you want to delete this note? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => { },
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            removeNote(id);
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleSaveNote = (updatedNote: Note) => {
    updateNote(updatedNote);
    setEditingNote(null);
  };

  const handleRecordButtonPress = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const renderNote = ({ item }: { item: Note }) => (
    <NoteCard
      note={item}
      categories={categories}
      onPress={() => setEditingNote(item)}
      onDelete={() => handleDeleteNote(item.id)}
    />
  );

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        <View style={[styles.container, { backgroundColor: isDark ? "#111827" : "#F9FAFB" }]}>
          <Header noteCount={filteredNotes.length} />

          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onAddCategory={() => setShowCategoryModal(true)}
          />

          {isRecording && <RecordingBox currentTranscript={currentTranscript} />}

          <FlatList
            data={filteredNotes}
            renderItem={renderNote}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={<EmptyState hasSelectedCategory={!!selectedCategory} />}
            style={styles.list}
          />

          <FloatingRecordButton
            isRecording={isRecording}
            hasTranscript={!!currentTranscript}
            onPress={handleRecordButtonPress}
          />

          <EditNoteModal
            visible={editingNote !== null}
            note={editingNote}
            categories={categories}
            onClose={() => setEditingNote(null)}
            onSave={handleSaveNote}
            permissionGranted={permissionGranted}
            requestPermissions={requestPermissions}
          />

          <AddCategoryModal
            visible={showCategoryModal}
            onClose={() => setShowCategoryModal(false)}
            onAdd={(name, icon) => {
              addCategory(name, icon);
              setShowCategoryModal(false);
            }}
          />
        </View>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 100,
  },
});
