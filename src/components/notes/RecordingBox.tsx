import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View, useColorScheme } from "react-native";

interface RecordingBoxProps {
  currentTranscript: string;
}

/**
 * Recording status box component
 */
export const RecordingBox: React.FC<RecordingBoxProps> = ({ currentTranscript }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View
      style={[
        styles.recordingBox,
        {
          backgroundColor: isDark ? "#172554" : "#EFF6FF",
          borderRadius: 16,
          marginBottom: 16,
          borderWidth: 1,
          borderColor: isDark ? "#1E40AF" : "#BFDBFE",
        },
      ]}
    >
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
        <View
          style={[
            styles.recordingDot,
            styles.recordingDotShadow,
            { borderRadius: 9999, backgroundColor: "#EF4444" },
          ]}
        />
        <Text
          style={[
            styles.recordingText,
            { color: isDark ? "#DBEAFE" : "#1E3A8A", fontWeight: "bold" },
          ]}
        >
          Recording...
        </Text>
      </View>
      {currentTranscript ? (
        <Text
          style={[
            styles.transcriptText,
            { color: isDark ? "#DBEAFE" : "#1E3A8A", fontStyle: "italic" },
          ]}
        >
          "{currentTranscript}"
        </Text>
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <MaterialIcons
            name="mic"
            size={18}
            color={isDark ? "#93C5FD" : "#1D4ED8"}
          />
          <Text style={[styles.speakText, { color: isDark ? "#93C5FD" : "#1D4ED8" }]}>
            Speak now...
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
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
});
