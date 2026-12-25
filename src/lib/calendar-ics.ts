import { formatPaperCode, parseExamDateTime } from "@/lib/calendar-utils";
import type { CalendarExamEntry, ReminderDayOption } from "@/types/calendar";

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function toIcsUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

/**
 * Generates an RFC 5545 compliant .ics calendar string compatible with
 * Google Calendar, Apple Calendar, and Outlook.
 */
export function generateExamsIcs(
  exams: CalendarExamEntry[],
  reminderDays: ReminderDayOption[] = [7, 3, 1],
  now: Date = new Date()
): string {
  const dtStamp = toIcsUtcStamp(now);
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SuggestionHub by SN Security//MAKAUT Academic Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:SuggestionHub — MAKAUT Academic Calendar",
  ];

  for (const exam of exams) {
    const startUtc = toIcsUtcStamp(parseExamDateTime(exam.examDate, exam.startTime));
    const endUtc = toIcsUtcStamp(parseExamDateTime(exam.examDate, exam.endTime));
    const codeLabel = exam.paperCode ? `${exam.paperCode} — ` : "";
    const ugLabel = exam.ugCode ? ` UG ${exam.ugCode}` : "";
    const summary = `${codeLabel}${exam.subjectName} (${exam.department}${ugLabel} Sem ${exam.semester})`;
    const description = [
      `Paper Code: ${formatPaperCode(exam.paperCode)}`,
      `Subject: ${exam.subjectName}`,
      `Department: ${exam.department}${exam.ugCode ? ` (UG Code ${exam.ugCode})` : ""}`,
      `Semester: ${exam.semester}`,
      `Type: ${exam.examinationType}`,
      `Academic Session: ${exam.academicSession}`,
      `Routine Version: ${exam.routineVersion}`,
      `Verification Status: ${exam.verificationStatus}`,
      exam.sourceDocument ? `Source: ${exam.sourceDocument}` : "",
      exam.ambiguityNote ? `Note: ${exam.ambiguityNote}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${escapeIcsText(exam.id)}@suggestion-sn-security`);
    lines.push(`DTSTAMP:${dtStamp}`);
    lines.push(`DTSTART:${startUtc}`);
    lines.push(`DTEND:${endUtc}`);
    lines.push(`SUMMARY:${escapeIcsText(summary)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(description)}`);
    lines.push(`STATUS:${exam.verificationStatus === "verified" ? "CONFIRMED" : "TENTATIVE"}`);

    for (const days of reminderDays) {
      lines.push("BEGIN:VALARM");
      lines.push(`TRIGGER:-P${days}D`);
      lines.push("ACTION:DISPLAY");
      lines.push(
        `DESCRIPTION:${escapeIcsText(`Exam in ${days} day${days > 1 ? "s" : ""}: ${summary}`)}`
      );
      lines.push("END:VALARM");
    }

    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

export function downloadIcsFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename.endsWith(".ics") ? filename : `${filename}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
