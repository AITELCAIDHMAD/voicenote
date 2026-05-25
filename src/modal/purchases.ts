import Purchases, { LOG_LEVEL } from "react-native-purchases";

let initialized = false;

export const initPurchases = async () => {
  if (initialized) return;

  // for dev2
  if (__DEV__) {
    Purchases.setLogLevel(LOG_LEVEL.VERBOSE);
  }

  let apiKey = "appl_KoJZysytJIxcREyQmRzTCmgNNUk";

  if (__DEV__) {
    apiKey = "test_ARMueCohGHvOVnjUHofnRKltCPn";
  }

  await Purchases.configure({ apiKey });

  initialized = true;
};

export const userHasActivePlan = async (): Promise<boolean> => {
  try {
    const info = await Purchases.getCustomerInfo();
    // Check for active pro entitlement under either a custom or default key
    return !!info.entitlements.active["VoiceNote Pro"]; // Custom entitlement identifier
  } catch (e) {
    // If an error occurs, assume no active plan
    return false;
  }
};
