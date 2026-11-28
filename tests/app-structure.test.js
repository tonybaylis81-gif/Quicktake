import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const moduleScript = html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];

test("the application is one complete HTML document with one module script", () => {
  assert.ok(moduleScript, "module script must exist");
  assert.equal((html.match(/<!doctype html>/gi) || []).length, 1);
  assert.equal((html.match(/<\/html>/gi) || []).length, 1);
  assert.equal((html.match(/<script type="module">/gi) || []).length, 1);
});

test("the application module parses as JavaScript", () => {
  assert.ok(moduleScript, "module script must exist");
  const withoutImports = moduleScript.replace(/^import\s+.*?;\s*$/gm, "");
  assert.doesNotThrow(() => new vm.Script(withoutImports), "inline application JavaScript must parse");
});

test("the guided workflow supports backward and forward navigation", () => {
  assert.match(moduleScript, /function render\(\)/);
  assert.match(moduleScript, /\$\("back"\)\.onclick=\(\)=>[\s\S]*?step--[\s\S]*?render\(\)/);
  assert.match(moduleScript, /\$\("next"\)\.onclick=\(\)=>[\s\S]*?step\+\+[\s\S]*?render\(\)/);
});

test("the final project draft includes the captured project data", () => {
  for (const field of [
    "job", "kind", "stage", "condition", "components",
    "products", "materialRequirements", "materialTakeoff", "scope",
    "estimateItems", "estimateSettings", "estimate"
  ]) {
    assert.match(moduleScript, new RegExp("\\b" + field + "\\s*:"));
  }
  assert.match(moduleScript, /,room,components,products,materialRequirements,materialTakeoff,scope,estimateItems,estimateSettings,estimate:lastEstimate/);
  assert.match(moduleScript, /localStorage\.setItem\("quicktake-draft",JSON\.stringify\(all\)\)/);
});

test("the final review displays material takeoff quantities, stock and direct cost", () => {
  assert.match(html, /id="materialResult"/);
  assert.match(moduleScript, /materialTakeoff\.map\(x=>[\s\S]*?x\.productName[\s\S]*?x\.stockStatus[\s\S]*?x\.available[\s\S]*?x\.quantity[\s\S]*?x\.directCost/);
});
