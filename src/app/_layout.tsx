import { View } from "@/tw";
import { Slot } from "expo-router";
import "../global.css";

export default function Layout() {
  return (
    <View className="flex flex-1 bg-gray-50 dark:bg-gray-900">
      <Slot />
    </View>
  );
}
