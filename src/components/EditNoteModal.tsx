import type { Category, Note } from "@/types";
import { NOTE_COLORS } from "@/types";
import { MaterialIcons } from "@expo/vector-icons";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

interface EditNoteModalProps {
  visible: boolean;
  note: Note | null;
  categories: Category[];
  onClose: () => void;
  onSave: (note: Note) => void;
  permissionGranted: boolean;
  requestPermissions: () => Promise<boolean>;
}

export const EditNoteModal: React.FC<EditNoteModalProps> = ({
  visible,
  note,
  categories,
  onClose,
  onSave,
  permissionGranted,
  requestPermissions,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [editMode, setEditMode] = useState<"text" | "voice" | null>(null);
  const [editText, setEditText] = useState("");
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [selectedColor, setSelectedColor] = useState("blue");
  const [selectedCategory, setSelectedCategory] = useState("general");
  const [newLabel, setNewLabel] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState("");
  const transcriptRef = React.useRef("");

  React.useEffect(() => {
    if (visible && note) {
      setEditText(note.text);
      setSelectedLabels(note.labels || []);
      setSelectedColor(note.color || "blue");
      setSelectedCategory(note.categoryId || "general");
      setEditMode(null);
      setIsRecording(false);
      setCurrentTranscript("");
    }
  }, [visible, note]);

  useSpeechRecognitionEvent("start", () => {
    setIsRecording(true);
    transcriptRef.current = "";
  });
  useSpeechRecognitionEvent("end", () => {
    setIsRecording(false);
    const finalTranscript = transcriptRef.current.trim();
    setCurrentTranscript("");
    transcriptRef.current = "";

    if (finalTranscript) {
      setEditText(finalTranscript);
    }
  });
  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results[0]?.transcript || "";
    transcriptRef.current = transcript;
    setCurrentTranscript(transcript);
  });
  useSpeechRecognitionEvent("error", (event) => {
    console.error("Speech recognition error:", event.error, event.message);
    setIsRecording(false);
    setCurrentTranscript("");

    if (event.error !== "aborted") {
      Alert.alert("Error", event.message || "Failed to recognize speech. Please try again.");
    }
  });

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
      setEditText("");

      ExpoSpeechRecognitionModule.start({
        lang: "en-US",
        interimResults: true,
        maxAlternatives: 1,
        continuous: true,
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

  const handleAddLabel = () => {
    if (newLabel.trim() && !selectedLabels.includes(newLabel.trim())) {
      setSelectedLabels([...selectedLabels, newLabel.trim()]);
      setNewLabel("");
    }
  };

  const handleRemoveLabel = (label: string) => {
    setSelectedLabels(selectedLabels.filter((l) => l !== label));
  };

  const handleSave = () => {
    if (!note) return;

    // If currently recording, stop and use the current transcript
    if (isRecording) {
      stopRecording();
      
      // Use the current transcript from the ref
      const finalTranscript = transcriptRef.current.trim();
      if (!finalTranscript) return;

      const updatedNote: Note = {
        ...note,
        text: finalTranscript,
        labels: selectedLabels,
        color: selectedColor,
        categoryId: selectedCategory,
      };

      onSave(updatedNote);
      onClose();
      return;
    }

    // Normal save flow
    if (!editText.trim()) return;

    const updatedNote: Note = {
      ...note,
      text: editText.trim(),
      labels: selectedLabels,
      color: selectedColor,
      categoryId: selectedCategory,
    };

    onSave(updatedNote);
    onClose();
  };

  const handleClose = () => {
    // Stop recording if active
    if (isRecording) {
      stopRecording();
    }
    onClose();
  };

  if (!note) return null;

  if (!editMode) {
    return (
      <Modal
        visible={visible}
        animationType="fade"
        transparent={true}
        onRequestClose={onClose}
      >
        <View style={[styles.modalOverlay, { flex: 1, backgroundColor: "rgba(0, 0, 0, 0.6)", justifyContent: "center", alignItems: "center" }]}>
          <View style={[
            styles.modalContent,
            {
              backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
              borderRadius: 20,
              margin: 20,
              width: "90%",
              maxWidth: 512,
            }
          ]}>
            <Text style={[styles.modalTitle, { color: isDark ? "#FFFFFF" : "#1D1D1F", marginBottom: 8, fontWeight: "600" }]}>
              Edit Note
            </Text>


            <TouchableOpacity
              onPress={() => setEditMode("text")}
              style={[
                styles.choiceButton,
                {
                  backgroundColor: isDark ? "#007AFF" : "#007AFF",
                  borderRadius: 12,
                  marginBottom: 12,
                }
              ]}
              activeOpacity={0.8}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={[
                  styles.choiceIcon,
                  {
                    backgroundColor: isDark ? "#1E3A8A" : "#DBEAFE",
                    borderRadius: 9999,
                    alignItems: "center",
                    justifyContent: "center",
                  }
                ]}>
                  <MaterialIcons
                    name="edit"
                    size={24}
                    color={isDark ? "#3B82F6" : "#1E3A8A"}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.choiceTitle, { color: "#FFFFFF", fontWeight: "bold", marginBottom: 4 }]}>
                    Edit as Text
                  </Text>

                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setEditMode("voice");
                startRecording();
              }}
              style={[
                styles.choiceButton,
                {
                  backgroundColor: isDark ? "#007AFF" : "#007AFF",
                  borderRadius: 12,
                  marginBottom: 20,
                }
              ]}
              activeOpacity={0.8}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={[
                  styles.choiceIcon,
                  {
                    backgroundColor: isDark ? "#312E81" : "#E0E7FF",
                    borderRadius: 9999,
                    alignItems: "center",
                    justifyContent: "center",
                  }
                ]}>
                  <MaterialIcons
                    name="mic"
                    size={24}
                    color={isDark ? "#6366F1" : "#312E81"}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.choiceTitle, { color: "#FFFFFF", fontWeight: "bold", marginBottom: 4 }]}>
                    Record New Audio
                  </Text>

                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleClose}
              style={[
                styles.cancelButton,
                {
                  backgroundColor: isDark ? "#374151" : "#F5F5F7",
                  borderRadius: 12,
                }
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.cancelButtonText, { color: isDark ? "#E5E7EB" : "#1D1D1F", textAlign: "center", fontWeight: "500" }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={[styles.modalOverlay, { flex: 1, backgroundColor: "rgba(0, 0, 0, 0.6)", justifyContent: "center", alignItems: "center" }]}>
        <View style={[
          styles.editModalContent,
          {
            backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
            borderRadius: 20,
            margin: 20,
            width: "90%",
            maxWidth: 512,
            maxHeight: "90%",
          }
        ]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.modalTitle, { color: isDark ? "#FFFFFF" : "#1D1D1F", marginBottom: 20, fontWeight: "600" }]}>
              Edit Note
            </Text>

            {/* Voice Recording Section */}
            {editMode === "voice" && (
              <View style={[
                styles.recordingSection,
                {
                  backgroundColor: isDark ? "#172554" : "#EFF6FF",
                  borderRadius: 16,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: isDark ? "#1E40AF" : "#BFDBFE",
                }
              ]}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View
                      style={[
                        styles.recordingDot,
                        isRecording && styles.recordingDotActive,
                        { borderRadius: 9999, backgroundColor: "#EF4444" }
                      ]}
                    />
                    <Text style={[styles.recordingText, { color: isDark ? "#DBEAFE" : "#1E3A8A", fontWeight: "bold" }]}>
                      {isRecording ? "Recording..." : "Ready to record"}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={isRecording ? stopRecording : startRecording}
                    style={[
                      styles.recordButton,
                      {
                        borderRadius: 9999,
                        backgroundColor: isRecording ? "#EF4444" : "#3B82F6",
                      }
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text style={{ color: "#FFFFFF", fontWeight: "600", fontSize: 12 }}>
                      {isRecording ? "Stop" : "Record"}
                    </Text>
                  </TouchableOpacity>
                </View>
                {currentTranscript ? (
                  <Text style={[styles.transcriptText, { color: isDark ? "#DBEAFE" : "#1E3A8A", fontStyle: "italic" }]}>
                    "{currentTranscript}"
                  </Text>
                ) : editText ? (
                  <Text style={[styles.transcriptText, { color: isDark ? "#DBEAFE" : "#1E3A8A" }]}>
                    {editText}
                  </Text>
                ) : (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <MaterialIcons
                      name="mic"
                      size={16}
                      color={isDark ? "#93C5FD" : "#1D4ED8"}
                    />
                    <Text style={[styles.speakText, { color: isDark ? "#93C5FD" : "#1D4ED8" }]}>
                      Tap record to speak...
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Text Input Section */}
            {editMode === "text" && (
              <TextInput
                value={editText}
                onChangeText={setEditText}
                multiline
                style={[
                  styles.textInput,
                  {
                    backgroundColor: isDark ? "#111827" : "#F5F5F7",
                    color: isDark ? "#FFFFFF" : "#1D1D1F",
                    borderRadius: 12,
                    marginBottom: 16,
                    borderWidth: 0,
                  }
                ]}
                placeholder="Enter your note..."
                placeholderTextColor="#86868B"
              />
            )}

            {/* Category Selection */}
            <View style={{ marginBottom: 16 }}>
              <Text style={[styles.sectionLabel, { color: isDark ? "#D1D5DB" : "#86868B", fontWeight: "500", marginBottom: 8, fontSize: 13 }]}>
                Category
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    onPress={() => setSelectedCategory(category.id)}
                      style={[
                      styles.categoryChip,
                      {
                        borderRadius: 20,
                        paddingHorizontal: 16,
                        paddingVertical: 8,
                        backgroundColor: selectedCategory === category.id
                          ? (isDark ? "#007AFF" : "#007AFF")
                          : (isDark ? "#374151" : "#F5F5F7"),
                      }
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: selectedCategory === category.id ? "#FFFFFF" : (isDark ? "#D1D5DB" : "#1D1D1F"), fontWeight: selectedCategory === category.id ? "600" : "400" }
                      ]}
                    >
                      {category.icon} {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Color Selection */}
            <View style={{ marginBottom: 16 }}>
              <Text style={[styles.sectionLabel, { color: isDark ? "#D1D5DB" : "#86868B", fontWeight: "500", marginBottom: 8, fontSize: 13 }]}>
                Color
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {NOTE_COLORS.map((color) => (
                  <TouchableOpacity
                    key={color.id}
                    onPress={() => setSelectedColor(color.id)}
                    style={[
                      styles.colorChip,
                      { backgroundColor: color.value },
                      selectedColor === color.id && styles.colorChipSelected,
                    ]}
                    activeOpacity={0.7}
                  >
                    {selectedColor === color.id && (
                      <Text style={styles.colorCheckmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Labels */}
            <View style={{ marginBottom: 16 }}>
              <Text style={[styles.sectionLabel, { color: isDark ? "#D1D5DB" : "#86868B", fontWeight: "500", marginBottom: 8, fontSize: 13 }]}>
                Labels
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
                {selectedLabels.map((label) => (
                  <TouchableOpacity
                    key={label}
                    onPress={() => handleRemoveLabel(label)}
                    style={[
                      styles.labelChip,
                      {
                        backgroundColor: isDark ? "#7C3AED" : "#A855F7",
                        borderRadius: 9999,
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        flexDirection: "row",
                        alignItems: "center",
                      }
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.labelText, { color: "#FFFFFF", marginRight: 4 }]}>
                      {label}
                    </Text>
                    <Text style={{ color: "#FFFFFF", fontSize: 12 }}>✕</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TextInput
                  value={newLabel}
                  onChangeText={setNewLabel}
                  style={[
                    styles.labelInput,
                    {
                      flex: 1,
                      backgroundColor: isDark ? "#111827" : "#F9FAFB",
                      color: isDark ? "#FFFFFF" : "#111827",
                      borderRadius: 12,
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderWidth: 1,
                      borderColor: isDark ? "#374151" : "#E5E7EB",
                    }
                  ]}
                  placeholder="Add label..."
                  placeholderTextColor="#9CA3AF"
                  onSubmitEditing={handleAddLabel}
                />
                <TouchableOpacity
                  onPress={handleAddLabel}
                  style={[
                    styles.addLabelButton,
                    {
                      backgroundColor: isDark ? "#7C3AED" : "#A855F7",
                      borderRadius: 12,
                      paddingHorizontal: 16,
                      alignItems: "center",
                      justifyContent: "center",
                    }
                  ]}
                  activeOpacity={0.8}
                >
                  <Text style={{ color: "#FFFFFF", fontWeight: "600" }}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={{ flexDirection: "row", gap: 12, marginTop: 16 }}>
            <TouchableOpacity
              onPress={handleClose}
              style={[
                styles.modalButton,
                {
                  flex: 1,
                  backgroundColor: isDark ? "#374151" : "#F5F5F7",
                  borderRadius: 12,
                }
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.modalButtonText, { color: isDark ? "#E5E7EB" : "#1D1D1F", textAlign: "center", fontWeight: "500" }]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={[
                styles.modalButton,
                {
                  flex: 1,
                  backgroundColor: isDark ? "#007AFF" : "#007AFF",
                  borderRadius: 12,
                  opacity: (!editText.trim() && !isRecording && !currentTranscript) ? 0.5 : 1,
                }
              ]}
              activeOpacity={0.9}
              disabled={!editText.trim() && !isRecording && !currentTranscript}
            >
              <Text style={[styles.modalButtonText, { color: "#FFFFFF", textAlign: "center", fontWeight: "600" }]}>
                {isRecording ? "Stop & Save" : "Save Changes"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    padding: 20,
  },
  modalContent: {
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  editModalContent: {
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 24,
    letterSpacing: -0.4,
  },
  modalSubtitle: {
    fontSize: 16,
  },
  choiceButton: {
    padding: 20,
  },
  choiceIcon: {
    width: 48,
    height: 48,
    marginRight: 16,
  },
  choiceTitle: {
    fontSize: 18,
  },
  choiceSubtitle: {
    fontSize: 14,
  },
  cancelButton: {
    padding: 16,
  },
  cancelButtonText: {
    fontSize: 16,
  },
  textInput: {
    padding: 16,
    minHeight: 140,
    fontSize: 17,
    textAlignVertical: "top",
  },
  recordingSection: {
    padding: 16,
  },
  recordingDot: {
    width: 12,
    height: 12,
    marginRight: 8,
    opacity: 0.5,
  },
  recordingDotActive: {
    opacity: 1,
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  recordingText: {
    fontSize: 14,
  },
  recordButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  transcriptText: {
    fontSize: 15,
    lineHeight: 22,
  },
  speakText: {
    fontSize: 14,
  },
  sectionLabel: {
    fontSize: 15,
  },
  categoryChip: {
    // Additional styles if needed
  },
  chipText: {
    fontSize: 14,
    letterSpacing: -0.2,
  },
  colorChip: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  colorChipSelected: {
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  colorCheckmark: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  labelChip: {
    // Additional styles if needed
  },
  labelText: {
    fontSize: 12,
  },
  labelInput: {
    fontSize: 14,
  },
  addLabelButton: {
    // Additional styles if needed
  },
  modalButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  modalButtonText: {
    fontSize: 16,
  },
});
