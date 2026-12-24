import assert from "node:assert/strict";
import test from "node:test";
import { googleCalendarUrl, toCsv, toIcs } from "../src/lib/export.js";
import { readEvents } from "../src/lib/sse.js";

const item = { person: "Sarah", task: "Desain, mockup", deadline: "Jumat", due_date: "2026-12-31" };

test("SSE events survive chunks split mid-message", async () => {
  const bytes = new TextEncoder().encode('data: {"text":"héllo"}\n\ndata: {"text":"b"}\n\n');
  const stream = new ReadableStream({
    start(controller) {
      for (const byte of bytes) controller.enqueue(new Uint8Array([byte]));
      controller.close();
    },
  });
  const seen = [];
  await readEvents(stream, (e) => seen.push(e.text));
  assert.deepEqual(seen, ["héllo", "b"]);
});

test("CSV neutralises spreadsheet formulas", () => {
  assert.match(toCsv([{ ...item, task: '=HYPERLINK("x")' }]), /"'=HYPERLINK\(""x""\)"/);
});

test("calendar export uses all-day events and skips undated items", () => {
  const ics = toIcs([item, { ...item, due_date: null }], new Date("2026-01-01T00:00:00Z"));
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 1);
  assert.match(ics, /DTEND;VALUE=DATE:20270101/);
  assert.match(ics, /SUMMARY:Sarah: Desain\\, mockup/);
  assert.match(googleCalendarUrl(item), /dates=20261231%2F20270101/);
});
