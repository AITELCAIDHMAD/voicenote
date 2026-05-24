import React, { useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";

interface AddCategoryModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (name: string, icon: string) => void;
}

const AVAILABLE_ICONS = [
  "📌",
  "📝",
  "💼",
  "👤",
  "💡",
  "🎯",
  "📚",
  "🏠",
  "✈️",
  "❤️",
  "⭐",
  "🎨",
  "🎵",
  "💰",
  "🏋️",
  "🍔",
  "🎮",
  "📱",
  "💻",
  "🚗",
  "🌟",
  "🔥",
  "✅",
  "📊",
  "🎓",
  "🏆",
  "🌱",
  "☕",
  "🎬",
  "📷",
  "🛒",
  "🎁",
  "🔔",
  "📅",
  "🗂️",
  "📌",
  "🔑",
  "💊",
  "🏥",
  "✏️",
];

/**
 * Modal for adding a new category
 */
export const AddCategoryModal: React.FC<AddCategoryModalProps> = ({
  visible,
  onClose,
  onAdd,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [categoryName, setCategoryName] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("📌");

  const handleAdd = () => {
    if (!categoryName.trim()) return;
    onAdd(categoryName, selectedIcon);
    setCategoryName("");
    setSelectedIcon("📌");
  };

  const handleClose = () => {
    setCategoryName("");
    setSelectedIcon("📌");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View
        style={[
          styles.modalOverlay,
          {
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.6)",
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <View
          style={[
            styles.categoryModalContent,
            {
              backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
              borderRadius: 24,
              margin: 20,
              width: "90%",
              maxWidth: 448,
            },
          ]}
        >
          <Text
            style={[
              styles.modalTitle,
              {
                color: isDark ? "#FFFFFF" : "#111827",
                marginBottom: 20,
                fontWeight: "bold",
              },
            ]}
          >
            Add Category
          </Text>
          <TextInput
            value={categoryName}
            onChangeText={setCategoryName}
            style={[
              styles.categoryInput,
              {
                backgroundColor: isDark ? "#111827" : "#F9FAFB",
                color: isDark ? "#FFFFFF" : "#111827",
                borderRadius: 16,
                paddingHorizontal: 16,
                paddingVertical: 12,
                marginBottom: 12,
                borderWidth: 2,
                borderColor: isDark ? "#374151" : "#E5E7EB",
              },
            ]}
            placeholder="Category name..."
            placeholderTextColor="#9CA3AF"
          />
          <View style={{ marginBottom: 16 }}>
            <Text
              style={[
                styles.iconLabel,
                {
                  color: isDark ? "#D1D5DB" : "#374151",
                  fontWeight: "600",
                  marginBottom: 8,
                },
              ]}
            >
              Choose an icon
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center", alignItems: "center", maxHeight: 200, overflowY: "auto" }}>
              {AVAILABLE_ICONS.map((icon) => (
                <TouchableOpacity
                  key={icon}
                  onPress={() => setSelectedIcon(icon)}
                  style={[
                    styles.iconButton,
                    {
                      borderRadius: 12,
                      backgroundColor:
                        selectedIcon === icon
                          ? isDark
                            ? "#2563EB"
                            : "#3B82F6"
                          : isDark
                            ? "#374151"
                            : "#E5E7EB",
                    },
                  ]}
                  activeOpacity={0.7}
                >
                  <Text style={styles.iconEmoji}>{icon}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              onPress={handleClose}
              style={[
                styles.modalButton,
                {
                  flex: 1,
                  backgroundColor: isDark ? "#374151" : "#F3F4F6",
                  borderRadius: 16,
                },
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.modalButtonText,
                  {
                    color: isDark ? "#E5E7EB" : "#374151",
                    textAlign: "center",
                    fontWeight: "bold",
                  },
                ]}
              >
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleAdd}
              style={[
                styles.modalButton,
                {
                  flex: 1,
                  backgroundColor: isDark ? "#7C3AED" : "#A855F7",
                  borderRadius: 16,
                },
              ]}
              activeOpacity={0.9}
              disabled={!categoryName.trim()}
            >
              <Text
                style={[
                  styles.modalButtonText,
                  {
                    color: "#FFFFFF",
                    textAlign: "center",
                    fontWeight: "bold",
                  },
                ]}
              >
                Add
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
  categoryModalContent: {
    padding: 28,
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
  categoryInput: {
    fontSize: 16,
  },
  iconLabel: {
    fontSize: 15,
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  iconEmoji: {
    fontSize: 24,
  },
  modalButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  modalButtonText: {
    fontSize: 16,
  },
});
