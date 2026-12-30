import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import ts from "typescript";

// Node strips TypeScript but needs a JSX transform for the actual Next form.
const hooks = registerHooks({
  load(url, context, next) {
    if (!url.endsWith(".tsx")) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
      fileName: url,
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
      },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});
const { ProfileForm } = await import("../app/perfil/profile-form.tsx");
hooks.deregister();

const dom = new JSDOM('<!doctype html><html lang="pt-BR"><title>Perfil</title><main></main></html>', {
  url: "http://127.0.0.1:3000/perfil",
});
const { window } = dom;
const { document, FormData } = window;
Object.assign(globalThis, { window, document, FormData, IS_REACT_ACT_ENVIRONMENT: true });
const { createRoot } = await import("react-dom/client");
const { default: axe } = await import("axe-core");

for (const editing of [false, true]) {
  test(editing ? "editing preserves input on conflict" : "registration keeps its retry key", async (t) => {
    const initial = editing
      ? { id: "test", handle: "ana", display_name: "Ana", bio: "", timezone: "UTC", preferred_unit: "kg" }
      : null;
    const requests = [];
    async function save(data, key) {
      requests.push({ body: Object.fromEntries(data), key });
      if (requests.length === 1) throw Error("offline");
      return { state: editing ? "stale" : "conflict" };
    }
    const main = document.querySelector("main");
    const root = createRoot(main);
    t.after(() => act(() => root.unmount()));
    await act(async () => root.render(createElement(ProfileForm, { initial, save })));
    const form = main.querySelector("form");
    const { display_name: name, handle, bio, timezone } = form.elements;
    name.value = "   ";
    assert.equal(name.checkValidity(), false);
    name.value = "Ana";
    handle.value = "ab";
    assert.equal(handle.checkValidity(), false);
    handle.value = "ana_2";
    if (editing) {
      timezone.value = " ";
      assert.equal(timezone.checkValidity(), false);
      timezone.value = "UTC";
      bio.value = "Texto não enviado";
    }
    assert.equal(form.checkValidity(), true);
    await act(async () => form.requestSubmit());
    assert.match(main.querySelector('[role="status"]').textContent, /mantidos/);
    assert.equal(handle.value, "ana_2");
    await act(async () => form.requestSubmit());
    assert.equal(requests.length, 2);
    assert.deepEqual(requests[0], requests[1]);
    if (editing) {
      assert.equal(bio.value, "Texto não enviado");
      assert.match(main.querySelector("a").textContent, /recarregar/);
    } else {
      assert.match(main.querySelector('[role="status"]').textContent, /Identificador em uso/);
      handle.value = "ana_3";
      await act(async () => form.requestSubmit());
      assert.notEqual(requests[2].key, requests[1].key);
    }
    // jsdom has no layout engine. Contrast is tested in design-tokens.
    const { violations } = await axe.run(main, { rules: { "color-contrast": { enabled: false } } });
    assert.deepEqual(
      violations.map((v) => v.id),
      [],
    );
  });
}
