import type { Domain, DomainId } from "@/types/academic";

export const DOMAINS: Domain[] = [
  {
    id: "cse",
    code: "CSE",
    name: "Computer Science & Engineering",
    shortName: "CSE",
    subtitle: "Core Computer Science Track",
    description:
      "MAKAUT B.Tech Computer Science & Engineering (Regular CSE) semester-wise examination suggestions. Initial Semester 7 subjects are listed; PDFs are being finalized for publication.",
    focusAreas: ["Cloud Computing", "Cyber Security", "Multimedia Systems"],
    accentColor: "blue",
    accentHex: "#3b82f6",
    secondaryHex: "#00f0ff",
  },
  {
    id: "cse-ai",
    code: "CSE-AI",
    name: "CSE — Artificial Intelligence",
    shortName: "CSE-AI",
    subtitle: "AI & Intelligent Systems Track",
    description:
      "Focused exam preparation structure for MAKAUT B.Tech CSE (Artificial Intelligence). Initial Semester 7 subjects are listed; PDFs are being finalized for publication.",
    focusAreas: ["Computer Vision", "Robotics", "Enterprise Systems"],
    accentColor: "violet",
    accentHex: "#8b5cf6",
    secondaryHex: "#38bdf8",
  },
  {
    id: "cse-cs",
    code: "CSE-CS",
    name: "CSE — Cyber Security",
    shortName: "CSE-CS",
    subtitle: "Cyber Security & Forensics Track",
    description:
      "Structured MAKAUT B.Tech CSE (Cyber Security) catalog covering digital forensics, malware analysis, project management & entrepreneurship (PM&E), and communication. Initial Semester 7 subjects are listed.",
    focusAreas: ["Digital Forensics", "Malware Analysis", "PM&E"],
    accentColor: "cyan",
    accentHex: "#00f0ff",
    secondaryHex: "#8b5cf6",
  },
];

export function getDomainById(id: string): Domain | undefined {
  return DOMAINS.find((domain) => domain.id === id);
}

export function isDomainId(value: string): value is DomainId {
  return value === "cse" || value === "cse-ai" || value === "cse-cs";
}
