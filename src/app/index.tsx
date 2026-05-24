import { AddCategoryModal } from "@/components/categories/AddCategoryModal";
import { CategoryFilter } from "@/components/categories/CategoryFilter";
import { LoadingScreen } from "@/components/common/LoadingScreen";
import { EditNoteModal } from "@/components/EditNoteModal";
import { EmptyState } from "@/components/notes/EmptyState";
import { FloatingRecordButton } from "@/components/notes/FloatingRecordButton";
import { NoteCard } from "@/components/notes/NoteCard";
import { RecordingBox } from "@/components/notes/RecordingBox";
import showAlert from "@/components/showAlert";
import { useCategories } from "@/hooks/useCategories";
import { useNotes } from "@/hooks/useNotes";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import Paywall from "@/modal/pricingModal";
import { initPurchases } from "@/modal/purchases";
import { useGlobalStore } from "@/modal/zustend";
import type { Note } from "@/types";
import { filterNotesByCategory } from "@/utils/notes";
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, useColorScheme, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function Page() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);
  const setShowPaywallModal = useGlobalStore((state) => state.setShowPaywallModal);



  const [showModal, setShowModal] = useState(false);

  // only one time
  useEffect(() => {
    (async () => {

      if (hasActivePlan) {
        return;
      }


      await initPurchases();
    })();
  }, [hasActivePlan]);



  const { notes, isLoading, addNote, updateNote, deleteNote: removeNote } = useNotes();
  const {
    categories,
    selectedCategory,
    setSelectedCategory,
    addCategory,
    deleteCategory,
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

  const handleDeleteCategory = (categoryId: string) => {
    const category = categories.find((cat) => cat.id === categoryId);
    const categoryName = category ? `${category.icon} ${category.name}` : "this category";

    showAlert(
      "Delete Category",
      `Are you sure you want to delete "${categoryName}"? Notes in this category will be moved to General.`,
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
            const notesInCategory = notes.filter((note) => note.categoryId === categoryId);
            notesInCategory.forEach((note) => {
              updateNote({ ...note, categoryId: "general" });
            });
            deleteCategory(categoryId);
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleRecordButtonPress = () => {

    // check if user has active plan and notes is more than 10
    if (!hasActivePlan && notes.length >= 3) {
      setShowModal(true);
      return;
    }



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
        <View style={[styles.container, { backgroundColor: isDark ? "#111827" : "#FFFFFF" }]}>

          <Text style={{ fontSize: 24, fontWeight: "600", marginBottom: 16, color: isDark ? "#FFFFFF" : "#1D1D1F" }}>Voice Notes</Text>
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onAddCategory={() => setShowCategoryModal(true)}
            onDeleteCategory={handleDeleteCategory}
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

        {showModal && <Paywall onClose={() => setShowModal(false)} />}

      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 50,
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 120,
    paddingTop: 8,
  },
});
