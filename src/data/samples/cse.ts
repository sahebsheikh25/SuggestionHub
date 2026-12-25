import type { SubjectSampleCopy } from "@/types/sample";

/**
 * Unique illustrative sample copies for Regular CSE — Semester 7 (4 subjects).
 * Honest note: Illustrative study-material format demonstrations only;
 * not official MAKAUT syllabus releases and contain no fabricated PYQs.
 */
export const CSE_SAMPLES: SubjectSampleCopy[] = [
  {
    subjectId: "cse-sem7-pec-cs701b",
    domainId: "cse",
    department: "CSE",
    semester: 7,
    paperCode: "PEC-CS701B",
    paperName: "Cloud Computing",
    paperType: "Theory",
    primaryHex: "#3b82f6",
    secondaryHex: "#20D9FF",
    subtitle: "Virtualization, Service Models & Deployment Architectures",
    units: [
      {
        unitNumber: 1,
        title: "Virtualization & Cloud Fundamentals",
        topicTag: "IMPORTANT TOPIC",
        definitionTerm: "Cloud Computing",
        definition:
          "Cloud computing is the on-demand delivery of computing power, storage, databases, and applications over the internet with pay-as-you-go pricing instead of owning physical servers.",
        diagramTitle: "Hypervisor Virtualization Stack",
        diagramSteps: ["Physical Hardware", "Hypervisor Layer", "Virtual Machines (OS)", "Cloud Applications"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question: "What is virtualization in cloud computing? Compare Type 1 and Type 2 hypervisors.",
            answer:
              "Virtualization creates multiple isolated virtual machines (VMs) on a single physical server using software called a hypervisor. It improves hardware utilization, speeds up deployment, and isolates failures.",
            bullets: [
              "Type 1 (Bare-Metal): Runs directly on physical hardware (e.g., VMware ESXi, KVM, Hyper-V) for high performance and data centers.",
              "Type 2 (Hosted): Runs on top of a host OS (e.g., VirtualBox, VMware Workstation) for testing and learning.",
              "Resource Pooling: CPU, RAM, and disk are dynamically allocated based on workload demand.",
              "Snapshot & Migration: Running VMs can be backed up or shifted between servers with minimal downtime.",
            ],
            example: "An e-commerce company runs separate web, payment, and analytics VMs on one physical cluster to handle festival traffic spikes.",
            keyTerms: ["Virtualization", "Hypervisor", "Type 1", "Type 2"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Cloud Service & Deployment Models",
        topicTag: "QUICK REVISION",
        definitionTerm: "SPI Service Model",
        definition:
          "Cloud services are organized into three primary layers — IaaS, PaaS, and SaaS — based on how much infrastructure and software the provider manages versus the customer.",
        diagramTitle: "Cloud Responsibility Layers",
        diagramSteps: ["IaaS (Servers & Network)", "PaaS (Runtime & Tools)", "SaaS (Ready Apps)", "End Users"],
        questions: [
          {
            code: "Q2",
            marks: "5 Marks",
            question: "Explain IaaS, PaaS, and SaaS, and briefly compare public, private, and hybrid deployment models.",
            answer:
              "Each service model balances control against convenience, while deployment models define who owns and accesses the underlying cloud infrastructure.",
            bullets: [
              "IaaS (Infrastructure as a Service): Virtual machines, storage, and networks (customer manages OS & apps).",
              "PaaS (Platform as a Service): Managed runtime and deployment environment (customer focuses only on code).",
              "SaaS (Software as a Service): Complete browser-based application ready for end users.",
              "Public Cloud: Shared infrastructure operated by a third-party provider over the internet.",
              "Private Cloud: Dedicated infrastructure used exclusively by a single organization.",
              "Hybrid Cloud: Combines private and public clouds so sensitive data stays internal while traffic bursts scale publicly.",
            ],
            example: "A college keeps student exam records in a private cloud while hosting public course notices on a public cloud.",
            keyTerms: ["IaaS", "PaaS", "SaaS", "Hybrid Cloud"],
          },
        ],
      },
    ],
    quickRevision: [
      "Five NIST traits: on-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.",
      "Type 1 hypervisor = bare-metal (production); Type 2 = hosted (desktop/lab).",
      "IaaS gives max control; PaaS speeds up development; SaaS requires zero setup.",
      "Hybrid cloud balances privacy compliance with elastic public scaling.",
    ],
  },
  {
    subjectId: "cse-sem7-pec-cs702e",
    domainId: "cse",
    department: "CSE",
    semester: 7,
    paperCode: "PEC-CS702E",
    paperName: "Cyber Security",
    paperType: "Theory",
    primaryHex: "#FF8A24",
    secondaryHex: "#ef4444",
    subtitle: "Security Principles, Threats, Cryptography & Defense",
    units: [
      {
        unitNumber: 1,
        title: "Security Principles & Threat Landscape",
        topicTag: "HIGH PRIORITY",
        definitionTerm: "CIA Triad",
        definition:
          "The CIA Triad is the foundational cybersecurity model comprising Confidentiality, Integrity, and Availability — ensuring data stays private, unaltered, and accessible when needed.",
        diagramTitle: "Core Security Defense Cycle",
        diagramSteps: ["Identify Assets", "Protect (Controls)", "Detect Threats", "Respond & Recover"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question: "Explain the CIA Triad and identify three common cyber threats with simple prevention measures.",
            answer:
              "Every security policy protects systems around confidentiality, integrity, and availability against both external attackers and insider mistakes.",
            bullets: [
              "Confidentiality: Prevents unauthorized reading via encryption, MFA, and access control.",
              "Integrity: Prevents tampering via hashing (SHA-256) and digital signatures.",
              "Availability: Keeps services online using redundancy, backups, and DDoS filtering.",
              "Phishing: Fraudulent emails stealing logins — counter with user awareness and MFA.",
              "Ransomware: Encrypts victim files for extortion — counter with offline backups and patching.",
              "SQL Injection: Malicious database queries — counter with parameterized statements.",
            ],
            example: "HTTPS protects a banking login by encrypting credentials (confidentiality) and verifying the bank's certificate (integrity).",
            keyTerms: ["Confidentiality", "Integrity", "Availability", "Phishing"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Cryptography & Network Protection",
        topicTag: "IMPORTANT FOR EXAM",
        definitionTerm: "Cryptography",
        definition:
          "Cryptography transforms readable plaintext into unreadable ciphertext using mathematical algorithms and keys so unauthorized observers cannot read sensitive messages.",
        diagramTitle: "Symmetric vs Asymmetric Flow",
        diagramSteps: ["Plaintext Message", "Encryption + Key", "Ciphertext Transit", "Decryption + Key"],
        questions: [
          {
            code: "Q2",
            marks: "5 Marks",
            question: "Differentiate between symmetric and asymmetric encryption. How do firewalls protect networks?",
            answer:
              "Symmetric cryptography uses one shared secret key for both encryption and decryption, whereas asymmetric cryptography uses a mathematically linked public/private key pair.",
            bullets: [
              "Symmetric (e.g., AES): Very fast, ideal for bulk data encryption, requires secure key sharing.",
              "Asymmetric (e.g., RSA): Slower, solves key exchange and enables digital signatures.",
              "Digital Signature: Signed with sender's private key and verified with sender's public key.",
              "Firewall: Inspects incoming and outgoing packets against rules to block unauthorized traffic.",
              "Defense in Depth: Combines firewalls, IDS/IPS, patching, and least-privilege access.",
            ],
            example: "TLS/HTTPS uses asymmetric RSA/ECDHE to exchange a session key, then fast symmetric AES to encrypt page data.",
            keyTerms: ["Symmetric", "Asymmetric", "AES", "Firewall"],
          },
        ],
      },
    ],
    quickRevision: [
      "CIA Triad = Confidentiality (privacy), Integrity (accuracy), Availability (uptime).",
      "Symmetric = single shared key (fast); Asymmetric = public + private keys (secure exchange).",
      "Always pair hashing + digital signatures to detect tampered files.",
      "Offline backups are the strongest recovery control against ransomware.",
    ],
  },
  {
    subjectId: "cse-sem7-oeccs701b",
    domainId: "cse",
    department: "CSE",
    semester: 7,
    paperCode: "OECCS701B",
    paperName: "Multimedia Systems",
    paperType: "Theory",
    primaryHex: "#a855f7",
    secondaryHex: "#ec4899",
    subtitle: "Digital Media Representation, Compression & Streaming",
    units: [
      {
        unitNumber: 1,
        title: "Multimedia Data & Compression Basics",
        topicTag: "IMPORTANT TOPIC",
        definitionTerm: "Multimedia System",
        definition:
          "A multimedia system integrates text, graphics, audio, images, and video digitally into a synchronized interactive experience for storage, transmission, and playback.",
        diagramTitle: "Media Compression Pipeline",
        diagramSteps: ["Raw Media Capture", "Redundancy Analysis", "Quantization & Coding", "Compressed Bitstream"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question: "Compare lossless and lossy compression techniques with suitable multimedia examples.",
            answer:
              "Compression reduces storage size and bandwidth by removing statistical or perceptual redundancy from raw digital media files.",
            bullets: [
              "Lossless Compression: Exact original data is restored after decompression (e.g., PNG, FLAC, Huffman, LZW).",
              "Lossy Compression: Drops details humans barely notice for much smaller files (e.g., JPEG, MP3, H.264).",
              "Spatial Redundancy: Neighboring pixels in an image often share similar colors.",
              "Temporal Redundancy: Consecutive video frames share mostly static backgrounds.",
            ],
            example: "A raw screenshot is best saved as PNG (lossless crisp text), while a photograph suits JPEG (lossy smaller size).",
            keyTerms: ["Lossless", "Lossy", "Huffman", "Redundancy"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Audio, Video Coding & Applications",
        topicTag: "QUICK REVISION",
        definitionTerm: "Nyquist Sampling Theorem",
        definition:
          "To reconstruct an analog audio signal accurately without aliasing, it must be sampled at least twice its highest frequency component (fs ≥ 2 × fmax).",
        diagramTitle: "Analog-to-Digital Audio Steps",
        diagramSteps: ["Analog Sound Wave", "Sampling (fs ≥ 2fmax)", "Quantization", "PCM Binary Stream"],
        questions: [
          {
            code: "Q2",
            marks: "4 Marks",
            question: "Explain audio sampling and describe how I, P, and B frames work in video compression.",
            answer:
              "Audio digitization converts continuous waveforms into discrete samples, while modern video codecs achieve high compression by coding frame differences instead of full images every frame.",
            bullets: [
              "CD Audio Standard: Uses 44.1 kHz sampling because human hearing tops out near 20 kHz.",
              "I-Frame (Intra): Complete standalone image frame used as a reference point.",
              "P-Frame (Predicted): Stores changes relative to the previous I or P frame.",
              "B-Frame (Bidirectional): Uses both past and future frames for maximum compression.",
            ],
            example: "Video conferencing apps stream live lectures efficiently using H.264 I/P/B frames and adaptive bitrates.",
            keyTerms: ["Nyquist", "I-Frame", "P-Frame", "B-Frame"],
          },
        ],
      },
    ],
    quickRevision: [
      "Lossless preserves every bit (PNG, ZIP, Huffman); Lossy discards imperceptible detail (JPEG, MP3).",
      "Nyquist rule: Sampling rate fs ≥ 2 × fmax prevents aliasing distortion.",
      "Spatial redundancy = within one image; Temporal redundancy = across video frames.",
      "I-frame = self-contained; P-frame = forward prediction; B-frame = bidirectional prediction.",
    ],
  },
  {
    subjectId: "cse-sem7-hsmc701",
    domainId: "cse",
    department: "CSE",
    semester: 7,
    paperCode: "HSMC701",
    paperName: "Project Management and Entrepreneurship",
    paperType: "Theory",
    primaryHex: "#FF8A24",
    secondaryHex: "#FFC15A",
    subtitle: "Project Planning, Risk, Budgeting & Venture Building",
    units: [
      {
        unitNumber: 1,
        title: "Project Life Cycle & Planning",
        topicTag: "HIGH PRIORITY",
        definitionTerm: "Project Management",
        definition:
          "Project management is the application of structured knowledge, skills, tools, and techniques to plan, execute, monitor, and close a temporary endeavor meeting defined scope, time, and budget goals.",
        diagramTitle: "Five Project Management Phases",
        diagramSteps: ["Initiation", "Planning", "Execution", "Monitoring & Control", "Closure"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question: "What is the project management life cycle? Explain the Triple Constraint with an example.",
            answer:
              "Every project progresses from defining goals to formal handover. Throughout execution, managers continuously balance three interdependent constraints: Scope, Time, and Cost (with Quality at the center).",
            bullets: [
              "Initiation: Define project objective, feasibility, charter, and key stakeholders.",
              "Planning: Build Work Breakdown Structure (WBS), schedule (Gantt/CPM), budget, and risk plan.",
              "Execution: Allocate resources, coordinate teams, and build deliverables.",
              "Monitoring & Control: Track progress variances against baseline plans and manage changes.",
              "Closure: Deliver final output, release resources, and capture lessons learned.",
            ],
            example: "Adding extra modules to a software product (increasing scope) usually extends the deadline or raises the development budget.",
            keyTerms: ["WBS", "Triple Constraint", "Scope", "CPM"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Risk Management & Entrepreneurship Basics",
        topicTag: "IMPORTANT TOPIC",
        definitionTerm: "Entrepreneurship",
        definition:
          "Entrepreneurship is the process of identifying a real market problem, designing a viable solution, mobilizing resources, and managing business risk to build a sustainable venture.",
        diagramTitle: "Startup Validation Flow",
        diagramSteps: ["Problem Discovery", "Value Proposition", "MVP Prototype", "Customer Feedback", "Scale"],
        questions: [
          {
            code: "Q2",
            marks: "5 Marks",
            question: "Explain the key steps in project risk management and outline core elements of a business plan.",
            answer:
              "Risk management reduces surprises before they derail deadlines or costs, while a business plan translates an entrepreneurial idea into an actionable roadmap for teams and investors.",
            bullets: [
              "Risk Steps: Identify risks, analyse probability & impact, plan responses (avoid, mitigate, transfer, accept), and monitor continuously.",
              "Budget Control: Compare Planned Value (PV), Earned Value (EV), and Actual Cost (AC) to prevent overspending.",
              "Business Plan Sections: Executive summary, problem/solution, target market, revenue model, operations plan, and financial projections.",
              "Break-Even Point: Sales level where total revenue equals total fixed plus variable costs.",
            ],
            example: "A student SaaS startup tests a small MVP with one campus first before investing heavily in full-scale marketing.",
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
];
