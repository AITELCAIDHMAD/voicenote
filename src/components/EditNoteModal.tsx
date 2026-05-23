import React, { useState } from "react";
import {
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { Text, View } from "@/tw";
import type { Note, Category } from "@/types";
import { NOTE_COLORS } from "@/types";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";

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
  const [editMode, setEditMode] = useState<"text" | "voice" | null>(null);
  const [editText, setEditText] = useState("");
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [selectedColor, setSelectedColor] = useState("blue");
  const [selectedCategory, setSelectedCategory] = useState("general");
  const [newLabel, setNewLabel] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState("");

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

  useSpeechRecognitionEvent("start", () => setIsRecording(true));
  useSpeechRecognitionEvent("end", () => {
    setIsRecording(false);
    setCurrentTranscript("");
  });
  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results[0]?.transcript || "";
    setCurrentTranscript(transcript);
    
    if (event.isFinal && transcript.trim()) {
      setEditText(transcript.trim());
      setIsRecording(false);
      setCurrentTranscript("");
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
    if (!note || !editText.trim()) return;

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

  if (!note) return null;

  if (!editMode) {
    return (
      <Modal
        visible={visible}
        animationType="fade"
        transparent={true}
        onRequestClose={onClose}
      >
        <View style={styles.modalOverlay} className="flex-1 bg-black/60 justify-center items-center">
          <View style={styles.modalContent} className="bg-white dark:bg-gray-800 rounded-3xl m-5 w-11/12 max-w-lg">
            <Text style={styles.modalTitle} className="text-gray-900 dark:text-white mb-2 font-bold">
              How would you like to edit?
            </Text>
            <Text style={styles.modalSubtitle} className="text-gray-600 dark:text-gray-400 mb-6">
              Choose how you want to update this note
            </Text>
            
            <TouchableOpacity
              onPress={() => setEditMode("text")}
              style={styles.choiceButton}
              className="bg-blue-500 dark:bg-blue-600 rounded-2xl mb-3"
              activeOpacity={0.8}
            >
              <View className="flex-row items-center">
                <View style={styles.choiceIcon} className="bg-blue-100 dark:bg-blue-900 rounded-full items-center justify-center">
                  <Text style={styles.choiceEmoji}>✏️</Text>
                </View>
                <View className="flex-1">
                  <Text style={styles.choiceTitle} className="text-white font-bold mb-1">
                    Edit as Text
                  </Text>
                  <Text style={styles.choiceSubtitle} className="text-blue-100 dark:text-blue-200">
                    Edit the text manually using keyboard
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setEditMode("voice");
                startRecording();
              }}
              style={styles.choiceButton}
              className="bg-indigo-500 dark:bg-indigo-600 rounded-2xl mb-5"
              activeOpacity={0.8}
            >
              <View className="flex-row items-center">
                <View style={styles.choiceIcon} className="bg-indigo-100 dark:bg-indigo-900 rounded-full items-center justify-center">
                  <Text style={styles.choiceEmoji}>🎤</Text>
                </View>
                <View className="flex-1">
                  <Text style={styles.choiceTitle} className="text-white font-bold mb-1">
                    Record New Audio
                  </Text>
                  <Text style={styles.choiceSubtitle} className="text-indigo-100 dark:text-indigo-200">
                    Record new audio to replace this note
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              style={styles.cancelButton}
              className="bg-gray-100 dark:bg-gray-700 rounded-2xl"
              activeOpacity={0.8}
            >
              <Text style={styles.cancelButtonText} className="text-gray-700 dark:text-gray-200 text-center font-bold">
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
      <View style={styles.modalOverlay} className="flex-1 bg-black/60 justify-center items-center">
        <View style={styles.editModalContent} className="bg-white dark:bg-gray-800 rounded-3xl m-5 w-11/12 max-w-lg">
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalTitle} className="text-gray-900 dark:text-white mb-5 font-bold">
              Edit Note
            </Text>

            {/* Voice Recording Section */}
            {editMode === "voice" && (
              <View style={styles.recordingSection} className="bg-blue-50 dark:bg-blue-950 rounded-2xl mb-4 border border-blue-200 dark:border-blue-800">
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-row items-center">
                    <View 
                      style={[styles.recordingDot, isRecording && styles.recordingDotActive]}
                      className="rounded-full bg-red-500"
                    />
                    <Text style={styles.recordingText} className="text-blue-900 dark:text-blue-100 font-bold">
                      {isRecording ? "Recording..." : "Ready to record"}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={isRecording ? stopRecording : startRecording}
                    style={styles.recordButton}
                    className={`rounded-full ${isRecording ? "bg-red-500" : "bg-blue-500"}`}
                    activeOpacity={0.8}
                  >
                    <Text className="text-white font-semibold text-xs">
                      {isRecording ? "Stop" : "Record"}
                    </Text>
                  </TouchableOpacity>
                </View>
                {currentTranscript ? (
                  <Text style={styles.transcriptText} className="text-blue-900 dark:text-blue-100 italic">
                    "{currentTranscript}"
                  </Text>
                ) : editText ? (
                  <Text style={styles.transcriptText} className="text-blue-900 dark:text-blue-100">
                    {editText}
                  </Text>
                ) : (
                  <Text style={styles.speakText} className="text-blue-700 dark:text-blue-300">
                    🎤 Tap record to speak...
                  </Text>
                )}
              </View>
            )}

            {/* Text Input Section */}
            {editMode === "text" && (
              <TextInput
                value={editText}
                onChangeText={setEditText}
                multiline
                style={styles.textInput}
                className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl mb-4 border-2 border-gray-200 dark:border-gray-700"
                placeholder="Enter your note..."
                placeholderTextColor="#9CA3AF"
              />
            )}

            {/* Category Selection */}
            <View className="mb-4">
              <Text style={styles.sectionLabel} className="text-gray-700 dark:text-gray-300 font-semibold mb-2">
                Category
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    onPress={() => setSelectedCategory(category.id)}
                    style={styles.categoryChip}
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

            {/* Color Selection */}
            <View className="mb-4">
              <Text style={styles.sectionLabel} className="text-gray-700 dark:text-gray-300 font-semibold mb-2">
                Color
              </Text>
              <View className="flex-row flex-wrap gap-2">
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
            <View className="mb-4">
              <Text style={styles.sectionLabel} className="text-gray-700 dark:text-gray-300 font-semibold mb-2">
                Labels
              </Text>
              <View className="flex-row flex-wrap gap-2 mb-2">
                {selectedLabels.map((label) => (
                  <TouchableOpacity
                    key={label}
                    onPress={() => handleRemoveLabel(label)}
                    style={styles.labelChip}
                    className="bg-purple-500 dark:bg-purple-600 rounded-full px-3 py-1.5 flex-row items-center"
                    activeOpacity={0.7}
                  >
                    <Text style={styles.labelText} className="text-white mr-1">
                      {label}
                    </Text>
                    <Text className="text-white text-xs">✕</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View className="flex-row gap-2">
                <TextInput
                  value={newLabel}
                  onChangeText={setNewLabel}
                  style={styles.labelInput}
                  className="flex-1 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl px-3 py-2 border border-gray-200 dark:border-gray-700"
                  placeholder="Add label..."
                  placeholderTextColor="#9CA3AF"
                  onSubmitEditing={handleAddLabel}
                />
                <TouchableOpacity
                  onPress={handleAddLabel}
                  style={styles.addLabelButton}
                  className="bg-purple-500 dark:bg-purple-600 rounded-xl px-4 items-center justify-center"
                  activeOpacity={0.8}
                >
                  <Text className="text-white font-semibold">Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View className="flex-row gap-3 mt-4">
            <TouchableOpacity
              onPress={onClose}
              style={styles.modalButton}
              className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-2xl"
              activeOpacity={0.8}
            >
              <Text style={styles.modalButtonText} className="text-gray-700 dark:text-gray-200 text-center font-bold">
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={styles.modalButton}
              className="flex-1 bg-blue-500 dark:bg-blue-600 rounded-2xl"
              activeOpacity={0.9}
              disabled={!editText.trim()}
            >
              <Text style={styles.modalButtonText} className="text-white text-center font-bold">
                Save Changes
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
    padding: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  editModalContent: {
    padding: 28,
    maxHeight: "90%",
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
  choiceEmoji: {
    fontSize: 32,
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
