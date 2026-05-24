import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, TouchableOpacity, useColorScheme } from "react-native";

interface FloatingRecordButtonProps {
  isRecording: boolean;
  hasTranscript: boolean;
  onPress: () => void;
}

/**
 * Floating action button for recording
 */
export const FloatingRecordButton: React.FC<FloatingRecordButtonProps> = ({
  isRecording,
  hasTranscript,
  onPress,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.floatingButton,
        {
          borderRadius: 9999,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isRecording
            ? isDark
              ? "#DC2626"
              : "#EF4444"
            : isDark
              ? "#2563EB"
              : "#3B82F6",
        },
      ]}
      disabled={isRecording && !hasTranscript}
      activeOpacity={0.9}
    >
      <MaterialIcons
        name={isRecording ? "stop" : "mic"}
        size={32}
        color="#FFFFFF"
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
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
});
