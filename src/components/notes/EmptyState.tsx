import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View, useColorScheme } from "react-native";

interface EmptyStateProps {
  hasSelectedCategory: boolean;
}

/**
 * Empty state component when no notes exist
 */
export const EmptyState: React.FC<EmptyStateProps> = ({ hasSelectedCategory }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View
      style={{
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 64,
        paddingHorizontal: 24,
      }}
    >
      <View
        style={[
          styles.emptyIcon,
          {
            borderRadius: 9999,
            backgroundColor: isDark ? "#1E3A8A" : "#DBEAFE",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 24,
          },
        ]}
      >
        <MaterialIcons
          name="mic-none"
          size={48}
          color={isDark ? "#60A5FA" : "#3B82F6"}
        />
      </View>
      <Text
        style={[
          styles.emptyTitle,
          {
            color: isDark ? "#F3F4F6" : "#111827",
            fontWeight: "bold",
            marginBottom: 8,
            textAlign: "center",
          },
        ]}
      >
        {hasSelectedCategory ? "No notes in this category" : "No voice notes yet"}
      </Text>
      <Text
        style={[
          styles.emptySubtitle,
          { color: isDark ? "#9CA3AF" : "#6B7280", textAlign: "center" },
        ]}
      >
        {hasSelectedCategory
          ? "Tap the microphone button to add a note"
          : "Tap the microphone button to\ncapture your thoughts with voice"}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  emptyIcon: {
    width: 96,
    height: 96,
  },
  emptyTitle: {
    fontSize: 22,
  },
  emptySubtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
});
