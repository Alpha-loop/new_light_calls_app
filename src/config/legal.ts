// Policy pages shown from Login, Sign Up, Settings and About.
// Override per build with the EXPO_PUBLIC_* variables in .env; the
// defaults below are the ChurchPlus pages, so the links still work
// if a build is made without them.
export const PRIVACY_URL =
  process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL ||
  "https://my.churchplus.co/privacy-policy";

export const TERMS_URL =
  process.env.EXPO_PUBLIC_TERMS_URL ||
  "https://my.churchplus.co/terms-of-service";