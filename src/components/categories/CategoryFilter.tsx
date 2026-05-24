import type { Category } from "@/types";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View, useColorScheme } from "react-native";

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  onAddCategory: () => void;
}

/**
 * Category filter component with chips for filtering notes
 */
export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  onAddCategory,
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
                borderRadius: 9999,
                paddingHorizontal: 16,
                paddingVertical: 8,
                backgroundColor:
                  selectedCategory === null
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
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    selectedCategory === null ? "#FFFFFF" : isDark ? "#D1D5DB" : "#374151",
                },
              ]}
            >
              All
            </Text>
          </TouchableOpacity>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              onPress={() => onSelectCategory(category.id)}
              style={[
                styles.categoryFilterChip,
                {
                  borderRadius: 9999,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  backgroundColor:
                    selectedCategory === category.id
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
              <Text
                style={[
                  styles.chipText,
                  {
                    color:
                      selectedCategory === category.id
                        ? "#FFFFFF"
                        : isDark
                          ? "#D1D5DB"
                          : "#374151",
                  },
                ]}
              >
                {category.icon} {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity
          onPress={onAddCategory}
          style={[
            styles.addCategoryButton,
            {
              backgroundColor: isDark ? "#7C3AED" : "#A855F7",
              borderRadius: 9999,
              paddingHorizontal: 12,
              paddingVertical: 6,
              marginLeft: 8,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
            },
          ]}
          activeOpacity={0.8}
        >
          <MaterialIcons name="add" size={16} color="#FFFFFF" />
          <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "600" }}>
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
  },
  addCategoryButton: {},
});
