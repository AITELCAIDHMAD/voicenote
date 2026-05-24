import React, { useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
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
  "🔧",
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
              borderRadius: 20,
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
                color: isDark ? "#FFFFFF" : "#1D1D1F",
                marginBottom: 20,
                fontWeight: "600",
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
                backgroundColor: isDark ? "#111827" : "#F5F5F7",
                color: isDark ? "#FFFFFF" : "#1D1D1F",
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
                marginBottom: 16,
                borderWidth: 0,
              },
            ]}
            placeholder="Category name..."
            placeholderTextColor="#86868B"
          />
          <View style={{ marginBottom: 16 }}>
            <Text
              style={[
                styles.iconLabel,
                {
                  color: isDark ? "#D1D5DB" : "#1D1D1F",
                  fontWeight: "500",
                  marginBottom: 12,
                  fontSize: 14,
                  letterSpacing: -0.2,
                },
              ]}
            >
              Choose an icon
            </Text>
            <ScrollView
              style={{ maxHeight: 200 }}
              showsVerticalScrollIndicator={true}
              contentContainerStyle={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 8,
                paddingBottom: 8,
              }}
            >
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
                            ? "#007AFF"
                            : "#007AFF"
                          : isDark
                            ? "#374151"
                            : "#F5F5F7",
                    },
                  ]}
                  activeOpacity={0.7}
                >
                  <Text style={styles.iconEmoji}>{icon}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              onPress={handleClose}
              style={[
                styles.modalButton,
                {
                  flex: 1,
                  backgroundColor: isDark ? "#374151" : "#F5F5F7",
                  borderRadius: 12,
                },
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.modalButtonText,
                  {
                    color: isDark ? "#E5E7EB" : "#1D1D1F",
                    textAlign: "center",
                    fontWeight: "500",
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
                  backgroundColor: isDark ? "#7C3AED" : "#007AFF",
                  borderRadius: 12,
                  opacity: !categoryName.trim() ? 0.5 : 1,
                },
              ]}
              activeOpacity={0.8}
              disabled={!categoryName.trim()}
            >
              <Text
                style={[
                  styles.modalButtonText,
                  {
                    color: "#FFFFFF",
                    textAlign: "center",
                    fontWeight: "600",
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
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 24,
    letterSpacing: -0.4,
  },
  categoryInput: {
    fontSize: 16,
    letterSpacing: -0.3,
  },
  iconLabel: {
    fontSize: 14,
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
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  modalButtonText: {
    fontSize: 16,
    letterSpacing: -0.3,
  },
});
