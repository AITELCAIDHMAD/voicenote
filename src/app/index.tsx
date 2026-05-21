import React, { useState, useEffect } from "react";
import {
  TouchableOpacity,
  FlatList,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import { Text, View } from "@/tw";
import type { Note } from "@/types";

const NOTES_STORAGE_KEY = "@voice_notes";

export default function Page() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [editText, setEditText] = useState("");
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState("");

  useEffect(() => {
    loadNotes();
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
        setNotes(JSON.parse(storedNotes));
      }
    } catch (error) {
      console.error("Error loading notes:", error);
    } finally {
      setIsLoading(false);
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
    };

    const updatedNotes = [newNote, ...notes];
    saveNotes(updatedNotes);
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
    setEditText(note.text);
  };

  const saveEdit = () => {
    if (!editingNote || !editText.trim()) return;

    const updatedNotes = notes.map((note) =>
      note.id === editingNote.id ? { ...note, text: editText.trim() } : note
    );
    saveNotes(updatedNotes);
    setEditingNote(null);
    setEditText("");
  };

  const cancelEdit = () => {
    setEditingNote(null);
    setEditText("");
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

  const renderNote = ({ item }: { item: Note }) => (
    <View className="bg-white dark:bg-gray-800 rounded-lg p-16 mb-12 shadow-sm">
      <Text className="text-gray-900 dark:text-white text-16 mb-8">
        {item.text}
      </Text>
      <View className="flex-row justify-between items-center">
        <Text className="text-gray-500 dark:text-gray-400 text-12">
          {formatDate(item.timestamp)}
        </Text>
        <View className="flex-row gap-8">
          <TouchableOpacity
            onPress={() => startEdit(item)}
            className="px-12 py-6 bg-blue-100 dark:bg-blue-900 rounded"
          >
            <Text className="text-blue-600 dark:text-blue-300 text-14">
              Edit
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => deleteNote(item.id)}
            className="px-12 py-6 bg-red-100 dark:bg-red-900 rounded"
          >
            <Text className="text-red-600 dark:text-red-300 text-14">
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 dark:bg-gray-900">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50 dark:bg-gray-900">
      <View className="px-16 py-16">
        <Text className="text-32 font-bold text-gray-900 dark:text-white mb-8">
          Voice Notes
        </Text>
        <Text className="text-16 text-gray-600 dark:text-gray-400 mb-24">
          {notes.length} {notes.length === 1 ? "note" : "notes"}
        </Text>

        <TouchableOpacity
          onPress={isRecording ? stopRecording : startRecording}
          className={`py-16 px-24 rounded-lg mb-24 ${
            isRecording
              ? "bg-red-500 dark:bg-red-600"
              : "bg-blue-500 dark:bg-blue-600"
          }`}
          disabled={isRecording && !currentTranscript}
        >
          <Text className="text-white text-center text-18 font-semibold">
            {isRecording ? "Stop Recording" : "Add Voice Note"}
          </Text>
        </TouchableOpacity>

        {isRecording && (
          <View className="bg-blue-50 dark:bg-blue-900 rounded-lg p-16 mb-24">
            <View className="flex-row items-center mb-8">
              <View className="w-12 h-12 rounded-full bg-red-500 mr-8 animate-pulse" />
              <Text className="text-blue-900 dark:text-blue-100 font-semibold">
                Recording...
              </Text>
            </View>
            {currentTranscript ? (
              <Text className="text-blue-900 dark:text-blue-100 text-14">
                {currentTranscript}
              </Text>
            ) : (
              <Text className="text-blue-700 dark:text-blue-300 text-14">
                Speak now...
              </Text>
            )}
          </View>
        )}

        <FlatList
          data={notes}
          renderItem={renderNote}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center py-48">
              <Text className="text-gray-400 dark:text-gray-600 text-16 text-center">
                No voice notes yet.{"\n"}Tap "Add Voice Note" to get started.
              </Text>
            </View>
          }
        />
      </View>

      <Modal
        visible={editingNote !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={cancelEdit}
      >
        <View className="flex-1 bg-black/50 justify-center items-center p-16">
          <View className="bg-white dark:bg-gray-800 rounded-lg p-24 w-full max-w-[500px]">
            <Text className="text-24 font-bold text-gray-900 dark:text-white mb-16">
              Edit Note
            </Text>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              multiline
              className="bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg p-12 mb-16 min-h-[120px] text-16"
              placeholder="Enter your note..."
              placeholderTextColor="#9CA3AF"
            />
            <View className="flex-row gap-12">
              <TouchableOpacity
                onPress={cancelEdit}
                className="flex-1 py-12 px-24 bg-gray-200 dark:bg-gray-700 rounded-lg"
              >
                <Text className="text-gray-700 dark:text-gray-300 text-center font-semibold">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={saveEdit}
                className="flex-1 py-12 px-24 bg-blue-500 dark:bg-blue-600 rounded-lg"
              >
                <Text className="text-white text-center font-semibold">
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
