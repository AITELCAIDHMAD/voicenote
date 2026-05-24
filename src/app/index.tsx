import { EditNoteModal } from "@/components/EditNoteModal";
import type { Category, Note } from "@/types";
import { DEFAULT_CATEGORIES, NOTE_COLORS } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";


import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const NOTES_STORAGE_KEY = "@voice_notes";
const CATEGORIES_STORAGE_KEY = "@voice_note_categories";

export default function Page() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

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
          style={[
            styles.noteCard,
            {
              backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
              borderRadius: 16,
              marginBottom: 16,
              borderWidth: 1,
              borderColor: isDark ? "#374151" : "#E5E7EB",
              borderLeftWidth: 4,
              borderLeftColor: color.value,
            }
          ]}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={[styles.categoryBadge, { fontSize: 12, marginRight: 8 }]}>
                {category.icon} {category.name}
              </Text>
            </View>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                deleteNote(item.id);
              }}
              style={[
                styles.deleteButton,
                {
                  backgroundColor: isDark ? "#DC2626" : "#EF4444",
                  borderRadius: 9999,
                }
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.buttonText, { color: "#FFFFFF", fontWeight: "600" }]}>
                Delete
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.noteText, { color: isDark ? "#FFFFFF" : "#111827", marginBottom: 12 }]}>
            {item.text}
          </Text>

          {item.labels && item.labels.length > 0 && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              {item.labels.map((label) => (
                <View
                  key={label}
                  style={[
                    styles.labelBadge,
                    {
                      backgroundColor: isDark ? "#581C87" : "#F3E8FF",
                      borderRadius: 9999,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                    }
                  ]}
                >
                  <Text style={[styles.labelBadgeText, { color: isDark ? "#E9D5FF" : "#6B21A8" }]}>
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={{ flexDirection: "row", alignItems: "center", paddingTop: 12, borderTopWidth: 1, borderTopColor: isDark ? "#374151" : "#E5E7EB" }}>
            <Text style={[styles.dateText, { color: isDark ? "#9CA3AF" : "#6B7280" }]}>
              {formatDate(item.timestamp)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: isDark ? "#111827" : "#F9FAFB" }}>
        <View style={{ alignItems: "center" }}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={[styles.loadingText, { color: isDark ? "#9CA3AF" : "#4B5563", marginTop: 16, fontWeight: "500" }]}>
            Loading your notes...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        <View className="flex flex-1 bg-gray-50 dark:bg-gray-900"></View>
        <View style={{ flex: 1, backgroundColor: isDark ? "#111827" : "#F9FAFB" }}>
          <View style={[styles.container, { paddingHorizontal: 20, paddingVertical: 20 }]}>
            <View style={[styles.header, { marginBottom: 16, marginTop: 8 }]}>
              <Text style={[styles.title, { color: isDark ? "#FFFFFF" : "#111827", marginBottom: 4, fontWeight: "bold" }]}>
                Voice Notes2
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <View style={[styles.badge, { borderRadius: 9999, backgroundColor: "#3B82F6" }]} />
                  <Text style={[styles.noteCount, { color: isDark ? "#9CA3AF" : "#4B5563", fontWeight: "500" }]}>
                    {filteredNotes.length} {filteredNotes.length === 1 ? "note" : "notes"}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setShowCategoryModal(true)}
                  style={[
                    styles.addCategoryButton,
                    {
                      backgroundColor: isDark ? "#7C3AED" : "#A855F7",
                      borderRadius: 9999,
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                    }
                  ]}
                  activeOpacity={0.8}
                >
                  <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "600" }}>+ Category</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Category Filter */}
            <View style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                <TouchableOpacity
                  onPress={() => setSelectedCategory(null)}
                  style={[
                    styles.categoryFilterChip,
                    {
                      borderRadius: 9999,
                      paddingHorizontal: 16,
                      paddingVertical: 8,
                      backgroundColor: selectedCategory === null
                        ? (isDark ? "#2563EB" : "#3B82F6")
                        : (isDark ? "#374151" : "#E5E7EB"),
                    }
                  ]}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: selectedCategory === null ? "#FFFFFF" : (isDark ? "#D1D5DB" : "#374151") }
                    ]}
                  >
                    All
                  </Text>
                </TouchableOpacity>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    onPress={() => setSelectedCategory(category.id)}
                    style={[
                      styles.categoryFilterChip,
                      {
                        borderRadius: 9999,
                        paddingHorizontal: 16,
                        paddingVertical: 8,
                        backgroundColor: selectedCategory === category.id
                          ? (isDark ? "#2563EB" : "#3B82F6")
                          : (isDark ? "#374151" : "#E5E7EB"),
                      }
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: selectedCategory === category.id ? "#FFFFFF" : (isDark ? "#D1D5DB" : "#374151") }
                      ]}
                    >
                      {category.icon} {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {isRecording && (
              <View style={[
                styles.recordingBox,
                {
                  backgroundColor: isDark ? "#172554" : "#EFF6FF",
                  borderRadius: 16,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: isDark ? "#1E40AF" : "#BFDBFE",
                }
              ]}>
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
                  <View
                    style={[
                      styles.recordingDot,
                      styles.recordingDotShadow,
                      { borderRadius: 9999, backgroundColor: "#EF4444" }
                    ]}
                  />
                  <Text style={[styles.recordingText, { color: isDark ? "#DBEAFE" : "#1E3A8A", fontWeight: "bold" }]}>
                    Recording...
                  </Text>
                </View>
                {currentTranscript ? (
                  <Text style={[styles.transcriptText, { color: isDark ? "#DBEAFE" : "#1E3A8A", fontStyle: "italic" }]}>
                    "{currentTranscript}"
                  </Text>
                ) : (
                  <Text style={[styles.speakText, { color: isDark ? "#93C5FD" : "#1D4ED8" }]}>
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
                <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 64, paddingHorizontal: 24 }}>
                  <View style={[
                    styles.emptyIcon,
                    {
                      borderRadius: 9999,
                      backgroundColor: isDark ? "#1E3A8A" : "#DBEAFE",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 24,
                    }
                  ]}>
                    <Text style={styles.emptyEmoji}>🎤</Text>
                  </View>
                  <Text style={[styles.emptyTitle, { color: isDark ? "#F3F4F6" : "#111827", fontWeight: "bold", marginBottom: 8, textAlign: "center" }]}>
                    {selectedCategory ? "No notes in this category" : "No voice notes yet"}
                  </Text>
                  <Text style={[styles.emptySubtitle, { color: isDark ? "#9CA3AF" : "#6B7280", textAlign: "center" }]}>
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
            style={[
              styles.floatingButton,
              {
                borderRadius: 9999,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isRecording
                  ? (isDark ? "#DC2626" : "#EF4444")
                  : (isDark ? "#2563EB" : "#3B82F6"),
              }
            ]}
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
            <View style={[styles.modalOverlay, { flex: 1, backgroundColor: "rgba(0, 0, 0, 0.6)", justifyContent: "center", alignItems: "center" }]}>
              <View style={[
                styles.categoryModalContent,
                {
                  backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
                  borderRadius: 24,
                  margin: 20,
                  width: "90%",
                  maxWidth: 448,
                }
              ]}>
                <Text style={[styles.modalTitle, { color: isDark ? "#FFFFFF" : "#111827", marginBottom: 20, fontWeight: "bold" }]}>
                  Add Category
                </Text>
                <TextInput
                  value={newCategoryName}
                  onChangeText={setNewCategoryName}
                  style={[
                    styles.categoryInput,
                    {
                      backgroundColor: isDark ? "#111827" : "#F9FAFB",
                      color: isDark ? "#FFFFFF" : "#111827",
                      borderRadius: 16,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      marginBottom: 12,
                      borderWidth: 2,
                      borderColor: isDark ? "#374151" : "#E5E7EB",
                    }
                  ]}
                  placeholder="Category name..."
                  placeholderTextColor="#9CA3AF"
                />
                <View style={{ marginBottom: 16 }}>
                  <Text style={[styles.iconLabel, { color: isDark ? "#D1D5DB" : "#374151", fontWeight: "600", marginBottom: 8 }]}>
                    Choose an icon
                  </Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                    {["📌", "📝", "💼", "👤", "💡", "🎯", "📚", "🏠", "✈️", "❤️"].map((icon) => (
                      <TouchableOpacity
                        key={icon}
                        onPress={() => setNewCategoryIcon(icon)}
                        style={[
                          styles.iconButton,
                          {
                            borderRadius: 12,
                            backgroundColor: newCategoryIcon === icon
                              ? (isDark ? "#2563EB" : "#3B82F6")
                              : (isDark ? "#374151" : "#E5E7EB"),
                          }
                        ]}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.iconEmoji}>{icon}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => {
                      setShowCategoryModal(false);
                      setNewCategoryName("");
                      setNewCategoryIcon("📌");
                    }}
                    style={[
                      styles.modalButton,
                      {
                        flex: 1,
                        backgroundColor: isDark ? "#374151" : "#F3F4F6",
                        borderRadius: 16,
                      }
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.modalButtonText, { color: isDark ? "#E5E7EB" : "#374151", textAlign: "center", fontWeight: "bold" }]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleAddCategory}
                    style={[
                      styles.modalButton,
                      {
                        flex: 1,
                        backgroundColor: isDark ? "#7C3AED" : "#A855F7",
                        borderRadius: 16,
                      }
                    ]}
                    activeOpacity={0.9}
                    disabled={!newCategoryName.trim()}
                  >
                    <Text style={[styles.modalButtonText, { color: "#FFFFFF", textAlign: "center", fontWeight: "bold" }]}>
                      Add
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </ThemeProvider>
    </SafeAreaProvider>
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
