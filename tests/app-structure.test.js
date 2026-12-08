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
  assert.match(moduleScript, /\$\("next"\)\.onclick=async\(\)=>[\s\S]*?step\+\+[\s\S]*?render\(\)/);
});

test("the final project draft includes the captured project data", () => {
  for (const field of [
    "job", "kind", "stage", "condition", "estimate"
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

test("in-progress work autosaves locally and can be resumed", () => {
  assert.match(moduleScript, /import \{ readDrafts, saveDraft, getDraft \} from "\.\/src\/draft-store\.js"/);
  assert.match(moduleScript, /function persistProgress\(\)/);
  assert.match(moduleScript, /function resumeDraft\(id\)/);
  assert.match(moduleScript, /document\.addEventListener\("input"/);
  assert.match(moduleScript, /document\.addEventListener\("change"/);
  assert.match(moduleScript, /status:"in-progress"/);
  assert.match(html, /id="savedDrafts"/);
  assert.match(html, /id="saveStatus"/);
});

test("new estimate defaults to the required 20 percent markup", () => {
  assert.match(moduleScript, /estimateSettings = \{overheadPercent:0,markupPercent:20,taxPercent:0\}/);
  assert.match(moduleScript, /markupPercent:20/);
});

test("draft recovery persists room openings and redraws saved project lists", () => {
  assert.match(moduleScript, /data\.__openings=\(\$\("roomPreview"\)\._openings\|\|\[\]\)/);
  assert.match(moduleScript, /stepForms\[1\]\?\.__openings/);
  assert.match(moduleScript, /components\.map\(x=>/);
  assert.match(moduleScript, /materialRequirements\.map\(x=>/);
  assert.match(moduleScript, /estimateItems\.map\(x=>/);
  assert.match(moduleScript, /const drafts=readDrafts\(\)/);
});

test("site photographs use IndexedDB and can be restored for a draft", () => {
  assert.match(moduleScript, /import \{ saveDraftPhotos, readDraftPhotos \} from "\.\/src\/photo-store\.js"/);
  assert.match(moduleScript, /saveDraftPhotos\(activeDraftId,files\)/);
  assert.match(moduleScript, /readDraftPhotos\(activeDraftId\)/);
  const photoStore = readFileSync(new URL("../src/photo-store.js", import.meta.url), "utf8");
  assert.match(photoStore, /indexedDB\.open/);
  assert.match(photoStore, /15 \* 1024 \* 1024/);
  assert.match(photoStore, /slice\(0, 8\)/);
});

test("estimate finalization requires site evidence, customer details and owner authorization", () => {
  assert.match(moduleScript, /readDraftPhotos\(activeDraftId\)/);
  assert.match(moduleScript, /photoData\.scaleReferenceVisible/);
  assert.match(moduleScript, /photoData\.photoScale/);
  assert.match(moduleScript, /approvalData\.ownerApprovalConfirmed/);
  assert.match(moduleScript, /approvalData\.ownerApprovalName/);
  assert.match(moduleScript, /approvalData\.customerName/);
  assert.match(moduleScript, /approvalData\.siteAddress/);
  assert.match(moduleScript, /Finalize owner-approved estimate/);
});


test("finalization is validated by a tested gate and requires a priced estimate", () => {
  assert.match(moduleScript, /import \{ validateFinalization \} from "\.\/src\/finalization\.js"/);
  assert.match(moduleScript, /validateFinalization\(\{[\s\S]*?estimateItems,estimateSettings\}\)/);
  assert.match(moduleScript, /if\(!validation\.valid\)/);
  assert.match(moduleScript, /lastEstimate=validation\.estimate/);
  const finalization = readFileSync(new URL("../src/finalization.js", import.meta.url), "utf8");
  assert.match(finalization, /at least one priced estimate line/);
  assert.match(finalization, /quantity greater than zero/);
});

test("resuming a draft requires fresh owner authorization", () => {
  assert.match(moduleScript, /stepForms\[7\]=\{\.\.\.\(stepForms\[7\]\|\|\{\}\),ownerApprovalConfirmed:false\}/);
  assert.match(moduleScript, /Owner approval must be confirmed again/);
});

test("a completed estimate is not shown as finalized if its primary save fails", () => {
  assert.match(moduleScript, /completedSave=saveDraft\(all\)/);
  assert.match(moduleScript, /catch\(e\)\{ownerApproval=null;\$\("approvalStatus"\)[\s\S]*?return\}/);
});


test("startup photo selection explains permission and stores chosen photos with the new project", () => {
  assert.match(html, /Choose this job.s photos/);
  assert.match(html, /QuickTake can only see photographs you choose/);
  assert.match(html, /does not secretly scan your whole photo library/);
  assert.match(moduleScript, /\$\("startupPhotos"\)\.click\(\)/);
  assert.match(moduleScript, /startupPhotoFiles=Array\.from\(\$\("startupPhotos"\)\.files\|\|\[\]\)/);
  assert.match(moduleScript, /saveDraftPhotos\(activeDraftId,startupPhotoFiles\)/);
});

test("every estimating step includes plain-language instructions and a check before continuing", () => {
  assert.match(html, /id="stepCoach"/);
  assert.match(moduleScript, /const stepInstructions=\[/);
  assert.match(moduleScript, /Check before continuing:/);
  assert.equal((moduleScript.match(/\["Before continuing:/g) || []).length, 8);
});
