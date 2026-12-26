import type { SubjectSampleCopy } from "@/types/sample";

/**
 * Unique illustrative sample copies for CSE-CS — Semester 7 (4 subjects).
 * Digital Forensics (PECICB701A) uses the exact supplied Q1/Q2 content!
 */
export const CSE_CS_SAMPLES: SubjectSampleCopy[] = [
  {
    subjectId: "cse-cs-sem7-pecicb701a",
    domainId: "cse-cs",
    department: "CSE-CS",
    semester: 7,
    paperCode: "PECICB701A",
    paperName: "Digital Forensics",
    paperType: "Theory",
    primaryHex: "#25D6A2",
    secondaryHex: "#20D9FF",
    subtitle: "Evidence Acquisition, Preservation & Investigation",
    units: [
      {
        unitNumber: 1,
        title: "INTRODUCTION TO DIGITAL FORENSICS",
        topicTag: "HIGH PRIORITY",
        definitionTerm: "Digital Forensics",
        definition:
          "Digital Forensics is the science of finding, collecting, saving, examining and presenting data from computers, mobiles, networks and other digital devices so that it can be used as evidence in a court of law.",
        diagramTitle: "Forensic Investigation Process",
        diagramSteps: ["Identify", "Preserve", "Examine & Analyse", "Report", "Chain of Custody"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question:
              "What is Digital Forensics? What is the role of a forensics investigator? Who can use computer forensic evidence?",
            answer:
              "Simple idea: It is like a detective's work, but the crime scene is a computer or phone. Computer forensics started in the 1980s, mainly to investigate financial fraud and early hacking cases. It has since grown to cover mobiles, networks and the cloud.",
            bullets: [
              "Identify: Find which devices and data may hold evidence.",
              "Preserve: Protect the evidence so it does not change (make a copy, use a writeblocker).",
              "Examine and Analyse: Search files, deleted data, logs, emails and internet history to find what happened.",
              "Report: Write a clear report and explain the findings in court as an expert witness.",
              "Follow rules: Stay neutral, protect privacy and keep a proper chain of custody.",
              "Used by: Police and law enforcement agencies, courts/lawyers/judges, companies, military and intelligence agencies, and insurance/banking investigators.",
            ],
            example:
              "Police and law enforcement agencies use forensic evidence for crimes like fraud, hacking and cyber stalking, while companies investigate insider theft, data leaks and employee misuse.",
            keyTerms: ["writeblocker", "Examine and Analyse", "chain of custody", "cyber stalking"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "ELECTRONIC EVIDENCE & MEDIA HANDLING",
        topicTag: "IMPORTANT FOR EXAM",
        definitionTerm: "Electronic (digital) evidence",
        definition:
          "Electronic (digital) evidence is any information stored or sent in digital form that can help prove or disprove a fact in a case.",
        diagramTitle: "Evidence Handling Workflow",
        diagramSteps: ["Collection", "Forensic Copy", "Keyword Searching", "Sealed Storage"],
        questions: [
          {
            code: "Q2",
            marks: "5 Marks",
            question:
              "What is electronic evidence? Explain electronic media and the collection, searching and storage of electronic media.",
            answer:
              "Electronic evidence is easy to change or delete, can be copied exactly (a perfect copy is possible), and is often hidden, deleted or encrypted. Electronic media where it is stored includes hard disk, SSD, pen drive, memory card, CD/DVD, mobile phone, SIM card, server, cloud storage and CCTV recorder.",
            bullets: [
              "Collection: Photograph the scene, label every device, switch off or isolate it carefully, and make a forensic copy.",
              "Searching: Work only on the copy. Search by keywords, file type, date and time, deleted files and hidden areas.",
              "Storage: Keep the original in a sealed, labelled bag in a safe place, away from heat, water and magnets. Record every person who handles it.",
            ],
            example:
              "Emails, chat messages, documents, photos, videos, call records, log files, browser history, bank records.",
            keyTerms: ["Collection", "Searching", "Storage", "labelled bag"],
          },
        ],
      },
    ],
    quickRevision: [
      "Investigator roles: Identify → Preserve (writeblocker) → Examine & Analyse → Report → Follow rules.",
      "Early use started in the 1980s for financial fraud and early hacking cases.",
      "Never examine the original device — always work strictly on a verified forensic copy.",
      "Store originals sealed, labelled, away from heat, water, and magnets with chain of custody.",
    ],
  },
  {
    subjectId: "cse-cs-sem7-pecicb702b",
    domainId: "cse-cs",
    department: "CSE-CS",
    semester: 7,
    paperCode: "PECICB702B",
    paperName: "Malware Analysis",
    paperType: "Theory",
    primaryHex: "#e11d48",
    secondaryHex: "#9875FF",
    subtitle: "Malware Types, Static/Dynamic Analysis & Detection",
    units: [
      {
        unitNumber: 1,
        title: "Malware Taxonomy & Behavior",
        topicTag: "HIGH PRIORITY",
        definitionTerm: "Malware",
        definition:
          "Malware (malicious software) is any program designed to disrupt systems, steal sensitive data, bypass authentication, or gain unauthorized control over a computer or network.",
        diagramTitle: "Malware Analysis Pipeline",
        diagramSteps: ["Safe Lab Isolation", "Static Analysis", "Dynamic Sandboxing", "IOC Extraction"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question: "Explain the main types of malware and how they infect victim systems.",
            answer:
              "Understanding how malware spreads and hides helps analysts choose the right containment, eradication, and detection rules.",
            bullets: [
              "Virus: Attaches to legitimate files and spreads when the host file is executed.",
              "Worm: Self-replicates across networks automatically without user interaction.",
              "Trojan: Disguises itself as useful software to deliver a hidden payload.",
              "Ransomware: Encrypts victim data and demands payment for decryption keys.",
              "Spyware & Keylogger: Secretly captures keystrokes, screenshots, or credentials.",
              "Rootkit: Hides malicious processes or drivers deep inside the operating system.",
            ],
            example: "A fake invoice attachment containing a Trojan dropper downloads ransomware onto an employee laptop.",
            keyTerms: ["Worm", "Trojan", "Ransomware", "Rootkit"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Static vs Dynamic Analysis & Detection",
        topicTag: "QUICK REVISION",
        definitionTerm: "Static vs Dynamic Analysis",
        definition:
          "Static analysis examines a suspicious file without running it (hashes, strings, headers), while dynamic analysis runs the sample inside an isolated sandbox to observe live behavior.",
        diagramTitle: "Safe Sandbox Monitoring",
        diagramSteps: ["Snapshot Clean VM", "Execute Sample", "Log Registry/Network", "Revert VM"],
        questions: [
          {
            code: "Q2",
            marks: "5 Marks",
            question: "Compare basic static and dynamic malware analysis. What are Indicators of Compromise (IOCs)?",
            answer:
              "Analysts combine static and dynamic techniques inside isolated virtual machines to build accurate detection signatures without risking production networks.",
            bullets: [
              "Static Analysis: SHA-256 hashing, readable strings, PE header inspection, and checking packed/obfuscated sections.",
              "Dynamic Analysis: Monitors file creation, Windows registry edits, spawned processes, and outbound C2 network calls.",
              "IOCs: Observable forensic clues such as malicious file hashes, IP addresses, domains, mutex names, and registry keys.",
              "Safety Rule: Disable shared folders, clipboard, and live internet inside the analysis VM.",
            ],
            example: "Extracting a repeated domain name from a sandbox network capture allows firewall blocking across the campus network.",
            keyTerms: ["Static Analysis", "Dynamic Analysis", "Sandbox", "IOCs"],
          },
        ],
      },
    ],
    quickRevision: [
      "Virus needs a host file; Worm self-spreads across networks without user clicks.",
      "Static analysis = inspect without executing; Dynamic analysis = observe live in isolated VM.",
      "Key IOCs: file hashes, domains, C2 IPs, registry persistence keys, mutexes.",
      "Always take a clean VM snapshot before detonating any unknown sample.",
    ],
  },
  {
    subjectId: "cse-cs-sem7-hsmc701",
    domainId: "cse-cs",
    department: "CSE-CS",
    semester: 7,
    paperCode: "HSMC701",
    paperName: "Project Management and Entrepreneurship",
    paperType: "Theory",
    primaryHex: "#FF8A24",
    secondaryHex: "#20D9FF",
    subtitle: "Project Planning, Risk, Budgeting & Venture Building (PM&E)",
    units: [
      {
        unitNumber: 1,
        title: "Project Life Cycle & Planning",
        topicTag: "HIGH PRIORITY",
        definitionTerm: "Project Management",
        definition:
          "Project management applies structured planning, scheduling, resource allocation, monitoring, and closure practices to deliver a defined scope within time, cost, and quality goals.",
        diagramTitle: "Five Project Management Phases",
        diagramSteps: ["Initiation", "Planning", "Execution", "Monitoring & Control", "Closure"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question:
              "Explain the five phases of the project management life cycle and describe the Triple Constraint.",
            answer:
              "Every engineering or security project moves from clear initiation to formal closure while balancing three interdependent constraints: Scope, Time, and Cost (with Quality at the center).",
            bullets: [
              "Initiation: Define objective, feasibility, charter, and key stakeholders.",
              "Planning: Build Work Breakdown Structure (WBS), Gantt/CPM schedule, budget, and risk plan.",
              "Execution: Coordinate teams, assign tasks, and produce deliverables.",
              "Monitoring & Control: Track variances (PV, EV, AC) against baselines and handle change requests.",
              "Closure: Formal handover, resource release, and lessons-learned review.",
            ],
            example:
              "Adding new audit modules to a security platform (scope) typically requires more schedule time or higher budget.",
            keyTerms: ["WBS", "Triple Constraint", "CPM", "Baselines"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Risk Management & Entrepreneurship Basics",
        topicTag: "IMPORTANT TOPIC",
        definitionTerm: "Entrepreneurship",
        definition:
          "Entrepreneurship is identifying a real problem, designing a viable solution, mobilizing resources, and managing risk to build a sustainable venture.",
        diagramTitle: "Venture Validation Flow",
        diagramSteps: ["Problem Discovery", "Value Proposition", "MVP Prototype", "Customer Feedback", "Scale"],
        questions: [
          {
            code: "Q2",
            marks: "5 Marks",
            question:
              "Explain the project risk management steps and outline the core sections of a business plan.",
            answer:
              "Systematic risk management prevents cost and schedule surprises, while a concise business plan turns a technical idea into an executable roadmap.",
            bullets: [
              "Risk Steps: Identify threats, assess probability and impact, choose responses (avoid, mitigate, transfer, accept), and monitor continuously.",
              "Budget Control: Compare Planned Value (PV), Earned Value (EV), and Actual Cost (AC).",
              "Business Plan: Executive summary, problem/solution, target market, revenue model, operations, and financial forecast.",
              "Break-Even Point: Sales volume where total revenue equals total fixed plus variable costs.",
            ],
            example:
              "A student cybersecurity startup validates a small compliance-audit MVP with one college lab before full launch.",
            keyTerms: ["Risk Mitigation", "Break-Even", "MVP", "Business Plan"],
          },
        ],
      },
    ],
    quickRevision: [
      "Five phases: Initiation → Planning → Execution → Monitoring & Control → Closure.",
      "Triple Constraint: Scope, Time, and Cost directly affect Quality.",
      "Risk responses: Avoid, Mitigate, Transfer, or Accept.",
      "Break-Even Point = Fixed Costs ÷ (Selling Price − Variable Cost per unit).",
    ],
  },
  {
    subjectId: "cse-cs-sem7-oecicb701a",
    domainId: "cse-cs",
    department: "CSE-CS",
    semester: 7,
    paperCode: "OECICB701A",
    paperName: "Soft Skill and Interpersonal Communication",
    paperType: "Theory",
    primaryHex: "#14b8a6",
    secondaryHex: "#3b82f6",
    subtitle: "Communication, Teamwork, Presentations & Workplace Ethics",
    units: [
      {
        unitNumber: 1,
        title: "Effective Communication & Barriers",
        topicTag: "IMPORTANT TOPIC",
        definitionTerm: "Interpersonal Communication",
        definition:
          "Interpersonal communication is the two-way exchange of ideas, emotions, and feedback between individuals through verbal, non-verbal, and written channels.",
        diagramTitle: "Communication Cycle",
        diagramSteps: ["Sender", "Encoding", "Channel", "Decoding", "Receiver Feedback"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question: "Explain the 7 Cs of effective communication and list common barriers to workplace communication.",
            answer:
              "Clear communication avoids misunderstandings, speeds up project delivery, and builds trust across technical and non-technical teams.",
            bullets: [
              "7 Cs: Clear, Concise, Concrete, Correct, Coherent, Complete, and Courteous.",
              "Active Listening: Maintain eye contact, avoid interrupting, paraphrase key points, and ask clarifying questions.",
              "Physical & Noise Barriers: Poor audio, distractions, or noisy meeting rooms.",
              "Psychological & Cultural Barriers: Assumptions, bias, stress, or differing language nuances.",
            ],
            example: "During a stand-up meeting, summarizing the blocker in two sentences with the owner and deadline demonstrates concise clarity.",
            keyTerms: ["7 Cs", "Active Listening", "Feedback", "Barriers"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Teamwork, Presentations & Professional Skills",
        topicTag: "QUICK REVISION",
        definitionTerm: "Conflict Resolution",
        definition:
          "Conflict resolution is the constructive process of addressing disagreements transparently to reach mutually workable outcomes while preserving team respect.",
        diagramTitle: "Structured Presentation Flow",
        diagramSteps: ["Hook & Agenda", "Core Points (3 Max)", "Visual Proof", "Summary & Q&A"],
        questions: [
          {
            code: "Q2",
            marks: "5 Marks",
            question: "What traits make an engineering team effective? Outline tips for delivering confident technical presentations.",
            answer:
              "Technical skill delivers code, while collaboration, structured presentation, and emotional intelligence make engineering teams succeed reliably.",
            bullets: [
              "Effective Teamwork: Clear roles, psychological safety, transparent updates, and shared accountability.",
              "Constructive Feedback: Focus on work behavior rather than personality.",
              "Presentation Structure: Open with purpose, limit slides to clean bullets, maintain steady pace and eye contact.",
              "Time Management: Prioritize high-impact work using urgent/important matrices.",
            ],
            example: "Replacing crowded paragraphs on slides with 4 short points and a clear diagram keeps interviewers and professors engaged.",
            keyTerms: ["Teamwork", "Emotional Intelligence", "Body Language", "Q&A"],
          },
        ],
      },
    ],
    quickRevision: [
      "7 Cs: Clear, Concise, Concrete, Correct, Coherent, Complete, Courteous.",
      "Feedback closes the communication loop — without it, understanding is only assumed.",
      "Active listening requires full attention, paraphrasing, and clarifying questions.",
      "Keep slides minimal, focus feedback on behavior, and prioritize urgent vs important tasks.",
    ],
  },
];
