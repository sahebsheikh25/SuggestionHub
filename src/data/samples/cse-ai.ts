import type { SubjectSampleCopy } from "@/types/sample";

/**
 * Unique illustrative sample copies for CSE-AI — Semester 7 (4 subjects).
 * HSMC701 here carries its own unique AI-project context examples so every
 * subjectId in the catalogue has a 100% distinct sample copy.
 */
export const CSE_AI_SAMPLES: SubjectSampleCopy[] = [
  {
    subjectId: "cse-ai-sem7-pec-ai701b",
    domainId: "cse-ai",
    department: "CSE-AI",
    semester: 7,
    paperCode: "PEC-AI701B",
    paperName: "Computer Vision",
    paperType: "Theory",
    primaryHex: "#9875FF",
    secondaryHex: "#20D9FF",
    subtitle: "Image Processing, Feature Extraction & Object Recognition",
    units: [
      {
        unitNumber: 1,
        title: "Digital Image Processing & Filtering",
        topicTag: "HIGH PRIORITY",
        definitionTerm: "Computer Vision",
        definition:
          "Computer vision enables machines to capture, process, analyse, and interpret visual data from images and videos to make decisions or recognize objects automatically.",
        diagramTitle: "Classic Vision Pipeline",
        diagramSteps: ["Image Capture", "Preprocessing", "Feature Extraction", "Classification"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question: "What is image filtering? Explain smoothing filters and edge detection using Sobel and Canny operators.",
            answer:
              "Spatial filtering modifies each pixel using a weighted neighborhood kernel to suppress noise, sharpen edges, or extract structural boundaries.",
            bullets: [
              "Gaussian Smoothing: Blurs random pixel noise gently while preserving broad shapes.",
              "Median Filter: Excellent for removing isolated salt-and-pepper noise without excessive blur.",
              "Sobel Operator: Computes horizontal (Gx) and vertical (Gy) intensity gradients to highlight edges.",
              "Canny Edge Detector: Multi-stage detector (Gaussian smooth → gradient → non-max suppression → hysteresis thresholding) producing crisp thin edges.",
            ],
            example: "License-plate recognition first removes camera noise and detects character edges before optical character reading.",
            keyTerms: ["Kernel", "Gaussian", "Sobel", "Canny Edge"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Feature Extraction & Object Recognition",
        topicTag: "IMPORTANT TOPIC",
        definitionTerm: "Feature Descriptor",
        definition:
          "A feature descriptor encodes distinctive local patterns (corners, gradients, textures) into numerical vectors so matching or recognition remains robust under scale, lighting, or rotation changes.",
        diagramTitle: "CNN Object Recognition Layers",
        diagramSteps: ["Input Pixels", "Conv + ReLU", "Pooling Maps", "Fully Connected Output"],
        questions: [
          {
            code: "Q2",
            marks: "5 Marks",
            question: "Explain how Convolutional Neural Networks (CNNs) recognize objects compared to classical feature descriptors.",
            answer:
              "Classical methods rely on hand-crafted descriptors (like HOG or SIFT), whereas CNNs automatically learn hierarchical visual features directly from labeled training images.",
            bullets: [
              "Convolution Layers: Learn filters progressing from simple edges to textures and object parts.",
              "Pooling Layers: Downsample feature maps to reduce computation and add translation tolerance.",
              "Classical Descriptors (SIFT/ORB/HOG): Work well with small datasets and low compute.",
              "Evaluation Metrics: Classification uses accuracy/F1; object detection uses IoU and mAP.",
            ],
            example: "Medical imaging models detect abnormalities by highlighting regions across stacked convolutional feature maps.",
            keyTerms: ["CNN", "Pooling", "SIFT / HOG", "IoU"],
          },
        ],
      },
    ],
    quickRevision: [
      "Median filter removes salt-and-pepper noise; Gaussian smooths continuous noise.",
      "Canny edge detector yields thin, well-connected edges via hysteresis thresholding.",
      "Hand-crafted features (SIFT, HOG, ORB) vs learned CNN hierarchies.",
      "IoU (Intersection over Union) measures how accurately a predicted box overlaps truth.",
    ],
  },
  {
    subjectId: "cse-ai-sem7-pec-ai702a",
    domainId: "cse-ai",
    department: "CSE-AI",
    semester: 7,
    paperCode: "PEC-AI702A",
    paperName: "Robotics",
    paperType: "Theory",
    primaryHex: "#8b5cf6",
    secondaryHex: "#20D9FF",
    subtitle: "Sensors, Actuators, Kinematics & Feedback Control",
    units: [
      {
        unitNumber: 1,
        title: "Robot Architecture, Sensors & Actuators",
        topicTag: "IMPORTANT TOPIC",
        definitionTerm: "Degrees of Freedom (DOF)",
        definition:
          "Degrees of Freedom denote the number of independent joints or motions a robotic manipulator or mobile platform can execute to reach a desired position and orientation.",
        diagramTitle: "Sense–Plan–Act Control Loop",
        diagramSteps: ["Sensors", "Controller / Planner", "Actuators", "Robot Environment"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question: "Distinguish between sensors and actuators in robotics. Explain internal vs external sensors with examples.",
            answer:
              "Sensors give a robot perception of itself and its surroundings, while actuators convert electrical, hydraulic, or pneumatic energy into physical motion.",
            bullets: [
              "Proprioceptive (Internal) Sensors: Measure internal state such as joint encoders, potentiometers, and IMUs.",
              "Exteroceptive (External) Sensors: Measure the environment such as LiDAR, ultrasonic, cameras, and force sensors.",
              "Electric Actuators (DC/Servo/Stepper): Clean, precise, ideal for light and lab robots.",
              "Hydraulic & Pneumatic Actuators: High force for heavy industrial lifting and fast gripping.",
            ],
            example: "An autonomous delivery bot uses wheel encoders to estimate travel distance and LiDAR to avoid obstacles.",
            keyTerms: ["DOF", "Proprioceptive", "Exteroceptive", "Servo Motor"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Kinematics & PID Control Basics",
        topicTag: "HIGH PRIORITY",
        definitionTerm: "Forward vs Inverse Kinematics",
        definition:
          "Forward kinematics computes end-effector pose from known joint angles, while inverse kinematics solves the required joint angles to reach a target pose.",
        diagramTitle: "Closed-Loop PID Feedback",
        diagramSteps: ["Desired Pose", "Error Calculation", "PID Gains (P/I/D)", "Motor Output"],
        questions: [
          {
            code: "Q2",
            marks: "5 Marks",
            question: "Compare forward and inverse kinematics and explain the role of P, I, and D terms in a PID controller.",
            answer:
              "Kinematics determines geometric motion without considering forces, while PID control continuously drives tracking error toward zero.",
            bullets: [
              "Forward Kinematics: Usually straightforward with a unique end-effector solution (e.g., DH parameters).",
              "Inverse Kinematics: Harder; may have multiple solutions or unreachable workspace singularities.",
              "Proportional (P): Reacts immediately to current error size.",
              "Integral (I): Eliminates persistent steady-state offset over time.",
              "Derivative (D): Damps rapid changes to minimize overshoot and oscillation.",
            ],
            example: "A robotic pick-and-place arm solves inverse kinematics to align its gripper above a box, then uses PID control to stop smoothly.",
            keyTerms: ["Forward Kinematics", "Inverse Kinematics", "PID", "DH Parameters"],
          },
        ],
      },
    ],
    quickRevision: [
      "Sense → Plan → Act loop links sensors, controller algorithms, and actuators.",
      "Internal sensors track robot state (encoders/IMU); External sensors perceive world (LiDAR/camera).",
      "Forward kinematics = joint angles → pose; Inverse = target pose → joint angles.",
      "PID: P = present error, I = accumulated steady error, D = rate-of-change damping.",
    ],
  },
  {
    subjectId: "cse-ai-sem7-oec-ai701c",
    domainId: "cse-ai",
    department: "CSE-AI",
    semester: 7,
    paperCode: "OEC-AI701C",
    paperName: "E-commerce and ERP",
    paperType: "Theory",
    primaryHex: "#38bdf8",
    secondaryHex: "#9875FF",
    subtitle: "Enterprise Architecture, ERP Modules & Digital Commerce",
    units: [
      {
        unitNumber: 1,
        title: "E-Commerce Business Models & Architecture",
        topicTag: "IMPORTANT TOPIC",
        definitionTerm: "E-Commerce",
        definition:
          "Electronic commerce involves buying, selling, marketing, and servicing goods or information over computer networks, supported by digital payments, logistics, and security.",
        diagramTitle: "E-Commerce Transaction Flow",
        diagramSteps: ["Catalog & Cart", "Order Validation", "Payment Auth", "Fulfillment & Tracking"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question: "Explain B2B, B2C, C2C, and C2B e-commerce models with practical examples.",
            answer:
              "E-commerce models are classified based on the parties participating in the online transaction and how value is exchanged.",
            bullets: [
              "B2B (Business-to-Business): Companies trade bulk inventory or services (e.g., wholesaler portals).",
              "B2C (Business-to-Consumer): Businesses sell directly to individual buyers (e.g., retail storefronts).",
              "C2C (Consumer-to-Consumer): Individuals buy and sell through intermediary marketplaces.",
              "C2B (Consumer-to-Business): Freelancers or creators offer skills/content purchased by organizations.",
            ],
            example: "A single manufacturer may buy raw materials over a B2B portal and sell finished gadgets directly to students via B2C.",
            keyTerms: ["B2B", "B2C", "C2C", "C2B"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Enterprise Resource Planning (ERP)",
        topicTag: "QUICK REVISION",
        definitionTerm: "ERP System",
        definition:
          "Enterprise Resource Planning integrates core business functions — finance, HR, procurement, inventory, and sales — onto a single shared database for real-time visibility.",
        diagramTitle: "Centralized ERP Data Core",
        diagramSteps: ["Finance & Accounts", "Inventory / Supply", "Shared ERP DB", "HR & Payroll", "CRM / Sales"],
        questions: [
          {
            code: "Q2",
            marks: "5 Marks",
            question: "What are the major modules of an ERP system? Mention key benefits and implementation challenges.",
            answer:
              "Instead of disconnected spreadsheets in every department, ERP enforces unified workflows and accurate cross-department reporting.",
            bullets: [
              "Core Modules: Finance & Accounting, Supply Chain/Inventory, Human Resources, Manufacturing, and CRM.",
              "Key Benefits: Single source of truth, reduced duplication, faster decision-making, and audit trails.",
              "Challenges: High upfront cost, data migration errors, resistance to change, and customization complexity.",
              "Success Factors: Strong leadership sponsorship, phased rollout, and user training.",
            ],
            example: "When a B2C website confirms an order, ERP immediately updates warehouse stock, raises an invoice, and schedules dispatch.",
            keyTerms: ["Single Source of Truth", "CRM", "Supply Chain", "Data Migration"],
          },
        ],
      },
    ],
    quickRevision: [
      "E-commerce models: B2B (bulk/enterprise), B2C (retail), C2C (peer market), C2B (freelance).",
      "ERP eliminates isolated department silos through one centralized database.",
      "Core ERP modules: Finance, HR, Inventory/SCM, Production, CRM.",
      "Change management, training, and clean data migration decide ERP success.",
    ],
  },
  {
    subjectId: "cse-ai-sem7-hsmc701",
    domainId: "cse-ai",
    department: "CSE-AI",
    semester: 7,
    paperCode: "HSMC701",
    paperName: "Project Management and Entrepreneurship",
    paperType: "Theory",
    primaryHex: "#FF8A24",
    secondaryHex: "#FFC15A",
    subtitle: "AI Venture Planning, Feasibility, Risk & Leadership",
    units: [
      {
        unitNumber: 1,
        title: "Feasibility Analysis & Project Scheduling",
        topicTag: "HIGH PRIORITY",
        definitionTerm: "Feasibility Study",
        definition:
          "A feasibility study objectively evaluates whether a proposed technical or business project is viable across technical, economic, operational, legal, and schedule dimensions before heavy investment.",
        diagramTitle: "Scheduling Network Flow",
        diagramSteps: ["Task List", "Dependencies", "PERT / CPM Path", "Resource Allocation"],
        questions: [
          {
            code: "Q1",
            marks: "5 Marks",
            question: "Compare PERT and CPM scheduling techniques and explain the critical path in a project.",
            answer:
              "Network scheduling methods visualize task dependencies so managers know which activities directly control the final completion date.",
            bullets: [
              "CPM (Critical Path Method): Deterministic durations; focuses on balancing time and cost.",
              "PERT (Program Evaluation & Review Technique): Probabilistic 3-time estimates (optimistic, most likely, pessimistic).",
              "Critical Path: The longest sequence of dependent activities with zero slack/float.",
              "Schedule Risk: Any delay on a critical-path task pushes back the overall project deadline.",
            ],
            example: "In an AI prototype launch, delaying dataset labeling blocks model training and evaluation, placing it on the critical path.",
            keyTerms: ["PERT", "CPM", "Critical Path", "Feasibility"],
          },
        ],
      },
      {
        unitNumber: 2,
        title: "Innovation, Funding & Venture Execution",
        topicTag: "IMPORTANT TOPIC",
        definitionTerm: "Startup Ecosystem & Funding",
        definition:
          "Early-stage ventures transition from idea to sustainable business using structured funding stages — bootstrapping, angel investment, incubation grants, and venture capital.",
        diagramTitle: "Early Venture Funding Stages",
        diagramSteps: ["Bootstrapping", "Incubation / Grants", "Angel Investors", "Venture Capital"],
        questions: [
          {
            code: "Q2",
            marks: "5 Marks",
            question: "Explain the stages of startup funding and key intellectual property (IP) protections for tech entrepreneurs.",
            answer:
              "Selecting the right funding path preserves founder equity while providing working capital, and IP protection safeguards original technical innovations.",
            bullets: [
              "Bootstrapping: Self-funding early validation to keep full ownership.",
              "Angel & Seed Capital: Early external investment supporting MVP build and initial market traction.",
              "Venture Capital: Larger growth capital for scaling operations and market expansion.",
              "IP Protections: Patents (novel inventions), Copyrights (source code & documents), and Trademarks (brand identity).",
            ],
            example: "An AI team registers its brand name as a trademark and documents proprietary training pipelines while applying for a campus incubator grant.",
            keyTerms: ["Bootstrapping", "Venture Capital", "Patent", "Trademark"],
          },
        ],
      },
    ],
    quickRevision: [
      "Five feasibility lenses: Technical, Economic, Operational, Legal, and Schedule.",
      "CPM = deterministic time estimates; PERT = 3-point probabilistic estimates.",
      "Critical path has ZERO slack — any delay delays the entire project.",
      "IP basics: Patent (invention), Copyright (code/content), Trademark (brand name/logo).",
    ],
  },
];
