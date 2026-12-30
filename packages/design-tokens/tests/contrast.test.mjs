import assert from "node:assert/strict";
import test from "node:test";
import { colors, touchTarget } from "../src/index.ts";

function luminance(hex) {
  return hex
    .slice(1)
    .match(/../g)
    .reduce((sum, pair, i) => {
      const c = parseInt(pair, 16) / 255;
      return sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    }, 0);
}

test("body text has AA contrast and controls allow a 48 unit target", () => {
  const ratio = (light, dark) => (luminance(light) + 0.05) / (luminance(dark) + 0.05);
  for (const fg of ["text", "muted", "accent", "warning", "danger", "focus"]) {
    for (const bg of ["background", "surface"]) assert.ok(ratio(colors[fg], colors[bg]) >= 4.5);
  }
  assert.ok(ratio(colors.accent, colors.onAccent) >= 4.5);
  for (const bg of ["background", "surface"]) {
    assert.ok(ratio(colors.border, colors[bg]) >= 3, "control border on " + bg);
  }
  assert.ok(touchTarget >= 48);
});
