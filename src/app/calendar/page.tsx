import type { Metadata } from "next";
import { AcademicCalendarClient } from "@/components/calendar/AcademicCalendarClient";
import { BRAND } from "@/config/site";

export const metadata: Metadata = {
  title: "Academic Calendar",
  description: `Domain-wise MAKAUT B.Tech academic calendar, countdown, revision planner, reminders, and ICS export for CSE, CSE-AI, and CSE-CS. ${BRAND.signature}.`,
};

export default function CalendarPage() {
  return <AcademicCalendarClient />;
}
