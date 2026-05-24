import type { Category, Note } from "@/types";
import { formatDate } from "@/utils/date";
import { getCategoryById, getColorById } from "@/utils/notes";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, TouchableOpacity, View, useColorScheme } from "react-native";

interface NoteCardProps {
  note: Note;
  categories: Category[];
  onPress: () => void;
  onDelete: () => void;
}

/**
 * Individual note card component
 */
export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  categories,
  onPress,
  onDelete,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const color = getColorById(note.color);
  const category = getCategoryById(categories, note.categoryId);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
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
          },
        ]}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={[styles.categoryBadge, { fontSize: 12, marginRight: 8 }]}>
              {category.icon} {category.name}
            </Text>
          </View>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            style={({ pressed }) => [
              styles.deleteButton,
              {
                backgroundColor: isDark ? "#7F1D1D" : "#FEE2E2",
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 8,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <MaterialIcons
              name="delete-outline"
              size={20}
              color={isDark ? "#FCA5A5" : "#DC2626"}
            />
          </Pressable>
        </View>

        <Text
          style={[
            styles.noteText,
            { color: isDark ? "#FFFFFF" : "#111827", marginBottom: 12 },
          ]}
        >
          {note.text}
        </Text>

        {note.labels && note.labels.length > 0 && (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 12,
            }}
          >
            {note.labels.map((label) => (
              <View
                key={label}
                style={[
                  styles.labelBadge,
                  {
                    backgroundColor: isDark ? "#581C87" : "#F3E8FF",
                    borderRadius: 9999,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.labelBadgeText,
                    { color: isDark ? "#E9D5FF" : "#6B21A8" },
                  ]}
                >
                  {label}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: isDark ? "#374151" : "#E5E7EB",
          }}
        >
          <Text style={[styles.dateText, { color: isDark ? "#9CA3AF" : "#6B7280" }]}>
            {formatDate(note.timestamp)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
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
  labelBadge: {},
  labelBadgeText: {
    fontSize: 10,
    fontWeight: "600",
  },
  dateText: {
    fontSize: 13,
  },
  deleteButton: {
    alignItems: "center",
    justifyContent: "center",
  },
});
