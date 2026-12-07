// The old fallback pointed at foursquarevgc.org/privacy and /terms,
// which do not exist (404). These default to the ChurchPlus
// policies already in .env; override per build with the
// EXPO_PUBLIC_* variables once the church publishes its own pages.
export const PRIVACY_URL =
  process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL ||
  "https://www.churchplus.com/privacy-policy";

export const TERMS_URL =
  process.env.EXPO_PUBLIC_TERMS_URL ||
  "https://www.churchplus.com/terms-of-service";
