import React from "react";
import { StyleSheet, Text, View, useColorScheme } from "react-native";

interface HeaderProps {
  noteCount: number;
}

/**
 * Header component with app title and note count
 */
export const Header: React.FC<HeaderProps> = ({ noteCount }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View style={[styles.header, { marginBottom: 16, marginTop: 8 }]}>
      <Text
        style={[
          styles.title,
          { color: isDark ? "#FFFFFF" : "#111827", marginBottom: 4, fontWeight: "bold" },
        ]}
      >
        Voice Notes
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View style={[styles.badge, { borderRadius: 9999, backgroundColor: "#3B82F6" }]} />
        <Text
          style={[
            styles.noteCount,
            { color: isDark ? "#9CA3AF" : "#4B5563", fontWeight: "500" },
          ]}
        >
          {noteCount} {noteCount === 1 ? "note" : "notes"}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: 20,
    marginTop: 8,
  },
  title: {
    fontSize: 40,
    letterSpacing: -0.5,
  },
  badge: {
    width: 8,
    height: 8,
  },
  noteCount: {
    fontSize: 17,
  },
});
