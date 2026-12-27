import assert from "node:assert/strict";
import test from "node:test";
import { demoResult, demoTranscript } from "../src/lib/demoResult.js";
import { toIcs } from "../src/lib/export.js";

const monday = new Date("2026-12-28T09:00:00Z");

test("the guest sample says plainly that it is a sample", () => {
  assert.equal(demoResult(monday).used_mock, true);
});

test("every owner in the sample result spoke in the sample transcript", () => {
  const transcript = demoTranscript();
  for (const a of demoResult(monday).action_items) assert.match(transcript, new RegExp(`^${a.person}:`, "m"), a.person);
});

test("talk share is counted from the sample transcript itself", () => {
  const stats = demoResult(monday).speaker_stats;
  assert.deepEqual(stats.map((s) => s.name).sort(), ["Alex", "David", "Sarah"]);
  const words = demoTranscript().split("\n").map((l) => l.slice(l.indexOf(":") + 1).trim().split(/\s+/).length).reduce((a, b) => a + b);
  assert.equal(stats.reduce((n, s) => n + s.word_count, 0), words);
  assert.ok(Math.abs(stats.reduce((n, s) => n + s.percentage, 0) - 100) <= 1);
});

test("dated tasks fall after the meeting and export to a calendar", () => {
  const items = demoResult(monday).action_items;
  const dated = items.filter((a) => a.due_date);
  assert.ok(dated.length >= 2);
  for (const a of dated) assert.ok(a.due_date >= "2026-12-28", a.due_date);
  // "before Friday", said on a Monday
  assert.ok(dated.some((a) => a.due_date === "2027-01-01"));
  assert.equal(toIcs(items).match(/BEGIN:VEVENT/g).length, dated.length);
});
