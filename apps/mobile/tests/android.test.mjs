import assert from "node:assert/strict";
import test from "node:test";
import plugin from "../plugins/withShortObjectPaths.js";

test("limits CMake object paths once on Windows only", () => {
  const input = { language: "groovy", contents: "android { defaultConfig { minSdkVersion 26 } }" };
  const contents = plugin.configurePaths(input, "win32");
  assert.match(contents, /cmake .*"-DCMAKE_OBJECT_PATH_MAX=250"/);
  assert.ok(contents.includes("minSdkVersion 26"));
  assert.equal(plugin.configurePaths({ ...input, contents }, "win32"), contents);
  assert.equal(plugin.configurePaths(input, "linux"), input.contents);
  assert.throws(() => plugin.configurePaths({ ...input, contents: "" }, "win32"), /defaultConfig/);
});
