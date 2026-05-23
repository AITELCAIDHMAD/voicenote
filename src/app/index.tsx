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
    <View className="bg-white dark:bg-gray-800 rounded-2xl p-20 mb-16 shadow-lg border border-gray-100 dark:border-gray-700">
      <Text className="text-gray-900 dark:text-white text-17 leading-24 mb-12">
        {item.text}
      </Text>
      <View className="flex-row justify-between items-center pt-12 border-t border-gray-100 dark:border-gray-700">
        <Text className="text-gray-500 dark:text-gray-400 text-13 font-medium">
          {formatDate(item.timestamp)}
        </Text>
        <View className="flex-row gap-10">
          <TouchableOpacity
            onPress={() => startEdit(item)}
            className="px-16 py-8 bg-linear-to-r from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 rounded-full shadow-sm"
            activeOpacity={0.8}
          >
            <Text className="text-white text-13 font-semibold">
              Edit
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => deleteNote(item.id)}
            className="px-16 py-8 bg-linear-to-r from-red-500 to-red-600 dark:from-red-600 dark:to-red-700 rounded-full shadow-sm"
            activeOpacity={0.8}
          >
            <Text className="text-white text-13 font-semibold">
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-linear-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
        <View className="items-center">
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text className="text-gray-600 dark:text-gray-400 text-16 mt-16 font-medium">
            Loading your notes...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-linear-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <View className="px-20 py-20">
        <View className="mb-28 mt-8">
          <Text className="text-40 font-bold text-gray-900 dark:text-white mb-4 tracking-tight">
            Voice Notes
          </Text>
          <View className="flex-row items-center gap-8">
            <View className="w-8 h-8 rounded-full bg-blue-500" />
            <Text className="text-17 text-gray-600 dark:text-gray-400 font-medium">
              {notes.length} {notes.length === 1 ? "note" : "notes"}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={isRecording ? stopRecording : startRecording}
          className={`py-20 px-28 rounded-2xl mb-28 shadow-lg items-center justify-center ${
            isRecording
              ? "bg-linear-to-r from-red-500 to-red-600 dark:from-red-600 dark:to-red-700"
              : "bg-linear-to-r from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700"
          }`}
          disabled={isRecording && !currentTranscript}
          activeOpacity={0.9}
        >
          <View className="flex-row items-center gap-12">
            <View className={`w-16 h-16 rounded-full ${isRecording ? "bg-white" : "bg-white/90"}`} />
            <Text className="text-white text-center text-19 font-bold tracking-wide">
              {isRecording ? "Stop Recording" : "Add Voice Note"}
            </Text>
          </View>
        </TouchableOpacity>

        {isRecording && (
          <View className="bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-2xl p-20 mb-28 shadow-md border border-blue-200 dark:border-blue-800">
            <View className="flex-row items-center mb-12">
              <View className="w-14 h-14 rounded-full bg-red-500 mr-10" 
                style={{
                  shadowColor: "#ef4444",
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.6,
                  shadowRadius: 8,
                }}
              />
              <Text className="text-blue-900 dark:text-blue-100 font-bold text-16">
                Recording...
              </Text>
            </View>
            {currentTranscript ? (
              <Text className="text-blue-900 dark:text-blue-100 text-16 leading-24 italic">
                "{currentTranscript}"
              </Text>
            ) : (
              <Text className="text-blue-700 dark:text-blue-300 text-15">
                🎤 Speak now...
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
            <View className="items-center justify-center py-64 px-24">
              <View className="w-96 h-96 rounded-full bg-linear-to-br from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-900 items-center justify-center mb-24">
                <Text className="text-72">🎤</Text>
              </View>
              <Text className="text-gray-900 dark:text-gray-100 text-22 font-bold mb-8 text-center">
                No voice notes yet
              </Text>
              <Text className="text-gray-500 dark:text-gray-400 text-16 text-center leading-24">
                Tap "Add Voice Note" to capture your{"\n"}thoughts with your voice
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
        <View className="flex-1 bg-black/60 justify-center items-center p-20">
          <View className="bg-white dark:bg-gray-800 rounded-3xl p-28 w-full max-w-[500px] shadow-2xl">
            <Text className="text-28 font-bold text-gray-900 dark:text-white mb-20 tracking-tight">
              Edit Note
            </Text>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              multiline
              className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl p-16 mb-24 min-h-[140px] text-17 border-2 border-gray-200 dark:border-gray-700"
              placeholder="Enter your note..."
              placeholderTextColor="#9CA3AF"
            />
            <View className="flex-row gap-14">
              <TouchableOpacity
                onPress={cancelEdit}
                className="flex-1 py-16 px-24 bg-gray-100 dark:bg-gray-700 rounded-2xl"
                activeOpacity={0.8}
              >
                <Text className="text-gray-700 dark:text-gray-200 text-center font-bold text-16">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={saveEdit}
                className="flex-1 py-16 px-24 bg-linear-to-r from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700 rounded-2xl shadow-lg"
                activeOpacity={0.9}
              >
                <Text className="text-white text-center font-bold text-16">
                  Save Changes
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
