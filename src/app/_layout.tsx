import "../global.css";
import { Slot } from "expo-router";
import { View } from "@/tw";

export default function Layout() {
  return (
    <View className="flex flex-1 bg-gray-50 dark:bg-gray-900">
      <Slot />
    </View>
  );
}
