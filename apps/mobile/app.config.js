module.exports = {
  name: require("@fithub/design-tokens").appName,
  slug: "fithub-mobile",
  platforms: ["android", "ios"],
  ios: { bundleIdentifier: "test.fithub.mobile" },
  android: { package: "test.fithub.mobile" },
  plugins: [
    "./plugins/withShortObjectPaths",
    ["react-native-auth0", { domain: process.env.EXPO_PUBLIC_AUTH0_DOMAIN || "example.invalid" }],
    ["expo-build-properties", { android: { minSdkVersion: 26 } }],
  ],
};
