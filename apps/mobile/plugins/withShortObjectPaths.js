// Hash long codegen paths before they reach Ninja's Windows path limit.
function configurePaths(gradle, platform) {
  const arg = "-DCMAKE_OBJECT_PATH_MAX=250";
  if (platform !== "win32" || gradle.contents.includes(arg)) return gradle.contents;
  const block = /defaultConfig\s*\{/;
  if (gradle.language !== "groovy" || !block.test(gradle.contents)) {
    throw new Error("Expected Android app defaultConfig in build.gradle");
  }
  return gradle.contents.replace(block,
    `$&\n        externalNativeBuild { cmake { arguments "${arg}" } }`);
}

module.exports = function withShortObjectPaths(config) {
  if (process.platform !== "win32") return config;
  const { withAppBuildGradle } = require("expo/config-plugins");
  return withAppBuildGradle(config, app => {
    app.modResults.contents = configurePaths(app.modResults, process.platform);
    return app;
  });
};

module.exports.configurePaths = configurePaths;
