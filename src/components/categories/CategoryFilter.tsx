import type { Category } from "@/types";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View, useColorScheme } from "react-native";

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  onAddCategory: () => void;
  onDeleteCategory: (categoryId: string) => void;
}

/**
 * Category filter component with chips for filtering notes
 */
export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  onAddCategory,
  onDeleteCategory,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, flex: 1 }}>
          <TouchableOpacity
            onPress={() => onSelectCategory(null)}
            style={[
              styles.categoryFilterChip,
              {
                borderRadius: 20,
                paddingHorizontal: 16,
                paddingVertical: 8,
                backgroundColor:
                  selectedCategory === null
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
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    selectedCategory === null ? "#FFFFFF" : isDark ? "#D1D1D6" : "#1D1D1F",
                  fontWeight: selectedCategory === null ? "600" : "400",
                },
              ]}
            >
              All
            </Text>
          </TouchableOpacity>
          {categories.map((category) => (
            <View key={category.id} style={{ flexDirection: "row", alignItems: "center" }}>
              <TouchableOpacity
                onPress={() => onSelectCategory(category.id)}
                style={[
                  styles.categoryFilterChip,
                  {
                    borderRadius: 20,
                    paddingLeft: 16,
                    paddingRight: 12,
                    paddingVertical: 8,
                    backgroundColor:
                      selectedCategory === category.id
                        ? isDark
                          ? "#007AFF"
                          : "#007AFF"
                        : isDark
                          ? "#374151"
                          : "#F5F5F7",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                  },
                ]}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color:
                        selectedCategory === category.id
                          ? "#FFFFFF"
                          : isDark
                            ? "#D1D1D6"
                            : "#1D1D1F",
                      fontWeight: selectedCategory === category.id ? "600" : "400",
                    },
                  ]}
                >
                  {category.icon} {category.name}
                </Text>
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    onDeleteCategory(category.id);
                  }}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    backgroundColor: selectedCategory === category.id
                      ? "rgba(255, 255, 255, 0.3)"
                      : isDark
                        ? "rgba(255, 255, 255, 0.1)"
                        : "rgba(0, 0, 0, 0.1)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <MaterialIcons
                    name="close"
                    size={12}
                    color={
                      selectedCategory === category.id
                        ? "#FFFFFF"
                        : isDark
                          ? "#9CA3AF"
                          : "#86868B"
                    }
                  />
                </TouchableOpacity>
              </TouchableOpacity>
            </View>
          ))}
        </View>
        <TouchableOpacity
          onPress={onAddCategory}
          style={[
            styles.addCategoryButton,
            {
              backgroundColor: isDark ? "#7C3AED" : "#007AFF",
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 8,
              marginLeft: 8,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
            },
          ]}
          activeOpacity={0.8}
        >
          <MaterialIcons name="add" size={16} color="#FFFFFF" />
          <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "500", letterSpacing: -0.2 }}>
            Category
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  categoryFilterChip: {},
  chipText: {
    fontSize: 14,
    letterSpacing: -0.2,
  },
  addCategoryButton: {},
});
