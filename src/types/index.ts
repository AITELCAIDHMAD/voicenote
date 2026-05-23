export interface Note {
  id: string;
  text: string;
  timestamp: number;
  labels: string[];
  color: string;
  categoryId: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export const NOTE_COLORS = [
  { id: "blue", value: "#3B82F6", light: "#DBEAFE", dark: "#1E40AF" },
  { id: "purple", value: "#8B5CF6", light: "#EDE9FE", dark: "#6D28D9" },
  { id: "green", value: "#10B981", light: "#D1FAE5", dark: "#047857" },
  { id: "yellow", value: "#F59E0B", light: "#FEF3C7", dark: "#D97706" },
  { id: "red", value: "#EF4444", light: "#FEE2E2", dark: "#DC2626" },
  { id: "pink", value: "#EC4899", light: "#FCE7F3", dark: "#DB2777" },
  { id: "gray", value: "#6B7280", light: "#F3F4F6", dark: "#374151" },
] as const;

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "general", name: "General", icon: "📝" },
  { id: "work", name: "Work", icon: "💼" },
  { id: "personal", name: "Personal", icon: "👤" },
  { id: "ideas", name: "Ideas", icon: "💡" },
];
