import type { Note } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

const NOTES_STORAGE_KEY = "@voice_notes";

interface UseNotesReturn {
  notes: Note[];
  isLoading: boolean;
  saveNotes: (notes: Note[]) => Promise<void>;
  addNote: (text: string, categoryId: string) => void;
  updateNote: (updatedNote: Note) => void;
  deleteNote: (id: string) => void;
}

/**
 * Custom hook for managing notes state and persistence
 */
export const useNotes = (): UseNotesReturn => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const storedNotes = await AsyncStorage.getItem(NOTES_STORAGE_KEY);
      if (storedNotes) {
        const parsedNotes = JSON.parse(storedNotes);
        const migratedNotes = parsedNotes.map((note: any) => ({
          ...note,
          labels: note.labels || [],
          color: note.color || "blue",
          categoryId: note.categoryId || "general",
        }));
        setNotes(migratedNotes);
      }
    } catch (error) {
      console.error("Error loading notes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveNotes = async (updatedNotes: Note[]) => {
    try {
      await AsyncStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(updatedNotes));
      setNotes(updatedNotes);
    } catch (error) {
      console.error("Error saving notes:", error);
    }
  };

  const addNote = (text: string, categoryId: string) => {
    if (!text.trim()) return;

    const newNote: Note = {
      id: Date.now().toString(),
      text: text.trim(),
      timestamp: Date.now(),
      labels: [],
      color: "blue",
      categoryId: categoryId || "general",
    };

    const updatedNotes = [newNote, ...notes];
    saveNotes(updatedNotes);
  };

  const updateNote = (updatedNote: Note) => {
    const updatedNotes = notes.map((note) =>
      note.id === updatedNote.id ? updatedNote : note
    );
    saveNotes(updatedNotes);
  };

  const deleteNote = (id: string) => {
    const updatedNotes = notes.filter((note) => note.id !== id);
    saveNotes(updatedNotes);
  };

  return {
    notes,
    isLoading,
    saveNotes,
    addNote,
    updateNote,
    deleteNote,
  };
};
