import type { Category } from "@/types";
import { DEFAULT_CATEGORIES } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

const CATEGORIES_STORAGE_KEY = "@voice_note_categories";

interface UseCategoriesReturn {
  categories: Category[];
  selectedCategory: string | null;
  setSelectedCategory: (categoryId: string | null) => void;
  addCategory: (name: string, icon: string) => void;
  deleteCategory: (categoryId: string) => void;
  saveCategories: (categories: Category[]) => Promise<void>;
}

/**
 * Custom hook for managing categories state and persistence
 */
export const useCategories = (): UseCategoriesReturn => {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const storedCategories = await AsyncStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (storedCategories) {
        setCategories(JSON.parse(storedCategories));
      }
    } catch (error) {
      console.error("Error loading categories:", error);
    }
  };

  const saveCategories = async (updatedCategories: Category[]) => {
    try {
      await AsyncStorage.setItem(
        CATEGORIES_STORAGE_KEY,
        JSON.stringify(updatedCategories)
      );
      setCategories(updatedCategories);
    } catch (error) {
      console.error("Error saving categories:", error);
    }
  };

  const addCategory = (name: string, icon: string) => {
    if (!name.trim()) return;

    const newCategory: Category = {
      id: Date.now().toString(),
      name: name.trim(),
      icon,
    };

    const updatedCategories = [...categories, newCategory];
    saveCategories(updatedCategories);
  };

  const deleteCategory = (categoryId: string) => {
    const updatedCategories = categories.filter((cat) => cat.id !== categoryId);
    saveCategories(updatedCategories);
    
    if (selectedCategory === categoryId) {
      setSelectedCategory(null);
    }
  };

  return {
    categories,
    selectedCategory,
    setSelectedCategory,
    addCategory,
    deleteCategory,
    saveCategories,
  };
};
