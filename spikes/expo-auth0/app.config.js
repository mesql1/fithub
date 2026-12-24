module.exports = {
  name: "FitHub · Identidade",
  slug: "fithub-auth-probe",
  platforms: ["android", "ios"],
  ios: { bundleIdentifier: "test.fithub.identity" },
  android: { package: "test.fithub.identity" },
  plugins: [
    ["react-native-auth0", { domain: process.env.EXPO_PUBLIC_AUTH0_DOMAIN || "example.invalid" }],
    ["expo-build-properties", { android: { minSdkVersion: 26 } }],
  ],
};
