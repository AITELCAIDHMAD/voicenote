import Paywall from "@/modal/pricingModal";
import { initPurchases, userHasActivePlan } from "@/modal/purchases";
import { useGlobalStore } from "@/modal/zustend";
import { View } from "@/tw";
import { Slot } from "expo-router";
import { useEffect } from "react";
import "../global.css";

export default function Layout() {


  const hydrate = useGlobalStore((state) => state.hydrate);
  const _hasHydrated = useGlobalStore((state) => state._hasHydrated);
  const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);
  const setHasActivePlan = useGlobalStore((state) => state.setHasActivePlan);
  const showModal = useGlobalStore((state) => state.showPaywallModal);
  const setShowModal = useGlobalStore((state) => state.setShowPaywallModal);
  useEffect(() => {

    const init = async () => {
      await hydrate()

    }
    init()
  }, [])

  // only one time
  useEffect(() => {
    (async () => {

      if (hasActivePlan) {
        return;
      }


      await initPurchases();
      
      // Check subscription status and update store
      const isPro = await userHasActivePlan();
      if (isPro) {
        setHasActivePlan(true);
      }
    })();
  }, [hasActivePlan]);


  if (!_hasHydrated) {
    return null;
  }

  return (
    <View className="flex flex-1 bg-gray-50 dark:bg-gray-900">
      <Slot />
      {showModal > 0 && !hasActivePlan && <Paywall onClose={() => setShowModal(0)} />}

    </View>
  );
}
