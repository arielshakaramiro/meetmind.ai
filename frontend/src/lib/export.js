// Ekspor action items ke CSV, teks Slack, kalender (.ics), dan Google Calendar.
import { tr } from "./i18n.js";

// Nilai prioritas disimpan dalam bahasa Indonesia; hanya tampilannya yang diterjemahkan.
export const priorityLabel = (value) =>
  ({ tinggi: tr("high", "tinggi"), sedang: tr("medium", "sedang"), rendah: tr("low", "rendah") })[value] || value;

const compact = (date) => date.replaceAll("-", "");

function nextDay(date) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

// Cegah nilai dari transkrip dieksekusi sebagai formula di spreadsheet.
const csvCell = (value) => {
  const text = String(value ?? "");
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

export function toCsv(items) {
  const rows = items.map((a) => [priorityLabel(a.priority), a.person, a.task, a.deadline, a.due_date]);
  return [tr(["Priority", "Owner", "Task", "Deadline", "Date"], ["Prioritas", "PIC", "Tugas", "Deadline", "Tanggal"]), ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

export function toSlack(items) {
  return items
    .map((a) => `• *${a.person}*: ${a.task}${a.deadline ? ` _(${a.deadline})_` : ""}`)
    .join("\n");
}

const icsText = (value) => value.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

export function toIcs(items, stamp = new Date()) {
  const dtstamp = stamp.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const events = items.filter((a) => a.due_date).flatMap((a, i) => [
    "BEGIN:VEVENT",
    `UID:${dtstamp}-${i}@meetmind`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;VALUE=DATE:${compact(a.due_date)}`,
    `DTEND;VALUE=DATE:${compact(nextDay(a.due_date))}`,
    `SUMMARY:${icsText(`${a.person}: ${a.task}`)}`,
    "END:VEVENT",
  ]);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MeetMind//ID", ...events, "END:VCALENDAR", ""]
    .join("\r\n");
}

export function googleCalendarUrl(item) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${item.person}: ${item.task}`,
    dates: `${compact(item.due_date)}/${compact(nextDay(item.due_date))}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function download(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}
