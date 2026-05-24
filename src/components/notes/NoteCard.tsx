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
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View
        style={[
          styles.noteCard,
          {
            backgroundColor: isDark ? "#1F2937" : "#FAFAFA",
            borderRadius: 12,
            marginBottom: 12,
            borderWidth: 0,
          },
        ]}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
            <View
              style={{
                width: 3,
                height: 20,
                borderRadius: 2,
                backgroundColor: color.value,
                marginRight: 10,
              }}
            />
            <Text style={[styles.categoryBadge, { fontSize: 13, color: isDark ? "#D1D1D6" : "#86868B" }]}>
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
                backgroundColor: "transparent",
                borderRadius: 20,
                width: 32,
                height: 32,
                opacity: pressed ? 0.5 : 1,
              },
            ]}
          >
            <MaterialIcons
              name="delete-outline"
              size={20}
              color={isDark ? "#FCA5A5" : "#FF3B30"}
            />
          </Pressable>
        </View>

        <Text
          style={[
            styles.noteText,
            { color: isDark ? "#FFFFFF" : "#1D1D1F", marginBottom: 12 },
          ]}
        >
          {note.text}
        </Text>

        {note.labels && note.labels.length > 0 && (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 6,
              marginBottom: 12,
            }}
          >
            {note.labels.map((label) => (
              <View
                key={label}
                style={[
                  styles.labelBadge,
                  {
                    backgroundColor: isDark ? "#581C87" : "#F5F5F7",
                    borderRadius: 6,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.labelBadgeText,
                    { color: isDark ? "#E9D5FF" : "#86868B", fontWeight: "500" },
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
            marginTop: 4,
          }}
        >
          <Text style={[styles.dateText, { color: isDark ? "#9CA3AF" : "#86868B" }]}>
            {formatDate(note.timestamp)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  noteCard: {
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  categoryBadge: {
    fontSize: 13,
    fontWeight: "500",
    letterSpacing: -0.2,
  },
  noteText: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "400",
    letterSpacing: -0.3,
  },
  labelBadge: {},
  labelBadgeText: {
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: -0.1,
  },
  dateText: {
    fontSize: 12,
    fontWeight: "400",
    letterSpacing: -0.1,
  },
  deleteButton: {
    alignItems: "center",
    justifyContent: "center",
  },
});
