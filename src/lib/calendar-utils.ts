import type {
  CalendarDashboardStats,
  CalendarExamEntry,
  CountdownBreakdown,
  ExamConflict,
} from "@/types/calendar";
import type { DomainId, SemesterNumber } from "@/types/academic";

export interface CalendarFilterOptions {
  domainId: DomainId | "all";
  semester: SemesterNumber | "all";
  academicSession: string | "all";
  /** Filter by YYYY-MM or "all" */
  monthKey: string | "all";
  searchQuery: string;
  timing: "all" | "upcoming" | "completed";
  now?: Date;
}

/**
 * Parse an exam date (YYYY-MM-DD) and 24h time (HH:MM) in IST (+05:30).
 */
export function parseExamDateTime(examDate: string, timeHHMM: string): Date {
  const safeTime = /^\d{2}:\d{2}$/.test(timeHHMM) ? timeHHMM : "00:00";
  const parsed = new Date(`${examDate}T${safeTime}:00+05:30`);
  if (Number.isNaN(parsed.getTime())) {
    return new Date(`${examDate}T00:00:00Z`);
  }
  return parsed;
}

export function getExamMonthKey(examDate: string): string {
  return examDate.slice(0, 7);
}

export function isExamCompleted(exam: CalendarExamEntry, now: Date = new Date()): boolean {
  const end = parseExamDateTime(exam.examDate, exam.endTime);
  return end.getTime() < now.getTime();
}

export function sortExamsChronologically(exams: CalendarExamEntry[]): CalendarExamEntry[] {
  return [...exams].sort((a, b) => {
    const tA = parseExamDateTime(a.examDate, a.startTime).getTime();
    const tB = parseExamDateTime(b.examDate, b.startTime).getTime();
    return tA - tB;
  });
}

export function filterCalendarExams(
  exams: CalendarExamEntry[],
  filters: CalendarFilterOptions
): CalendarExamEntry[] {
  const now = filters.now ?? new Date();
  const q = filters.searchQuery.trim().toLowerCase();

  const filtered = exams.filter((exam) => {
    if (filters.domainId !== "all" && exam.domainId !== filters.domainId) return false;
    if (filters.semester !== "all" && exam.semester !== filters.semester) return false;
    if (
      filters.academicSession !== "all" &&
      exam.academicSession !== filters.academicSession
    ) {
      return false;
    }
    if (filters.monthKey !== "all" && getExamMonthKey(exam.examDate) !== filters.monthKey) {
      return false;
    }
    if (filters.timing === "upcoming" && isExamCompleted(exam, now)) return false;
    if (filters.timing === "completed" && !isExamCompleted(exam, now)) return false;

    if (q) {
      const match =
        exam.subjectName.toLowerCase().includes(q) ||
        (exam.paperCode ?? "").toLowerCase().includes(q) ||
        exam.department.toLowerCase().includes(q) ||
        (exam.ugCode ?? "").toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return sortExamsChronologically(filtered);
}

export function getCalendarDashboardStats(
  exams: CalendarExamEntry[],
  now: Date = new Date()
): CalendarDashboardStats {
  const sorted = sortExamsChronologically(exams);
  const upcoming = sorted.filter((exam) => !isExamCompleted(exam, now));
  const completedCount = sorted.length - upcoming.length;
  const nextExam = upcoming[0] ?? null;

  let daysRemaining: number | null = null;
  if (nextExam) {
    const diffMs = parseExamDateTime(nextExam.examDate, nextExam.startTime).getTime() - now.getTime();
    daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  }

  return {
    totalScheduled: sorted.length,
    upcomingCount: upcoming.length,
    completedCount,
    nextExam,
    daysRemaining,
  };
}

export function getCountdownBreakdown(
  exam: CalendarExamEntry,
  now: Date = new Date()
): CountdownBreakdown {
  const target = parseExamDateTime(exam.examDate, exam.startTime).getTime();
  const diff = target - now.getTime();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isPast: false };
}

function toMinutes(timeHHMM: string): number {
  const [h, m] = timeHHMM.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Automatically detect overlapping exam slots inside the same domain & semester.
 */
export function detectRoutineConflicts(exams: CalendarExamEntry[]): ExamConflict[] {
  const conflicts: ExamConflict[] = [];
  for (let i = 0; i < exams.length; i++) {
    for (let j = i + 1; j < exams.length; j++) {
      const a = exams[i];
      const b = exams[j];
      if (a.domainId !== b.domainId || a.semester !== b.semester) continue;
      if (a.examDate !== b.examDate) continue;

      const aStart = toMinutes(a.startTime);
      const aEnd = toMinutes(a.endTime);
      const bStart = toMinutes(b.startTime);
      const bEnd = toMinutes(b.endTime);

      if (aStart < bEnd && bStart < aEnd) {
        const codeA = a.paperCode ?? a.subjectName;
        const codeB = b.paperCode ?? b.subjectName;
        conflicts.push({
          examIdA: a.id,
          examIdB: b.id,
          date: a.examDate,
          reason: `Overlapping time slot for ${a.department} Sem ${a.semester} (${codeA} ${a.startTime}–${a.endTime} and ${codeB} ${b.startTime}–${b.endTime}).`,
        });
      }
    }
  }
  return conflicts;
}

export interface MonthCell {
  dateStr: string;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

export function formatLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function buildMonthGrid(year: number, monthIndex0: number, today: Date = new Date()): MonthCell[] {
  const todayKey = formatLocalDateKey(today);
  const firstOfMonth = new Date(year, monthIndex0, 1);
  const startDayOfWeek = firstOfMonth.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex0 + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, monthIndex0, 0).getDate();

  const cells: MonthCell[] = [];

  // Leading days from previous month
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const d = new Date(year, monthIndex0 - 1, day);
    const dateStr = formatLocalDateKey(d);
    cells.push({
      dateStr,
      day,
      inCurrentMonth: false,
      isToday: dateStr === todayKey,
    });
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex0, day);
    const dateStr = formatLocalDateKey(d);
    cells.push({
      dateStr,
      day,
      inCurrentMonth: true,
      isToday: dateStr === todayKey,
    });
  }

  // Trailing days to complete 6 rows (42 cells) or clean week row
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const trailingCount = 7 - remainder;
    for (let day = 1; day <= trailingCount; day++) {
      const d = new Date(year, monthIndex0 + 1, day);
      const dateStr = formatLocalDateKey(d);
      cells.push({
        dateStr,
        day,
        inCurrentMonth: false,
        isToday: dateStr === todayKey,
      });
    }
  }

  return cells;
}

export function formatExamDateReadable(examDate: string): string {
  const d = parseExamDateTime(examDate, "12:00");
  if (Number.isNaN(d.getTime())) return examDate;
  return d.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatPaperCode(paperCode: string | null): string {
  return paperCode && paperCode.trim().length > 0 ? paperCode : "Not supplied";
}

export function formatTime12h(timeHHMM: string): string {
  const [hRaw, mRaw] = timeHHMM.split(":").map(Number);
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return timeHHMM;
  const suffix = hRaw >= 12 ? "PM" : "AM";
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${h12}:${String(mRaw).padStart(2, "0")} ${suffix}`;
}

export function formatMonthHeading(year: number, monthIndex0: number): string {
  return new Date(year, monthIndex0, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}
