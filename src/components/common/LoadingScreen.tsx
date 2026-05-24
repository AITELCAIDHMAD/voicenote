import React from "react";
import { ActivityIndicator, StyleSheet, Text, View, useColorScheme } from "react-native";

/**
 * Loading screen component
 */
export const LoadingScreen: React.FC = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: isDark ? "#111827" : "#F9FAFB",
      }}
    >
      <View style={{ alignItems: "center" }}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text
          style={[
            styles.loadingText,
            {
              color: isDark ? "#9CA3AF" : "#4B5563",
              marginTop: 16,
              fontWeight: "500",
            },
          ]}
        >
          Loading your notes...
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  loadingText: {
    fontSize: 16,
  },
});
