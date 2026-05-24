import type { Category, Note, NoteColor } from "@/types";
import { NOTE_COLORS } from "@/types";

/**
 * Get color configuration by ID
 */
export const getColorById = (colorId: string): NoteColor => {
  return NOTE_COLORS.find((c) => c.id === colorId) || NOTE_COLORS[0];
};

/**
 * Get category by ID
 */
export const getCategoryById = (
  categories: Category[],
  categoryId: string
): Category => {
  return categories.find((c) => c.id === categoryId) || categories[0];
};

/**
 * Filter notes by category
 */
export const filterNotesByCategory = (
  notes: Note[],
  categoryId: string | null
): Note[] => {
  if (!categoryId) return notes;
  return notes.filter((note) => note.categoryId === categoryId);
};
