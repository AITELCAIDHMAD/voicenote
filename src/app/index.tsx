import React, { useState, useEffect } from "react";
import {
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Modal,
  TextInput,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import { Text, View } from "@/tw";
import type { Note, Category } from "@/types";
import { DEFAULT_CATEGORIES, NOTE_COLORS } from "@/types";
import { EditNoteModal } from "@/components/EditNoteModal";

const NOTES_STORAGE_KEY = "@voice_notes";
const CATEGORIES_STORAGE_KEY = "@voice_note_categories";

export default function Page() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryIcon, setNewCategoryIcon] = useState("📌");

  useEffect(() => {
    loadNotes();
    loadCategories();
    checkPermissions();
  }, []);

  useSpeechRecognitionEvent("start", () => setIsRecording(true));
  useSpeechRecognitionEvent("end", () => {
    setIsRecording(false);
    setCurrentTranscript("");
  });
  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results[0]?.transcript || "";
    setCurrentTranscript(transcript);
    
    if (event.isFinal && transcript.trim()) {
      saveNewNote(transcript);
    }
  });
  useSpeechRecognitionEvent("error", (event) => {
    console.error("Speech recognition error:", event.error, event.message);
    setIsRecording(false);
    setCurrentTranscript("");
    
    if (event.error !== "aborted") {
      Alert.alert("Error", event.message || "Failed to recognize speech. Please try again.");
    }
  });

  const checkPermissions = async () => {
    const { status } = await ExpoSpeechRecognitionModule.getPermissionsAsync();
    setPermissionGranted(status === "granted");
  };

  const requestPermissions = async (): Promise<boolean> => {
    const { status } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    setPermissionGranted(status === "granted");
    return status === "granted";
  };

  const loadNotes = async () => {
    try {
      const storedNotes = await AsyncStorage.getItem(NOTES_STORAGE_KEY);
      if (storedNotes) {
        const parsedNotes = JSON.parse(storedNotes);
        // Migrate old notes to include new fields
        const migratedNotes = parsedNotes.map((note: any) => ({
          ...note,
          labels: note.labels || [],
          color: note.color || "blue",
          categoryId: note.categoryId || "general",
        }));
        setNotes(migratedNotes);
      }
    } catch (error) {
      console.error("Error loading notes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const storedCategories = await AsyncStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (storedCategories) {
        setCategories(JSON.parse(storedCategories));
      }
    } catch (error) {
      console.error("Error loading categories:", error);
    }
  };

  const saveNotes = async (updatedNotes: Note[]) => {
    try {
      await AsyncStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(updatedNotes));
      setNotes(updatedNotes);
    } catch (error) {
      console.error("Error saving notes:", error);
    }
  };

  const saveCategories = async (updatedCategories: Category[]) => {
    try {
      await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(updatedCategories));
      setCategories(updatedCategories);
    } catch (error) {
      console.error("Error saving categories:", error);
    }
  };

  const startRecording = async () => {
    try {
      let granted = permissionGranted;
      if (!granted) {
        granted = await requestPermissions();
      }

      if (!granted) {
        Alert.alert(
          "Permission Required",
          "Please grant microphone and speech recognition permissions to record voice notes."
        );
        return;
      }

      const isAvailable = ExpoSpeechRecognitionModule.isRecognitionAvailable();
      if (!isAvailable) {
        Alert.alert(
          "Not Available",
          "Speech recognition is not available on this device."
        );
        return;
      }

      setCurrentTranscript("");

      ExpoSpeechRecognitionModule.start({
        lang: "en-US",
        interimResults: true,
        maxAlternatives: 1,
        continuous: false,
        requiresOnDeviceRecognition: false,
      });
    } catch (error) {
      console.error("Error starting recording:", error);
      Alert.alert("Error", "Failed to start recording. Please try again.");
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    try {
      ExpoSpeechRecognitionModule.stop();
    } catch (error) {
      console.error("Error stopping recording:", error);
      setIsRecording(false);
    }
  };

  const saveNewNote = (text: string) => {
    if (!text.trim()) return;

    const newNote: Note = {
      id: Date.now().toString(),
      text: text.trim(),
      timestamp: Date.now(),
      labels: [],
      color: "blue",
      categoryId: selectedCategory || "general",
    };

    const updatedNotes = [newNote, ...notes];
    saveNotes(updatedNotes);
  };

  const handleSaveNote = (updatedNote: Note) => {
    const updatedNotes = notes.map((note) =>
      note.id === updatedNote.id ? updatedNote : note
    );
    saveNotes(updatedNotes);
    setEditingNote(null);
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;

    const newCategory: Category = {
      id: Date.now().toString(),
      name: newCategoryName.trim(),
      icon: newCategoryIcon,
    };

    const updatedCategories = [...categories, newCategory];
    saveCategories(updatedCategories);
    setNewCategoryName("");
    setNewCategoryIcon("📌");
    setShowCategoryModal(false);
  };

  const deleteNote = (id: string) => {
    Alert.alert("Delete Note", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          const updatedNotes = notes.filter((note) => note.id !== id);
          saveNotes(updatedNotes);
        },
      },
    ]);
  };

  const startEdit = (note: Note) => {
    setEditingNote(note);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
  };

  const getColorById = (colorId: string) => {
    return NOTE_COLORS.find((c) => c.id === colorId) || NOTE_COLORS[0];
  };

  const getCategoryById = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId) || categories[0];
  };

  const filteredNotes = selectedCategory
    ? notes.filter((note) => note.categoryId === selectedCategory)
    : notes;

  const renderNote = ({ item }: { item: Note }) => {
    const color = getColorById(item.color);
    const category = getCategoryById(item.categoryId);

    return (
      <TouchableOpacity
        onPress={() => startEdit(item)}
        activeOpacity={0.7}
      >
        <View 
          style={[styles.noteCard, { borderLeftWidth: 4, borderLeftColor: color.value }]} 
          className="bg-white dark:bg-gray-800 rounded-2xl mb-4 border border-gray-200 dark:border-gray-700"
        >
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center">
              <Text style={styles.categoryBadge} className="text-xs mr-2">
                {category.icon} {category.name}
              </Text>
            </View>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                deleteNote(item.id);
              }}
              style={styles.deleteButton}
              className="bg-red-500 dark:bg-red-600 rounded-full"
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText} className="text-white font-semibold">
                Delete
              </Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.noteText} className="text-gray-900 dark:text-white mb-3">
            {item.text}
          </Text>
          
          {item.labels && item.labels.length > 0 && (
            <View className="flex-row flex-wrap gap-2 mb-3">
              {item.labels.map((label) => (
                <View
                  key={label}
                  style={styles.labelBadge}
                  className="bg-purple-100 dark:bg-purple-900 rounded-full px-2 py-1"
                >
                  <Text style={styles.labelBadgeText} className="text-purple-700 dark:text-purple-200">
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          )}
          
          <View className="flex-row items-center pt-3 border-t border-gray-200 dark:border-gray-700">
            <Text style={styles.dateText} className="text-gray-500 dark:text-gray-400">
              {formatDate(item.timestamp)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 dark:bg-gray-900">
        <View className="items-center">
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText} className="text-gray-600 dark:text-gray-400 mt-4 font-medium">
            Loading your notes...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50 dark:bg-gray-900">
      <View style={styles.container} className="px-5 py-5">
        <View style={styles.header} className="mb-4 mt-2">
          <Text style={styles.title} className="text-gray-900 dark:text-white mb-1 font-bold">
            Voice Notes
          </Text>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <View style={styles.badge} className="rounded-full bg-blue-500" />
              <Text style={styles.noteCount} className="text-gray-600 dark:text-gray-400 font-medium">
                {filteredNotes.length} {filteredNotes.length === 1 ? "note" : "notes"}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setShowCategoryModal(true)}
              style={styles.addCategoryButton}
              className="bg-purple-500 dark:bg-purple-600 rounded-full px-3 py-1.5"
              activeOpacity={0.8}
            >
              <Text className="text-white text-xs font-semibold">+ Category</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Category Filter */}
        <View className="mb-4">
          <View className="flex-row flex-wrap gap-2">
            <TouchableOpacity
              onPress={() => setSelectedCategory(null)}
              style={styles.categoryFilterChip}
              className={`rounded-full px-4 py-2 ${
                selectedCategory === null
                  ? "bg-blue-500 dark:bg-blue-600"
                  : "bg-gray-200 dark:bg-gray-700"
              }`}
              activeOpacity={0.7}
            >
              <Text
                style={styles.chipText}
                className={selectedCategory === null ? "text-white" : "text-gray-700 dark:text-gray-300"}
              >
                All
              </Text>
            </TouchableOpacity>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                onPress={() => setSelectedCategory(category.id)}
                style={styles.categoryFilterChip}
                className={`rounded-full px-4 py-2 ${
                  selectedCategory === category.id
                    ? "bg-blue-500 dark:bg-blue-600"
                    : "bg-gray-200 dark:bg-gray-700"
                }`}
                activeOpacity={0.7}
              >
                <Text
                  style={styles.chipText}
                  className={selectedCategory === category.id ? "text-white" : "text-gray-700 dark:text-gray-300"}
                >
                  {category.icon} {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {isRecording && (
          <View style={styles.recordingBox} className="bg-blue-50 dark:bg-blue-950 rounded-2xl mb-4 border border-blue-200 dark:border-blue-800">
            <View className="flex-row items-center mb-3">
              <View
                style={[styles.recordingDot, styles.recordingDotShadow]}
                className="rounded-full bg-red-500"
              />
              <Text style={styles.recordingText} className="text-blue-900 dark:text-blue-100 font-bold">
                Recording...
              </Text>
            </View>
            {currentTranscript ? (
              <Text style={styles.transcriptText} className="text-blue-900 dark:text-blue-100 italic">
                "{currentTranscript}"
              </Text>
            ) : (
              <Text style={styles.speakText} className="text-blue-700 dark:text-blue-300">
                🎤 Speak now...
              </Text>
            )}
          </View>
        )}

        <FlatList
          data={filteredNotes}
          renderItem={renderNote}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View className="items-center justify-center py-16 px-6">
              <View style={styles.emptyIcon} className="rounded-full bg-blue-100 dark:bg-blue-900 items-center justify-center mb-6">
                <Text style={styles.emptyEmoji}>🎤</Text>
              </View>
              <Text style={styles.emptyTitle} className="text-gray-900 dark:text-gray-100 font-bold mb-2 text-center">
                {selectedCategory ? "No notes in this category" : "No voice notes yet"}
              </Text>
              <Text style={styles.emptySubtitle} className="text-gray-500 dark:text-gray-400 text-center">
                {selectedCategory 
                  ? "Tap the microphone button to add a note"
                  : "Tap the microphone button to{'\n'}capture your thoughts with voice"
                }
              </Text>
            </View>
          }
        />
      </View>

      {/* Floating Add Button */}
      <TouchableOpacity
        onPress={isRecording ? stopRecording : startRecording}
        style={styles.floatingButton}
        className={`rounded-full items-center justify-center ${
          isRecording
            ? "bg-red-500 dark:bg-red-600"
            : "bg-blue-500 dark:bg-blue-600"
        }`}
        disabled={isRecording && !currentTranscript}
        activeOpacity={0.9}
      >
        <Text style={styles.floatingButtonIcon}>
          {isRecording ? "⏹️" : "🎤"}
        </Text>
      </TouchableOpacity>

      {/* Edit Note Modal */}
      <EditNoteModal
        visible={editingNote !== null}
        note={editingNote}
        categories={categories}
        onClose={() => setEditingNote(null)}
        onSave={handleSaveNote}
        permissionGranted={permissionGranted}
        requestPermissions={requestPermissions}
      />

      {/* Add Category Modal */}
      <Modal
        visible={showCategoryModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay} className="flex-1 bg-black/60 justify-center items-center">
          <View style={styles.categoryModalContent} className="bg-white dark:bg-gray-800 rounded-3xl m-5 w-11/12 max-w-md">
            <Text style={styles.modalTitle} className="text-gray-900 dark:text-white mb-5 font-bold">
              Add Category
            </Text>
            <TextInput
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              style={styles.categoryInput}
              className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl px-4 py-3 mb-3 border-2 border-gray-200 dark:border-gray-700"
              placeholder="Category name..."
              placeholderTextColor="#9CA3AF"
            />
            <View className="mb-4">
              <Text style={styles.iconLabel} className="text-gray-700 dark:text-gray-300 font-semibold mb-2">
                Choose an icon
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {["📌", "📝", "💼", "👤", "💡", "🎯", "📚", "🏠", "✈️", "❤️"].map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    onPress={() => setNewCategoryIcon(icon)}
                    style={[
                      styles.iconButton,
                      newCategoryIcon === icon && styles.iconButtonSelected,
                    ]}
                    className={`rounded-xl ${
                      newCategoryIcon === icon
                        ? "bg-blue-500 dark:bg-blue-600"
                        : "bg-gray-200 dark:bg-gray-700"
                    }`}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.iconEmoji}>{icon}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => {
                  setShowCategoryModal(false);
                  setNewCategoryName("");
                  setNewCategoryIcon("📌");
                }}
                style={styles.modalButton}
                className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-2xl"
                activeOpacity={0.8}
              >
                <Text style={styles.modalButtonText} className="text-gray-700 dark:text-gray-200 text-center font-bold">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAddCategory}
                style={styles.modalButton}
                className="flex-1 bg-purple-500 dark:bg-purple-600 rounded-2xl"
                activeOpacity={0.9}
                disabled={!newCategoryName.trim()}
              >
                <Text style={styles.modalButtonText} className="text-white text-center font-bold">
                  Add
                </Text>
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
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  header: {
    marginBottom: 20,
    marginTop: 8,
  },
  title: {
    fontSize: 40,
    letterSpacing: -0.5,
  },
  badge: {
    width: 8,
    height: 8,
  },
  noteCount: {
    fontSize: 17,
  },
  addCategoryButton: {
    // Additional styles if needed
  },
  categoryFilterChip: {
    // Additional styles if needed
  },
  chipText: {
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 100,
  },
  floatingButton: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonIcon: {
    fontSize: 32,
  },
  recordingBox: {
    padding: 20,
  },
  recordingDot: {
    width: 14,
    height: 14,
    marginRight: 10,
  },
  recordingDotShadow: {
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  recordingText: {
    fontSize: 16,
  },
  transcriptText: {
    fontSize: 16,
    lineHeight: 24,
  },
  speakText: {
    fontSize: 15,
  },
  emptyIcon: {
    width: 96,
    height: 96,
  },
  emptyEmoji: {
    fontSize: 72,
  },
  emptyTitle: {
    fontSize: 22,
  },
  emptySubtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  noteCard: {
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  categoryBadge: {
    fontSize: 12,
    fontWeight: "600",
  },
  noteText: {
    fontSize: 17,
    lineHeight: 24,
  },
  labelBadge: {
    // Additional styles if needed
  },
  labelBadgeText: {
    fontSize: 10,
    fontWeight: "600",
  },
  dateText: {
    fontSize: 13,
  },
  deleteButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  buttonText: {
    fontSize: 13,
  },
  loadingText: {
    fontSize: 16,
  },
  modalOverlay: {
    padding: 20,
  },
  categoryModalContent: {
    padding: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 28,
    letterSpacing: -0.5,
  },
  categoryInput: {
    fontSize: 16,
  },
  iconLabel: {
    fontSize: 15,
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  iconButtonSelected: {
    // Additional styles if needed
  },
  iconEmoji: {
    fontSize: 24,
  },
  modalButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  modalButtonText: {
    fontSize: 16,
  },
});
