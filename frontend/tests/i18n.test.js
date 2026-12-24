import assert from "node:assert/strict";
import test from "node:test";
import { priorityLabel, toCsv } from "../src/lib/export.js";
import { getLang, setLang } from "../src/lib/i18n.js";

test("English is the default and Indonesian changes exported labels", () => {
  assert.equal(getLang(), "en");
  assert.equal(priorityLabel("tinggi"), "high");
  assert.match(toCsv([]), /"Priority","Owner"/);
  setLang("id");
  assert.equal(priorityLabel("tinggi"), "tinggi");
  assert.match(toCsv([]), /"Prioritas","PIC"/);
  setLang("en");
});
