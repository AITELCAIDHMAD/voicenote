import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { create } from "zustand";

type AppState = {
  // Hydration status
  _hasHydrated: boolean;
  setHasHydrated: (hasHydrated: boolean) => void;

  // Manual persistence functions
  hydrate: () => Promise<void>;
  persistState: () => Promise<void>;

  // show paywall Modal
  showPaywallModal: number;
  setShowPaywallModal: (showPaywallModal: number) => void;

  // has active plan
  hasActivePlan: boolean;
  setHasActivePlan: (hasActivePlan: boolean) => void;
};

const STORAGE_KEY = "app-storage";

export const useGlobalStore = create<AppState>((set, get) => ({
  _hasHydrated: false,
  setHasHydrated: (hasHydrated: boolean) => set({ _hasHydrated: hasHydrated }),

  hydrate: async () => {
    try {
      let raw: string | null = null;
      if (Platform.OS === "web") {
        raw = localStorage.getItem(STORAGE_KEY);
      } else {
        raw = await AsyncStorage.getItem(STORAGE_KEY);
      }
      if (raw) {
        const data = JSON.parse(raw);
        set({});
      }
    } catch (e) {
      console.error("Failed to hydrate store", e);
    }
    set({ _hasHydrated: true });
  },

  persistState: async () => {
    try {
      const data = JSON.stringify({});
      if (Platform.OS === "web") {
        localStorage.setItem(STORAGE_KEY, data);
      } else {
        await AsyncStorage.setItem(STORAGE_KEY, data);
      }
    } catch (e) {
      console.error("Failed to persist state", e);
    }
  },
  showPaywallModal: 0,
  setShowPaywallModal: (showPaywallModal: number) => {
    set({ showPaywallModal });
    get().persistState();
  },

  hasActivePlan: false,
  setHasActivePlan: (hasActivePlan: boolean) => {
    set({ hasActivePlan });
    get().persistState();
  },
}));
