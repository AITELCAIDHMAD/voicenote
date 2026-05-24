import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import { useEffect, useState } from "react";
import { Alert } from "react-native";

interface UseSpeechRecognitionReturn {
  isRecording: boolean;
  currentTranscript: string;
  permissionGranted: boolean;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  requestPermissions: () => Promise<boolean>;
}

interface UseSpeechRecognitionProps {
  onFinalTranscript: (transcript: string) => void;
}

/**
 * Custom hook for managing speech recognition state and permissions
 */
export const useSpeechRecognition = ({
  onFinalTranscript,
}: UseSpeechRecognitionProps): UseSpeechRecognitionReturn => {
  const [isRecording, setIsRecording] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState("");
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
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
      onFinalTranscript(transcript);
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

  return {
    isRecording,
    currentTranscript,
    permissionGranted,
    startRecording,
    stopRecording,
    requestPermissions,
  };
};
