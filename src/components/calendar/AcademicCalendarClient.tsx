"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Bell,
  BellOff,
  BrainCircuit,
  Calendar as CalendarIcon,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  Download,
  List,
  NotebookPen,
  Plus,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ACADEMIC_ROUTINE_META, EXAM_ROUTINE_ENTRIES } from "@/data/calendar";
import { DOMAINS } from "@/data/domains";
import { SEMESTERS } from "@/config/site";
import { downloadIcsFile, generateExamsIcs } from "@/lib/calendar-ics";
import {
  buildMonthGrid,
  detectRoutineConflicts,
  filterCalendarExams,
  formatExamDateReadable,
  formatMonthHeading,
  formatPaperCode,
  formatTime12h,
  getCalendarDashboardStats,
  getCountdownBreakdown,
  isExamCompleted,
} from "@/lib/calendar-utils";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";
import { TiltCard } from "@/components/ui/TiltCard";
import type { DomainId, SemesterNumber } from "@/types/academic";
import type {
  CalendarExamEntry,
  CalendarPreferences,
  ExamStudyProgress,
  ReminderDayOption,
} from "@/types/calendar";

const CalendarHero3D = dynamic(() => import("@/components/three/CalendarHero3D"), {
  ssr: false,
});

const PREFS_STORAGE_KEY = "suggestion_calendar_prefs_v1";
const GENERAL_PLANNER_KEY = "suggestion_calendar_general_planner_v1";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const REMINDER_OPTIONS: ReminderDayOption[] = [7, 3, 1];

const DEFAULT_PREFS: CalendarPreferences = {
  reminderDays: [7, 3, 1],
  selectedDomain: "all",
  selectedSemester: "all",
  progressByExamId: {},
};

function getDomainAccent(domainId: DomainId) {
  if (domainId === "cse-cs") {
    return {
      dot: "bg-[#25D6A2]",
      badge: "border-[#25D6A2]/45 bg-[#25D6A2]/15 text-[#6ef0c8]",
      card: "border-[#25D6A2]/35 bg-gradient-to-br from-[#07212a]/85 to-[#090D18]/95 hover:border-[#25D6A2]/75",
      icon: ShieldCheck,
      iconColor: "text-[#25D6A2]",
    };
  }
  if (domainId === "cse-ai") {
    return {
      dot: "bg-[#9875FF]",
      badge: "border-[#9875FF]/45 bg-[#9875FF]/15 text-[#d8b4fe]",
      card: "border-[#9875FF]/35 bg-gradient-to-br from-[#191138]/85 to-[#090D18]/95 hover:border-[#c084fc]/75",
      icon: BrainCircuit,
      iconColor: "text-[#c084fc]",
    };
  }
  return {
    dot: "bg-[#20D9FF]",
    badge: "border-[#3b82f6]/45 bg-[#3b82f6]/15 text-[#7cc4ff]",
    card: "border-[#3b82f6]/35 bg-gradient-to-br from-[#0b1938]/85 to-[#090D18]/95 hover:border-[#20D9FF]/75",
    icon: Cpu,
    iconColor: "text-[#20D9FF]",
  };
}

function CalendarHeroFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
    >
      <div className="relative flex h-36 w-40 flex-col items-center justify-center rounded-2xl border border-[#20D9FF]/45 bg-[#090D18]/90 shadow-[0_0_28px_rgba(32,217,255,0.22)]">
        <div className="absolute inset-x-0 top-0 h-7 rounded-t-2xl bg-gradient-to-r from-[#FF8A24] to-[#FFC15A]" />
        <CalendarDays className="mt-4 h-12 w-12 text-[#20D9FF]" />
        <span className="mt-1 font-mono text-[11px] font-bold uppercase tracking-widest text-[#F5F7FF]">
          2026–2027
        </span>
      </div>
    </div>
  );
}

function createEmptyProgress(): ExamStudyProgress {
  return {
    completed: false,
    notes: "",
    checklist: [],
    updatedAt: new Date().toISOString(),
  };
}

export function AcademicCalendarClient({
  exams = EXAM_ROUTINE_ENTRIES,
}: {
  exams?: CalendarExamEntry[];
}) {
  const prefersReduced = usePrefersReducedMotion();
  const [now, setNow] = useState<Date>(() => new Date());
  const [hydrated, setHydrated] = useState(false);
  const [prefs, setPrefs] = useState<CalendarPreferences>(DEFAULT_PREFS);
  const [isDesktop, setIsDesktop] = useState(false);

  // Personal study planner scratchpad (localStorage only — separate from official exam entries)
  const [generalChecklist, setGeneralChecklist] = useState<
    Array<{ id: string; label: string; done: boolean }>
  >([]);
  const [generalNotes, setGeneralNotes] = useState("");
  const [newGeneralTask, setNewGeneralTask] = useState("");

  // Filters
  const [domainFilter, setDomainFilter] = useState<DomainId | "all">("all");
  const [semesterFilter, setSemesterFilter] = useState<SemesterNumber | "all">("all");
  const [sessionFilter, setSessionFilter] = useState<string>("all");
  const [timingFilter, setTimingFilter] = useState<"all" | "upcoming" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");

  // Active calendar month — default to earliest scheduled exam month (Jan 2027) when entries exist
  const [viewYear, setViewYear] = useState(() => {
    const firstDate = exams.map((e) => e.examDate).sort()[0];
    return firstDate ? Number(firstDate.slice(0, 4)) : new Date().getFullYear();
  });
  const [viewMonth0, setViewMonth0] = useState(() => {
    const firstDate = exams.map((e) => e.examDate).sort()[0];
    return firstDate ? Number(firstDate.slice(5, 7)) - 1 : new Date().getMonth();
  });
  const [filterByVisibleMonth, setFilterByVisibleMonth] = useState(false);

  // Selected day on calendar (defaults to first scheduled exam date so mobile shows details immediately)
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const firstDate = exams.map((e) => e.examDate).sort()[0];
    return firstDate ?? "";
  });

  // Exam details modal / bottom sheet
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [newChecklistLabel, setNewChecklistLabel] = useState("");

  // Notification permission state (honest — never fakes active reminders!)
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported"
  >("unsupported");

  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // Close exam detail modal on Escape key
  useEffect(() => {
    if (!activeExamId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveExamId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeExamId]);

  // Tick live clock every second for countdown accuracy
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Load personal preferences & study progress from localStorage only
  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 1024);
    checkDesktop();
    window.addEventListener("resize", checkDesktop);

    try {
      const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CalendarPreferences>;
        const nextPrefs: CalendarPreferences = {
          reminderDays: Array.isArray(parsed.reminderDays)
            ? parsed.reminderDays.filter((d): d is ReminderDayOption =>
                REMINDER_OPTIONS.includes(d as ReminderDayOption)
              )
            : [7, 3, 1],
          selectedDomain: parsed.selectedDomain ?? "all",
          selectedSemester: parsed.selectedSemester ?? "all",
          progressByExamId:
            parsed.progressByExamId && typeof parsed.progressByExamId === "object"
              ? parsed.progressByExamId
              : {},
        };
        setPrefs(nextPrefs);
        setDomainFilter(nextPrefs.selectedDomain);
        setSemesterFilter(nextPrefs.selectedSemester);
      }

      const rawGeneral = window.localStorage.getItem(GENERAL_PLANNER_KEY);
      if (rawGeneral) {
        const parsedG = JSON.parse(rawGeneral) as {
          checklist?: Array<{ id: string; label: string; done: boolean }>;
          notes?: string;
        };
        if (Array.isArray(parsedG.checklist)) setGeneralChecklist(parsedG.checklist);
        if (typeof parsedG.notes === "string") setGeneralNotes(parsedG.notes);
      }
    } catch {
      // ignore invalid storage
    } finally {
      setHydrated(true);
    }

    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(window.Notification.permission);
    } else {
      setNotificationPermission("unsupported");
    }

    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  const persistGeneralPlanner = (
    nextChecklist: Array<{ id: string; label: string; done: boolean }>,
    nextNotes: string
  ) => {
    setGeneralChecklist(nextChecklist);
    setGeneralNotes(nextNotes);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          GENERAL_PLANNER_KEY,
          JSON.stringify({ checklist: nextChecklist, notes: nextNotes })
        );
      } catch {
        // storage unavailable
      }
    }
  };

  const resetAllFilters = () => {
    setDomainFilter("all");
    setSemesterFilter("all");
    setSessionFilter("all");
    setTimingFilter("all");
    setSearchQuery("");
    setFilterByVisibleMonth(false);
    if (hydrated) persistPrefs({ ...prefs, selectedDomain: "all", selectedSemester: "all" });
  };

  const persistPrefs = (next: CalendarPreferences) => {
    setPrefs(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // storage unavailable
      }
    }
  };

  const monthKey = `${viewYear}-${String(viewMonth0 + 1).padStart(2, "0")}`;

  const conflicts = useMemo(() => detectRoutineConflicts(exams), [exams]);
  const conflictingIds = useMemo(() => {
    const set = new Set<string>();
    for (const c of conflicts) {
      set.add(c.examIdA);
      set.add(c.examIdB);
    }
    return set;
  }, [conflicts]);

  const filteredExams = useMemo(
    () =>
      filterCalendarExams(exams, {
        domainId: domainFilter,
        semester: semesterFilter,
        academicSession: sessionFilter,
        monthKey: filterByVisibleMonth ? monthKey : "all",
        searchQuery,
        timing: timingFilter,
        now,
      }),
    [exams, domainFilter, semesterFilter, sessionFilter, filterByVisibleMonth, monthKey, searchQuery, timingFilter, now]
  );

  // Dashboard metrics always derive from currently selected domain/semester/session (ignoring month toggle)
  const scopedExams = useMemo(
    () =>
      filterCalendarExams(exams, {
        domainId: domainFilter,
        semester: semesterFilter,
        academicSession: sessionFilter,
        monthKey: "all",
        searchQuery: "",
        timing: "all",
        now,
      }),
    [exams, domainFilter, semesterFilter, sessionFilter, now]
  );

  const stats = useMemo(
    () => getCalendarDashboardStats(scopedExams, now),
    [scopedExams, now]
  );

  const nextCountdown = useMemo(
    () => (stats.nextExam ? getCountdownBreakdown(stats.nextExam, now) : null),
    [stats.nextExam, now]
  );

  const upcomingExams = useMemo(
    () => scopedExams.filter((e) => !isExamCompleted(e, now)).slice(0, 5),
    [scopedExams, now]
  );

  const monthCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth0, now),
    [viewYear, viewMonth0, now]
  );

  const examsByDate = useMemo(() => {
    const map = new Map<string, CalendarExamEntry[]>();
    for (const exam of filteredExams) {
      const list = map.get(exam.examDate) ?? [];
      list.push(exam);
      map.set(exam.examDate, list);
    }
    return map;
  }, [filteredExams]);

  const activeExam = useMemo(
    () => exams.find((e) => e.id === activeExamId) ?? null,
    [exams, activeExamId]
  );

  const activeProgress: ExamStudyProgress = activeExam
    ? prefs.progressByExamId[activeExam.id] ?? createEmptyProgress()
    : createEmptyProgress();

  const updateExamProgress = (examId: string, updater: (prev: ExamStudyProgress) => ExamStudyProgress) => {
    const current = prefs.progressByExamId[examId] ?? createEmptyProgress();
    const updated = {
      ...updater(current),
      updatedAt: new Date().toISOString(),
    };
    persistPrefs({
      ...prefs,
      progressByExamId: {
        ...prefs.progressByExamId,
        [examId]: updated,
      },
    });
  };

  const handleDomainChange = (next: DomainId | "all") => {
    setDomainFilter(next);
    if (hydrated) persistPrefs({ ...prefs, selectedDomain: next });
  };

  const handleSemesterChange = (next: SemesterNumber | "all") => {
    setSemesterFilter(next);
    if (hydrated) persistPrefs({ ...prefs, selectedSemester: next });
  };

  const toggleReminderDay = (day: ReminderDayOption) => {
    const exists = prefs.reminderDays.includes(day);
    const nextDays = exists
      ? prefs.reminderDays.filter((d) => d !== day)
      : [...prefs.reminderDays, day].sort((a, b) => b - a);
    persistPrefs({ ...prefs, reminderDays: nextDays });
  };

  const handleRequestNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotificationPermission("unsupported");
      setActionFeedback("This browser does not support desktop notification reminders.");
      return;
    }
    try {
      const permission = await window.Notification.requestPermission();
      setNotificationPermission(permission);
      if (permission === "granted") {
        setActionFeedback(
          "Browser notification permission granted. Reminders are checked locally when this page is open."
        );
      } else {
        setActionFeedback(
          "Notification permission was not granted. Reminders are NOT active in this browser."
        );
      }
    } catch {
      setActionFeedback("Unable to request notification permission in this browser.");
    }
  };

  const handleExportIcs = (list: CalendarExamEntry[], filename: string) => {
    if (list.length === 0) {
      setActionFeedback(
        "No verified or scheduled exams match your current selection to export."
      );
      return;
    }
    const ics = generateExamsIcs(list, prefs.reminderDays, now);
    downloadIcsFile(filename, ics);
    setActionFeedback(`Exported ${list.length} examination${list.length > 1 ? "s" : ""} to ${filename}.`);
  };

  const goPrevMonth = () => {
    if (viewMonth0 === 0) {
      setViewYear((y) => y - 1);
      setViewMonth0(11);
    } else {
      setViewMonth0((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth0 === 11) {
      setViewYear((y) => y + 1);
      setViewMonth0(0);
    } else {
      setViewMonth0((m) => m + 1);
    }
  };

  const goToday = () => {
    const today = new Date();
    setViewYear(today.getFullYear());
    setViewMonth0(today.getMonth());
  };

  const checklistDoneCount = activeProgress.checklist.filter((c) => c.done).length;
  const checklistTotalCount = activeProgress.checklist.length;
  const checklistPercent =
    checklistTotalCount > 0
      ? Math.round((checklistDoneCount / checklistTotalCount) * 100)
      : activeProgress.completed
        ? 100
        : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Hero Header — Cinematic 3D Exam Command Center */}
      <section className="relative overflow-hidden rounded-3xl border border-[#20D9FF]/25 bg-gradient-to-br from-[#090D18] via-[#111A2B]/90 to-[#050914] p-6 shadow-glass sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#20D9FF]/15 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-[#FF8A24]/15 blur-[100px]"
        />

        <div className="relative grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8A24]/45 bg-[#FF8A24]/15 px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFAA45]">
              <CalendarDays className="h-3.5 w-3.5" /> MAKAUT Academic Calendar
            </span>
            <h1 className="type-hero mt-4 font-display font-extrabold uppercase tracking-wide text-[#F5F7FF]">
              Smart Exam{" "}
              <span className="bg-gradient-to-r from-[#FF8A24] via-[#FFC15A] to-[#20D9FF] bg-clip-text text-transparent">
                Calendar &amp; Planner
              </span>
            </h1>
            <p className="type-lead mt-3 max-w-2xl text-[#B8C3D9]">
              Domain-wise MAKAUT examination schedule, live countdown, personal study
              checklists, notes, ICS export, and printable view — powered by SN Security.
            </p>

            {/* Routine Version & Publication Status */}
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-lg border border-white/15 bg-[#090D18]/90 px-3 py-1.5 font-mono text-xs text-[#B8C3D9]">
                Session:{" "}
                <strong className="text-[#F5F7FF]">
                  {ACADEMIC_ROUTINE_META.academicSession}
                </strong>
              </span>
              <span className="rounded-lg border border-white/15 bg-[#090D18]/90 px-3 py-1.5 font-mono text-xs text-[#B8C3D9]">
                Version:{" "}
                <strong className="text-[#20D9FF]">
                  {ACADEMIC_ROUTINE_META.routineVersion}
                </strong>
              </span>
              <span
                className={cn(
                  "rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold",
                  ACADEMIC_ROUTINE_META.publicationStatus ===
                    "MAKAUT Examination Routine Available" ||
                    ACADEMIC_ROUTINE_META.publicationStatus === "Published — Verified"
                    ? "border-[#25D6A2]/45 bg-[#25D6A2]/15 text-[#25D6A2]"
                    : "border-[#FF8A24]/50 bg-[#FF8A24]/15 text-[#FFAA45]"
                )}
              >
                Status: {ACADEMIC_ROUTINE_META.publicationStatus}
              </span>
            </div>
          </div>

          <div className="hidden h-52 w-full sm:flex sm:h-56 lg:col-span-5 lg:h-64 print:hidden">
            {isDesktop ? (
              <WebGLErrorBoundary fallback={<CalendarHeroFallback />}>
                <CalendarHero3D reducedMotion={prefersReduced} />
              </WebGLErrorBoundary>
            ) : (
              <CalendarHeroFallback />
            )}
          </div>
        </div>

        {/* Mobile quick-jump buttons so students reach the Calendar grid instantly */}
        <div className="relative mt-5 flex flex-wrap gap-2.5 lg:hidden print:hidden">
          <a
            href="#calendar-main-grid"
            onClick={() => setViewMode("calendar")}
            className="exam-btn-orange min-h-[42px] touch-manipulation px-4 py-2 text-xs"
          >
            <CalendarIcon className="h-4 w-4" /> View Calendar Grid
          </a>
          <a
            href="#calendar-main-grid"
            onClick={() => setViewMode("list")}
            className="cyber-btn-secondary min-h-[42px] touch-manipulation px-4 py-2 text-xs"
          >
            <List className="h-4 w-4" /> Agenda / List View
          </a>
        </div>
      </section>

      {/* MAKAUT Examination Routine Available Status Panel */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#25D6A2]/40 bg-gradient-to-r from-[#25D6A2]/10 via-[#090D18]/90 to-[#20D9FF]/10 p-5 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4 sm:items-center">
          <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-xl border border-[#25D6A2]/50 bg-[#090D18] shadow-[0_0_20px_rgba(37,214,162,0.22)]">
            <CheckCircle2 className="h-7 w-7 text-[#25D6A2]" />
          </div>
          <div className="space-y-1.5">
            <p className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-[#25D6A2] sm:text-sm">
              <span className="inline-block h-2 w-2 rounded-full bg-[#25D6A2]" />
              MAKAUT EXAMINATION ROUTINE AVAILABLE
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-[#F5F7FF]">
              <span>
                <span className="text-[#B8C3D9]">Session:</span> 2026–2027
              </span>
              <span>
                <span className="text-[#B8C3D9]">Examination:</span> January 2027
              </span>
              <span>
                <span className="text-[#B8C3D9]">Semester:</span> 7th Semester
              </span>
              <span>
                <span className="text-[#B8C3D9]">Routine Coverage:</span> Regular CSE
                and CSE-CS
              </span>
            </div>
            <p className="text-xs text-[#FFAA45]">{ACADEMIC_ROUTINE_META.notes}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2 font-mono text-[11px]">
          <span className="rounded-lg border border-[#3b82f6]/45 bg-[#3b82f6]/15 px-2.5 py-1 font-bold text-[#7cc4ff]">
            CSE: {exams.filter((e) => e.domainId === "cse").length}
          </span>
          <span className="rounded-lg border border-[#25D6A2]/45 bg-[#25D6A2]/15 px-2.5 py-1 font-bold text-[#6ef0c8]">
            CSE-CS: {exams.filter((e) => e.domainId === "cse-cs").length}
          </span>
          <span className="rounded-lg border border-[#FF8A24]/45 bg-[#FF8A24]/15 px-2.5 py-1 font-bold text-[#FFAA45]">
            CSE-AI: {exams.filter((e) => e.domainId === "cse-ai").length}
          </span>
        </div>
      </div>

      {/* Conflict Alert Banner (when real entries overlap) */}
      {conflicts.length > 0 && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-100">
          <p className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-rose-300">
            <AlertTriangle className="h-4 w-4" /> Routine Conflicts Detected ({conflicts.length})
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
            {conflicts.map((c) => (
              <li key={`${c.examIdA}-${c.examIdB}`}>{c.reason}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Smart Exam Dashboard KPIs */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <TiltCard maxTilt={4} className="col-span-2 sm:col-span-1">
          <div className="cyber-panel h-full p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
              Selected Scope
            </p>
            <p className="mt-1 font-display text-base font-bold uppercase text-cyan-neon">
              {domainFilter === "all" ? "All Domains" : domainFilter.toUpperCase()}
            </p>
            <p className="mt-0.5 font-mono text-xs text-steel-300">
              {semesterFilter === "all" ? "All Semesters" : `Semester ${semesterFilter}`}
            </p>
          </div>
        </TiltCard>

        <TiltCard maxTilt={4}>
          <div className="cyber-panel h-full p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-[#C2CCE0]">
              Total Scheduled
            </p>
            <p className="type-price mt-1 font-mono font-bold text-[#F5F7FF]">
              {stats.totalScheduled}
            </p>
            <p className="mt-0.5 text-[13px] text-[#C2CCE0]">From routine data</p>
          </div>
        </TiltCard>

        <TiltCard maxTilt={4}>
          <div className="cyber-panel h-full p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-[#C2CCE0]">
              Upcoming Exams
            </p>
            <p className="type-price mt-1 font-mono font-bold text-[#20D9FF]">
              {stats.upcomingCount}
            </p>
            <p className="mt-0.5 text-[13px] text-[#C2CCE0]">Not yet concluded</p>
          </div>
        </TiltCard>

        <TiltCard maxTilt={4}>
          <div className="cyber-panel h-full p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-[#C2CCE0]">
              Completed Exams
            </p>
            <p className="type-price mt-1 font-mono font-bold text-[#25D6A2]">
              {stats.completedCount}
            </p>
            <p className="mt-0.5 text-[13px] text-[#C2CCE0]">Past end time</p>
          </div>
        </TiltCard>

        <TiltCard maxTilt={4} className="col-span-2 min-w-0 sm:col-span-2 lg:col-span-1">
          <div className="cyber-panel h-full border-violet-electric/35 p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-violet-neon">
              Next Examination
            </p>
            {stats.nextExam && nextCountdown && !nextCountdown.isPast ? (
              <>
                <p className="mt-1 truncate font-display text-sm font-bold text-[#F5F7FF]">
                  {stats.nextExam.paperCode ?? stats.nextExam.subjectName}
                </p>
                <p className="mt-0.5 truncate font-mono text-xs text-[#C2CCE0]">
                  {formatExamDateReadable(stats.nextExam.examDate)}
                </p>
                <p
                  suppressHydrationWarning
                  className="mt-1 font-mono text-[13px] font-bold text-[#20D9FF]"
                >
                  {hydrated
                    ? `${nextCountdown.days}d ${nextCountdown.hours}h ${nextCountdown.minutes}m ${nextCountdown.seconds}s`
                    : "--d --h --m --s"}
                </p>
              </>
            ) : (
              <p className="mt-2 text-xs text-steel-300">
                {domainFilter === "cse-ai"
                  ? "Routine Awaited"
                  : "No upcoming exam scheduled"}
              </p>
            )}
          </div>
        </TiltCard>
      </section>

      {/* Domain Cards (3 separate academic calendar tracks with distinct identities) */}
      <section className="grid min-w-0 gap-4 md:grid-cols-3">
        {DOMAINS.map((domain) => {
          const active = domainFilter === domain.id;
          const accent = getDomainAccent(domain.id);
          const DomainIcon = accent.icon;
          const count = exams.filter((e) => e.domainId === domain.id).length;
          return (
            <button
              key={domain.id}
              type="button"
              onClick={() => handleDomainChange(active ? "all" : domain.id)}
              className={cn(
                "flex w-full min-w-0 items-center justify-between gap-2.5 overflow-hidden rounded-2xl border p-3.5 text-left backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.99] sm:gap-3 sm:p-4",
                accent.card,
                active && "ring-2 ring-[#20D9FF]/60 shadow-[0_0_24px_rgba(32,217,255,0.22)]"
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#090D18]/90 sm:h-11 sm:w-11">
                  <DomainIcon className={cn("h-5 w-5", accent.iconColor)} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 shrink-0 rounded-full", accent.dot)} />
                    <span className="font-display text-base font-bold uppercase text-[#F5F7FF]">
                      {domain.code}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#B8C3D9]">
                    {domain.id === "cse"
                      ? `${domain.name} • UG 001`
                      : domain.id === "cse-cs"
                        ? `${domain.name} • UG 317`
                        : `${domain.name}`}
                  </p>
                  {domain.id === "cse-ai" && count === 0 && (
                    <span className="mt-1 inline-block rounded border border-[#FF8A24]/45 bg-[#FF8A24]/15 px-1.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FFAA45]">
                      Routine Awaited
                    </span>
                  )}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <span className="block font-mono text-lg font-bold text-[#F5F7FF]">
                  {count}
                </span>
                <span className="font-mono text-[11px] uppercase text-[#C2CCE0]">
                  {active ? "Selected" : "Exams"}
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Smart Filters & Export Toolbar */}
      <section className="cyber-panel space-y-4 p-4 sm:p-5 print:hidden">
        <div className="grid min-w-0 gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative min-w-0 lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C2CCE0]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject name or paper code..."
              aria-label="Search examinations by subject name or paper code"
              className="cyber-input min-h-[44px] w-full min-w-0 pl-10 text-sm"
            />
          </div>

          <select
            value={domainFilter}
            onChange={(e) => handleDomainChange(e.target.value as DomainId | "all")}
            aria-label="Filter by domain"
            className="cyber-input min-h-[44px] w-full min-w-0 text-sm"
          >
            <option value="all">All Domains</option>
            {DOMAINS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code}
              </option>
            ))}
          </select>

          <select
            value={semesterFilter}
            onChange={(e) =>
              handleSemesterChange(
                e.target.value === "all" ? "all" : (Number(e.target.value) as SemesterNumber)
              )
            }
            aria-label="Filter by semester"
            className="cyber-input min-h-[44px] w-full min-w-0 text-sm"
          >
            <option value="all">All Semesters (1–8)</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>

          <select
            value={timingFilter}
            onChange={(e) =>
              setTimingFilter(e.target.value as "all" | "upcoming" | "completed")
            }
            aria-label="Filter by upcoming or completed"
            className="cyber-input min-h-[44px] w-full min-w-0 text-sm"
          >
            <option value="all">All Timings</option>
            <option value="upcoming">Upcoming Only</option>
            <option value="completed">Completed Only</option>
          </select>
        </div>

        {/* Second toolbar row: session, month filter, view toggle, export/print */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sessionFilter}
              onChange={(e) => setSessionFilter(e.target.value)}
              aria-label="Filter by academic session"
              className="rounded-lg border border-slate-600 bg-void px-3 py-2 font-mono text-xs text-white focus:border-cyan-neon focus:outline-none"
            >
              <option value="all">All Sessions</option>
              {ACADEMIC_ROUTINE_META.availableSessions.map((session) => (
                <option key={session} value={session}>
                  {session}
                </option>
              ))}
            </select>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-navy-950/70 px-3 py-2 font-mono text-xs text-steel-200">
              <input
                type="checkbox"
                checked={filterByVisibleMonth}
                onChange={(e) => setFilterByVisibleMonth(e.target.checked)}
                className="accent-cyan-400"
              />
              Filter by visible month
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View mode toggle */}
            <div className="inline-flex rounded-xl border border-white/15 bg-navy-950/80 p-1">
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs uppercase transition-colors",
                  viewMode === "calendar"
                    ? "bg-cyan-neon/20 text-cyan-neon"
                    : "text-steel-300 hover:text-white"
                )}
              >
                <CalendarIcon className="h-3.5 w-3.5" /> Calendar
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs uppercase transition-colors",
                  viewMode === "list"
                    ? "bg-cyan-neon/20 text-cyan-neon"
                    : "text-steel-300 hover:text-white"
                )}
              >
                <List className="h-3.5 w-3.5" /> List
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                handleExportIcs(filteredExams, `makaut-calendar-${domainFilter}-${semesterFilter}.ics`)
              }
              className="cyber-btn-secondary min-h-[38px] px-3.5 py-2 text-[11px]"
            >
              <Download className="h-3.5 w-3.5" /> Export ICS
            </button>

            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#FF8A24]/40 bg-[#FF8A24]/10 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-[#FFAA45] transition-colors hover:bg-[#FF8A24]/20"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-navy-900/75 px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-steel-200 transition-colors hover:border-cyan-neon/40 hover:text-white"
            >
              <Printer className="h-3.5 w-3.5" /> Print
            </button>
          </div>
        </div>

        {/* Semester Quick Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => handleSemesterChange("all")}
            className={cn(
              "rounded-lg border px-2.5 py-1 font-mono text-[11px] uppercase transition-colors",
              semesterFilter === "all"
                ? "border-cyan-neon/50 bg-cyan-neon/15 text-cyan-neon"
                : "border-white/10 bg-void/60 text-steel-300 hover:border-white/25"
            )}
          >
            All Sems
          </button>
          {SEMESTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleSemesterChange(s)}
              className={cn(
                "rounded-lg border px-2.5 py-1 font-mono text-[11px] uppercase transition-colors",
                semesterFilter === s
                  ? "border-cyan-neon/50 bg-cyan-neon/15 text-cyan-neon"
                  : "border-white/10 bg-void/60 text-steel-300 hover:border-white/25"
              )}
            >
              Sem {s}
            </button>
          ))}
        </div>

        {actionFeedback && (
          <p
            role="status"
            className="rounded-xl border border-cyan-neon/30 bg-cyan-neon/10 px-3.5 py-2 text-xs text-cyan-50"
          >
            {actionFeedback}
          </p>
        )}
      </section>

      {/* Main Content Grid: Calendar/List + Side Panel */}
      <div
        id="calendar-main-grid"
        className="grid min-w-0 scroll-mt-24 gap-6 lg:grid-cols-12"
      >
        <div className="min-w-0 lg:col-span-8">
          {/* Quick inline Calendar / Agenda toggle right above the grid for mobile ergonomics */}
          <div className="mb-3 flex items-center justify-between gap-2 lg:hidden print:hidden">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C2CCE0]">
              {filteredExams.length} Exam{filteredExams.length === 1 ? "" : "s"} Shown
            </span>
            <div className="inline-flex rounded-xl border border-white/15 bg-[#090D18] p-1">
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                className={cn(
                  "inline-flex min-h-[36px] touch-manipulation items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-xs font-semibold uppercase transition-colors",
                  viewMode === "calendar"
                    ? "bg-[#20D9FF]/20 text-[#20D9FF]"
                    : "text-[#C2CCE0]"
                )}
              >
                <CalendarIcon className="h-3.5 w-3.5" /> Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={cn(
                  "inline-flex min-h-[36px] touch-manipulation items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-xs font-semibold uppercase transition-colors",
                  viewMode === "list"
                    ? "bg-[#20D9FF]/20 text-[#20D9FF]"
                    : "text-[#C2CCE0]"
                )}
              >
                <List className="h-3.5 w-3.5" /> Agenda
              </button>
            </div>
          </div>

          {viewMode === "calendar" ? (
            <div className="cyber-panel overflow-hidden bg-[#090D18]/95 p-2.5 sm:p-5">
              {/* Month Navigation */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
                <h2 className="font-display text-[clamp(1.125rem,1rem+0.45vw,1.5rem)] font-bold uppercase tracking-wide text-[#F5F7FF]">
                  {formatMonthHeading(viewYear, viewMonth0)}
                </h2>
                <div className="flex items-center gap-1.5 sm:gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={goToday}
                    className="min-h-[40px] rounded-lg border border-[#20D9FF]/45 bg-[#20D9FF]/15 px-3 py-1.5 font-mono text-[13px] font-semibold uppercase text-[#20D9FF] hover:bg-[#20D9FF]/25"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={goPrevMonth}
                    aria-label="Previous month"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-navy-900/85 text-[#F5F7FF] hover:border-[#FF9A35]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNextMonth}
                    aria-label="Next month"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-navy-900/85 text-[#F5F7FF] hover:border-[#FF9A35]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-1 text-center font-mono text-[12px] font-semibold uppercase tracking-wide text-[#C2CCE0] sm:gap-1.5 sm:text-[13px]">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="min-w-0 truncate py-1.5">
                    <span className="sm:hidden">{day.slice(0, 2)}</span>
                    <span className="hidden sm:inline">{day}</span>
                  </div>
                ))}
              </div>

              {/* Calendar Matrix — compact tappable dots on mobile, readable chips on desktop */}
              <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5">
                {monthCells.map((cell) => {
                  const dayExams = examsByDate.get(cell.dateStr) ?? [];
                  const isSelected = selectedDate === cell.dateStr;
                  const hasExams = dayExams.length > 0;
                  return (
                    <div
                      key={cell.dateStr}
                      onClick={() => setSelectedDate(cell.dateStr)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedDate(cell.dateStr);
                        }
                      }}
                      aria-label={`${formatExamDateReadable(cell.dateStr)}${
                        hasExams ? `, ${dayExams.length} exam${dayExams.length > 1 ? "s" : ""}` : ""
                      }`}
                      className={cn(
                        "flex min-h-[48px] min-w-0 cursor-pointer touch-manipulation flex-col rounded-xl border p-1 text-left transition-colors sm:min-h-[92px] sm:p-2",
                        isSelected
                          ? "border-[#FF9A35] bg-[#FF9A35]/15 ring-1 ring-[#FF9A35]/70"
                          : cell.isToday
                            ? "border-[#20D9FF]/75 bg-[#20D9FF]/15"
                            : hasExams
                              ? "border-[#FF9A35]/45 bg-[#12192b]"
                              : cell.inCurrentMonth
                                ? "border-white/10 bg-[#0d1424]/85 hover:border-[#20D9FF]/45"
                                : "border-white/5 bg-obsidian/45 opacity-45"
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={cn(
                            "font-mono text-sm font-bold leading-none",
                            isSelected
                              ? "text-[#FF9A35]"
                              : cell.isToday
                                ? "text-[#20D9FF]"
                                : hasExams
                                  ? "text-[#F5F7FF]"
                                  : "text-[#C2CCE0]"
                          )}
                        >
                          {cell.day}
                        </span>
                        {hasExams && (
                          <span className="hidden h-2 w-2 shrink-0 rounded-full bg-[#FF9A35] sm:inline-block" />
                        )}
                      </div>

                      {/* Mobile: clean high-visibility indicator dots (zero clipped tiny text!) */}
                      {hasExams && (
                        <div className="mt-auto flex flex-wrap items-center justify-center gap-1 pt-1 sm:hidden">
                          {dayExams.slice(0, 3).map((exam) => {
                            const accent = getDomainAccent(exam.domainId);
                            return (
                              <span
                                key={exam.id}
                                className={cn("h-2 w-2 rounded-full", accent.dot)}
                              />
                            );
                          })}
                        </div>
                      )}

                      {/* Desktop/Tablet: readable exam chips */}
                      <div className="mt-1.5 hidden space-y-1 sm:block">
                        {dayExams.slice(0, 2).map((exam) => {
                          const accent = getDomainAccent(exam.domainId);
                          const chipText = exam.paperCode
                            ? `${exam.department}: ${exam.paperCode.split(" ")[0]}`
                            : `${exam.department}: ${exam.subjectName}`;
                          return (
                            <button
                              key={exam.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDate(cell.dateStr);
                                setActiveExamId(exam.id);
                              }}
                              className={cn(
                                "block w-full truncate rounded-md border px-1.5 py-0.5 text-left font-mono text-[11px] font-semibold transition-colors hover:border-[#FF9A35]",
                                accent.badge
                              )}
                              title={`${exam.department}${exam.ugCode ? ` (UG ${exam.ugCode})` : ""} — ${formatPaperCode(exam.paperCode)} — ${exam.subjectName} (${formatTime12h(exam.startTime)}–${formatTime12h(exam.endTime)})`}
                            >
                              {chipText}
                            </button>
                          );
                        })}
                        {dayExams.length > 2 && (
                          <span className="block font-mono text-[11px] text-[#C2CCE0]">
                            +{dayExams.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/10 pt-3 font-mono text-[12px] text-[#C2CCE0]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#20D9FF]" /> Regular CSE (UG 001)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#25D6A2]" /> CSE-CS (UG 317)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF9A35]" /> Selected / Exam Day
                </span>
              </div>

              {/* Selected Day Exams Panel — essential for readable mobile & tablet viewing */}
              {selectedDate && (() => {
                const selectedDayExams = examsByDate.get(selectedDate) ?? [];
                return (
                  <div className="mt-4 rounded-2xl border border-[#FF9A35]/40 bg-[#0d1424] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#FF9A35] sm:text-base">
                        {formatExamDateReadable(selectedDate)}
                      </h3>
                      <span className="font-mono text-[13px] text-[#C2CCE0]">
                        {selectedDayExams.length} exam{selectedDayExams.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    {selectedDayExams.length === 0 ? (
                      <p className="mt-2 text-[13px] text-[#C2CCE0] sm:text-sm">
                        {domainFilter === "cse-ai"
                          ? "CSE-AI routine is awaited. No dates are invented."
                          : "No examinations scheduled on this date for the selected filters."}
                      </p>
                    ) : (
                      <div className="mt-3 space-y-2.5">
                        {selectedDayExams.map((exam) => {
                          const accent = getDomainAccent(exam.domainId);
                          const completed = isExamCompleted(exam, now);
                          return (
                            <button
                              key={exam.id}
                              type="button"
                              onClick={() => setActiveExamId(exam.id)}
                              className={cn(
                                "flex w-full min-w-0 flex-col gap-2 rounded-xl border p-3.5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between",
                                accent.card
                              )}
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    className={cn(
                                      "rounded border px-2 py-0.5 font-mono text-[12px] font-bold",
                                      accent.badge
                                    )}
                                  >
                                    {exam.department}
                                    {exam.ugCode ? ` • UG ${exam.ugCode}` : ""} • Sem{" "}
                                    {exam.semester}
                                  </span>
                                  <span
                                    className={cn(
                                      "rounded border px-2 py-0.5 font-mono text-[12px] font-semibold uppercase",
                                      completed
                                        ? "border-[#25D6A2]/45 bg-[#25D6A2]/15 text-[#25D6A2]"
                                        : "border-[#FF9A35]/45 bg-[#FF9A35]/15 text-[#FF9A35]"
                                    )}
                                  >
                                    {completed ? "Completed" : "Upcoming"}
                                  </span>
                                </div>
                                <p className="text-[15px] font-bold leading-snug text-[#F5F7FF] sm:text-base">
                                  {exam.subjectName}
                                </p>
                                <p className="font-mono text-[13px] text-[#C2CCE0]">
                                  Paper Code:{" "}
                                  <span className="font-semibold text-[#20D9FF]">
                                    {formatPaperCode(exam.paperCode)}
                                  </span>
                                </p>
                              </div>
                              <div className="shrink-0 font-mono text-[13px] text-[#F5F7FF] sm:text-right">
                                <p className="font-semibold text-[#FF9A35]">
                                  {formatTime12h(exam.startTime)}–{formatTime12h(exam.endTime)}
                                </p>
                                <p className="text-[#C2CCE0]">IST • Tap for Planner</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {filteredExams.length === 0 && (
                <div className="mt-5 rounded-xl border border-dashed border-white/15 bg-navy-950/55 p-6 text-center">
                  <p className="font-display text-sm uppercase tracking-wider text-white">
                    {domainFilter === "cse-ai"
                      ? "Routine Awaited"
                      : "No Examinations Scheduled"}
                  </p>
                  <p className="mt-1 text-xs text-steel-300">
                    {domainFilter === "cse-ai"
                      ? "CSE-AI examination routine is awaited. No dates are invented."
                      : exams.length === 0
                        ? "Routine entries will appear here once added."
                        : "No exams match your active filters."}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="cyber-panel space-y-3 p-4 sm:p-5">
              <h2 className="type-h3 font-display font-bold uppercase tracking-wide text-white">
                Examination List ({filteredExams.length})
              </h2>
              {filteredExams.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-navy-950/55 p-8 text-center">
                  <p className="font-display text-sm uppercase tracking-wider text-white">
                    No Matching Examinations
                  </p>
                  <p className="mt-1.5 text-xs text-steel-300">
                    {exams.length === 0
                      ? "No official routine entries have been loaded yet."
                      : "Adjust your domain, semester, search, or timing filters."}
                  </p>
                </div>
              ) : (
                filteredExams.map((exam) => {
                  const accent = getDomainAccent(exam.domainId);
                  const prog = prefs.progressByExamId[exam.id];
                  return (
                    <button
                      key={exam.id}
                      type="button"
                      onClick={() => setActiveExamId(exam.id)}
                      className={cn(
                        "flex w-full flex-col gap-2 rounded-xl border bg-void/70 p-4 text-left transition-all sm:flex-row sm:items-center sm:justify-between",
                        accent.card
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={cn("rounded border px-2 py-0.5 font-mono text-[11px] font-bold", accent.badge)}>
                            {exam.department}
                            {exam.ugCode ? ` • UG ${exam.ugCode}` : ""} • Sem {exam.semester}
                          </span>
                          <span className="font-mono text-xs text-cyan-neon">
                            {formatPaperCode(exam.paperCode)}
                          </span>
                          {conflictingIds.has(exam.id) && (
                            <span className="rounded border border-rose-400/40 bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] uppercase text-rose-300">
                              Conflict
                            </span>
                          )}
                          {prog?.completed && (
                            <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
                              Revised
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 font-display text-base font-bold text-white">
                          {exam.subjectName}
                        </p>
                      </div>
                      <div className="shrink-0 font-mono text-xs text-steel-300 sm:text-right">
                        <p className="text-white">{formatExamDateReadable(exam.examDate)}</p>
                        <p>
                          {formatTime12h(exam.startTime)}–{formatTime12h(exam.endTime)} IST
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Right Column: Upcoming Exams + Reminders */}
        <aside className="min-w-0 space-y-5 lg:col-span-4 print:hidden">
          <div className="cyber-panel p-5">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Upcoming Examinations
            </h2>
            {upcomingExams.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-steel-300">
                No upcoming exams are currently listed. Once verified MAKAUT routine
                entries are published, your nearest exams appear here with quick study
                planner access.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {upcomingExams.map((exam) => {
                  const accent = getDomainAccent(exam.domainId);
                  return (
                    <li key={exam.id}>
                      <button
                        type="button"
                        onClick={() => setActiveExamId(exam.id)}
                        className={cn(
                          "w-full rounded-xl border bg-void/70 p-3 text-left transition-colors",
                          accent.card
                        )}
                      >
                        <p className="font-mono text-[11px] font-bold text-cyan-neon">
                          {formatPaperCode(exam.paperCode)} • {exam.department}
                          {exam.ugCode ? ` UG ${exam.ugCode}` : ""} Sem {exam.semester}
                        </p>
                        <p className="mt-0.5 truncate text-sm font-semibold text-white">
                          {exam.subjectName}
                        </p>
                        <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-steel-300">
                          <Clock className="h-3 w-3" /> {formatExamDateReadable(exam.examDate)} •{" "}
                          {formatTime12h(exam.startTime)}–{formatTime12h(exam.endTime)}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Personal Study Planner (Always usable locally — separate from official exam data) */}
          <div className="cyber-panel border-[#FF8A24]/30 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-[#FFAA45]">
                <NotebookPen className="h-4 w-4 text-[#FF8A24]" /> Personal Study Planner
              </h2>
              <span className="font-mono text-[11px] font-bold text-[#20D9FF]">
                {generalChecklist.length > 0
                  ? `${Math.round(
                      (generalChecklist.filter((t) => t.done).length /
                        generalChecklist.length) *
                        100
                    )}%`
                  : "0%"}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#B8C3D9]">
              Personal checklist &amp; notes saved locally via{" "}
              <code className="text-[#20D9FF]">localStorage</code> (does not sync across
              devices; separate from official MAKAUT routine entries).
            </p>

            {/* Progress bar */}
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                animate={{
                  width: `${
                    generalChecklist.length > 0
                      ? Math.round(
                          (generalChecklist.filter((t) => t.done).length /
                            generalChecklist.length) *
                            100
                        )
                      : 0
                  }%`,
                }}
                transition={{ duration: 0.35 }}
                className="h-full rounded-full bg-gradient-to-r from-[#FF8A24] to-[#20D9FF]"
              />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const label = newGeneralTask.trim();
                if (!label) return;
                persistGeneralPlanner(
                  [...generalChecklist, { id: `${Date.now()}`, label, done: false }],
                  generalNotes
                );
                setNewGeneralTask("");
              }}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                value={newGeneralTask}
                onChange={(e) => setNewGeneralTask(e.target.value)}
                placeholder="Add revision task..."
                className="cyber-input py-2 text-xs"
              />
              <button
                type="submit"
                aria-label="Add study task"
                className="exam-btn-orange shrink-0 px-3 py-2 text-xs"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>

            {generalChecklist.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {generalChecklist.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#090D18]/85 px-2.5 py-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        persistGeneralPlanner(
                          generalChecklist.map((c) =>
                            c.id === task.id ? { ...c, done: !c.done } : c
                          ),
                          generalNotes
                        )
                      }
                      className="flex min-w-0 flex-1 items-center gap-2 text-left text-[#F5F7FF]"
                    >
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                          task.done
                            ? "border-[#25D6A2] bg-[#25D6A2]/20 text-[#25D6A2]"
                            : "border-white/25"
                        )}
                      >
                        {task.done && <Check className="h-3 w-3" />}
                      </span>
                      <span
                        className={cn(
                          "truncate",
                          task.done && "text-[#B8C3D9]/70 line-through"
                        )}
                      >
                        {task.label}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label="Remove task"
                      onClick={() =>
                        persistGeneralPlanner(
                          generalChecklist.filter((c) => c.id !== task.id),
                          generalNotes
                        )
                      }
                      className="text-[#B8C3D9] hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <textarea
              rows={3}
              value={generalNotes}
              onChange={(e) => persistGeneralPlanner(generalChecklist, e.target.value)}
              placeholder="Personal study notes (stored locally only)..."
              aria-label="Personal study notes"
              className="cyber-input mt-3 resize-none text-xs"
            />
          </div>

          {/* Browser Reminders & Preferences */}
          <div className="cyber-panel p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Reminders &amp; Preferences
              </h2>
              {notificationPermission === "granted" ? (
                <Bell className="h-4 w-4 text-emerald-300" />
              ) : (
                <BellOff className="h-4 w-4 text-steel-400" />
              )}
            </div>

            <p className="mt-2 text-xs leading-relaxed text-steel-300">
              Status:{" "}
              <strong
                className={
                  notificationPermission === "granted"
                    ? "text-emerald-300"
                    : "text-amber-200"
                }
              >
                {notificationPermission === "granted"
                  ? "Permission Granted"
                  : notificationPermission === "denied"
                    ? "Blocked in Browser"
                    : notificationPermission === "unsupported"
                      ? "Unsupported Browser"
                      : "Not Active (Permission Required)"}
              </strong>
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {REMINDER_OPTIONS.map((days) => {
                const selected = prefs.reminderDays.includes(days);
                return (
                  <button
                    key={days}
                    type="button"
                    onClick={() => toggleReminderDay(days)}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors",
                      selected
                        ? "border-cyan-neon/50 bg-cyan-neon/15 text-cyan-neon"
                        : "border-white/10 bg-void/60 text-steel-300"
                    )}
                  >
                    {days}-Day Before
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleRequestNotifications}
              className="cyber-btn-secondary mt-4 min-h-[42px] w-full py-2 text-xs"
            >
              <Bell className="h-3.5 w-3.5" />
              {notificationPermission === "granted"
                ? "Notifications Enabled"
                : "Enable Browser Reminders"}
            </button>

            <p className="mt-3 text-[11px] leading-relaxed text-steel-400">
              Preferences, revision checklists, and notes are stored locally via{" "}
              <code>localStorage</code> and do not sync across devices. Exported{" "}
              <code>.ics</code> files embed your selected reminder days for Google
              Calendar.
            </p>
          </div>
        </aside>
      </div>

      {/* Exam Detail Modal / Mobile Bottom Sheet with Smart Study Planner */}
      <AnimatePresence>
        {activeExam && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveExamId(null)}
              className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Details for ${activeExam.subjectName}`}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[86vh] overflow-y-auto rounded-t-3xl border-t border-cyan-neon/35 bg-void/95 p-5 shadow-glass backdrop-blur-2xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border sm:p-6"
              style={{ paddingBottom: "max(env(safe-area-inset-bottom), 1.5rem)" }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className={cn("inline-flex rounded border px-2 py-0.5 font-mono text-[11px] font-bold", getDomainAccent(activeExam.domainId).badge)}>
                    {activeExam.department}
                    {activeExam.ugCode ? ` • UG ${activeExam.ugCode}` : ""} • Sem{" "}
                    {activeExam.semester} • {activeExam.examinationType}
                  </span>
                  <h2 className="type-h3 mt-2 font-display font-bold text-white">
                    {activeExam.subjectName}
                  </h2>
                  <p className="font-mono text-xs text-cyan-neon">
                    Paper Code: {formatPaperCode(activeExam.paperCode)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveExamId(null)}
                  aria-label="Close exam details"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-navy-900 text-steel-200 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-navy-950/75 p-3.5 text-xs">
                <div>
                  <p className="font-mono uppercase text-steel-400">Exam Date</p>
                  <p className="mt-0.5 font-semibold text-white">
                    {formatExamDateReadable(activeExam.examDate)}
                  </p>
                </div>
                <div>
                  <p className="font-mono uppercase text-steel-400">Time (IST)</p>
                  <p className="mt-0.5 font-mono text-white">
                    {formatTime12h(activeExam.startTime)}–{formatTime12h(activeExam.endTime)}
                  </p>
                </div>
                <div>
                  <p className="font-mono uppercase text-steel-400">Verification</p>
                  <p className={cn("mt-0.5 font-mono uppercase", activeExam.verificationStatus === "verified" ? "text-emerald-300" : "text-amber-200")}>
                    {activeExam.verificationStatus}
                  </p>
                </div>
                <div>
                  <p className="font-mono uppercase text-steel-400">Routine</p>
                  <p className="mt-0.5 font-mono text-steel-200">{activeExam.routineVersion}</p>
                </div>
              </div>

              {/* Smart Study Planner */}
              <div className="mt-5 space-y-4 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-neon">
                    Personal Study Planner ({checklistPercent}%)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateExamProgress(activeExam.id, (prev) => ({
                        ...prev,
                        completed: !prev.completed,
                      }))
                    }
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] uppercase",
                      activeProgress.completed
                        ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-300"
                        : "border-white/15 bg-navy-900 text-steel-200"
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {activeProgress.completed ? "Completed" : "Mark Completed"}
                  </button>
                </div>

                {/* Add Checklist Task */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const label = newChecklistLabel.trim();
                    if (!label) return;
                    updateExamProgress(activeExam.id, (prev) => ({
                      ...prev,
                      checklist: [
                        ...prev.checklist,
                        { id: `${Date.now()}`, label, done: false },
                      ],
                    }));
                    setNewChecklistLabel("");
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={newChecklistLabel}
                    onChange={(e) => setNewChecklistLabel(e.target.value)}
                    placeholder="Add revision topic..."
                    className="cyber-input py-2 text-sm"
                  />
                  <button type="submit" className="cyber-btn-secondary shrink-0 px-3 py-2 text-xs">
                    <Plus className="h-4 w-4" />
                  </button>
                </form>

                {activeProgress.checklist.length > 0 && (
                  <ul className="space-y-1.5">
                    {activeProgress.checklist.map((task) => (
                      <li
                        key={task.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-navy-950/60 px-3 py-2 text-sm"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            updateExamProgress(activeExam.id, (prev) => ({
                              ...prev,
                              checklist: prev.checklist.map((c) =>
                                c.id === task.id ? { ...c, done: !c.done } : c
                              ),
                            }))
                          }
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <span
                            className={cn(
                              "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                              task.done
                                ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                                : "border-white/25"
                            )}
                          >
                            {task.done && <Check className="h-3 w-3" />}
                          </span>
                          <span className={cn("truncate", task.done && "text-steel-400 line-through")}>
                            {task.label}
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label="Remove task"
                          onClick={() =>
                            updateExamProgress(activeExam.id, (prev) => ({
                              ...prev,
                              checklist: prev.checklist.filter((c) => c.id !== task.id),
                            }))
                          }
                          className="text-steel-400 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div>
                  <label htmlFor="exam-notes" className="mb-1 block font-mono text-[11px] uppercase text-steel-300">
                    Personal Notes (Local Only)
                  </label>
                  <textarea
                    id="exam-notes"
                    rows={3}
                    value={activeProgress.notes}
                    onChange={(e) =>
                      updateExamProgress(activeExam.id, (prev) => ({
                        ...prev,
                        notes: e.target.value,
                      }))
                    }
                    placeholder="Key formulas, unit priorities, past paper notes..."
                    className="cyber-input resize-none text-sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleExportIcs(
                      [activeExam],
                      `${(activeExam.paperCode ?? activeExam.id).toLowerCase().replace(/[^a-z0-9-]+/g, "-")}.ics`
                    )
                  }
                  className="cyber-btn-primary w-full py-2.5 text-xs"
                >
                  <Download className="h-4 w-4" /> Export This Exam (.ics)
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
