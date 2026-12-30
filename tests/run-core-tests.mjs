import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const rootDir = process.cwd();
const outDir = path.join(rootDir, ".tmp-tests");

function compileProjectModules() {
  fs.rmSync(outDir, { recursive: true, force: true });
  const files = [
    "src/types/academic.ts",
    "src/types/product.ts",
    "src/types/order.ts",
    "src/types/calendar.ts",
    "src/types/sample.ts",
    "src/types/review.ts",
    "src/config/site.ts",
    "src/config/google-forms.ts",
    "src/data/domains.ts",
    "src/data/subjects.ts",
    "src/data/samples/cse.ts",
    "src/data/samples/cse-cs.ts",
    "src/data/samples/cse-ai.ts",
    "src/data/samples/index.ts",
    "src/data/generated-subject-previews.ts",
    "src/data/products.ts",
    "src/data/micro-suggestion.ts",
    "src/data/packages.ts",
    "src/data/catalog.ts",
    "src/data/calendar.ts",
    "src/lib/pricing.ts",
    "src/lib/calendar-utils.ts",
    "src/lib/calendar-ics.ts",
    "src/lib/cart.ts",
    "src/lib/validation.ts",
    "src/lib/order-reference.ts",
    "src/lib/order-status.ts",
    "src/lib/order-status-api.ts",
    "src/lib/google-forms.ts",
    "src/lib/reviews-api.ts",
  ];

  const compilerOptions = {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    esModuleInterop: true,
    strict: true,
    skipLibCheck: true,
    outDir,
    rootDir: path.join(rootDir, "src"),
    baseUrl: rootDir,
    paths: { "@/*": ["src/*"] },
  };

  const program = ts.createProgram(
    files.map((f) => path.join(rootDir, f)),
    compilerOptions
  );
  program.emit();

  // Rewrite `@/` imports inside emitted CommonJS files to relative paths inside `.tmp-tests`
  const rewriteDir = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        rewriteDir(fullPath);
      } else if (entry.name.endsWith(".js")) {
        let code = fs.readFileSync(fullPath, "utf8");
        code = code.replace(/require\("@\/([^"]+)"\)/g, (_m, target) => {
          let rel = path.relative(path.dirname(fullPath), path.join(outDir, target));
          rel = rel.replace(/\\/g, "/");
          if (!rel.startsWith(".")) rel = `./${rel}`;
          return `require("${rel}")`;
        });
        fs.writeFileSync(fullPath, code, "utf8");
      }
    }
  };
  rewriteDir(outDir);
}

compileProjectModules();

const { INITIAL_SUBJECTS } = require(path.join(outDir, "data/subjects.js"));
const { SUBJECT_SAMPLES, getSampleBySubjectId } = require(path.join(outDir, "data/samples/index.js"));
const {
  GENERATED_SUBJECT_PREVIEWS,
  getGeneratedSubjectPreviewUrl,
} = require(path.join(outDir, "data/generated-subject-previews.js"));
const { buildIndividualProducts } = require(path.join(outDir, "data/products.js"));
const { buildMicroSuggestionProducts } = require(path.join(outDir, "data/micro-suggestion.js"));
const { buildSemesterPackages } = require(path.join(outDir, "data/packages.js"));
const {
  reconcileCart,
  addProductToCartState,
  parseStoredCart,
  summarizeCartForOrder,
  getCartScope,
  validateOrderScopeMatch,
} = require(path.join(outDir, "lib/cart.js"));
const { validateCustomerForm } = require(path.join(outDir, "lib/validation.js"));
const { generateOrderReference } = require(path.join(outDir, "lib/order-reference.js"));
const {
  getInitialOrderStatuses,
  getOrderProgressSteps,
  deriveOrderStatus,
  validateManualStatusUpdate,
} = require(path.join(outDir, "lib/order-status.js"));
const {
  parseLiveOrderStatusPayload,
  fetchLiveOrderStatus,
} = require(path.join(outDir, "lib/order-status-api.js"));
const {
  ACADEMIC_ROUTINE_META,
  EXAM_ROUTINE_ENTRIES,
} = require(path.join(outDir, "data/calendar.js"));
const {
  filterCalendarExams,
  getCalendarDashboardStats,
  getCountdownBreakdown,
  detectRoutineConflicts,
  buildMonthGrid,
} = require(path.join(outDir, "lib/calendar-utils.js"));
const { generateExamsIcs } = require(path.join(outDir, "lib/calendar-ics.js"));
const { GOOGLE_FORMS_CONFIG, getGoogleFormsConfigStatus } = require(path.join(outDir, "config/google-forms.js"));
const {
  submitOrderToGoogleForms,
  buildGoogleFormsBody,
} = require(path.join(outDir, "lib/google-forms.js"));
const {
  parseApprovedReviews,
  normalizeSemester,
  validateReviewSubmission,
  submitStudentReview,
} = require(path.join(outDir, "lib/reviews-api.js"));

let passed = 0;
async function test(name, fn) {
  await fn();
  console.log(`PASS  ${name}`);
  passed += 1;
}

try {
  // 1. Catalog rules
  await test("Initial catalog preserves exact subject counts, sequence, and domain separation", () => {
    const cse7 = INITIAL_SUBJECTS.filter((s) => s.domainId === "cse" && s.semester === 7 && !s.excludeFromBundle);
    const cs7 = INITIAL_SUBJECTS.filter((s) => s.domainId === "cse-cs" && s.semester === 7 && !s.excludeFromBundle);
    const ai7 = INITIAL_SUBJECTS.filter((s) => s.domainId === "cse-ai" && s.semester === 7 && !s.excludeFromBundle);

    assert.equal(cse7.length, 4);
    assert.deepEqual(
      cse7.map((s) => [s.paperCode, s.paperName, s.paperType, s.department]),
      [
        ["PEC-CS701B", "Cloud Computing", "Theory", "CSE"],
        ["PEC-CS702E", "Cyber Security", "Theory", "CSE"],
        ["OECCS701B", "Multimedia Systems", "Theory", "CSE"],
        ["HSMC701", "Project Management and Entrepreneurship", "Theory", "CSE"],
      ]
    );

    assert.equal(cs7.length, 4);
    assert.deepEqual(
      cs7.map((s) => [s.paperCode, s.paperName, s.paperType, s.department]),
      [
        ["PECICB701A", "Digital Forensics", "Theory", "CSE-CS"],
        ["PECICB702B", "Malware Analysis", "Theory", "CSE-CS"],
        ["HSMC701", "Project Management and Entrepreneurship", "Theory", "CSE-CS"],
        ["OECICB701A", "Soft Skill and Interpersonal Communication", "Theory", "CSE-CS"],
      ]
    );
    assert.equal(cs7.some((s) => s.paperCode === "PROJICB781"), false);
    for (const code of ["PEC-CS701B", "PEC-CS702E", "OECCS701B"]) {
      assert.equal(cs7.some((s) => s.paperCode === code), false);
    }

    assert.equal(ai7.length, 4);
    assert.equal(cse7.filter((s) => s.paperCode === "HSMC701").length, 1);
    assert.equal(cs7.filter((s) => s.paperCode === "HSMC701").length, 1);
    assert.equal(ai7.filter((s) => s.paperCode === "HSMC701").length, 1);
    // All subjects have unique IDs and remain honestly unpublished until live Drive verification
    assert.equal(new Set(INITIAL_SUBJECTS.map((s) => s.id)).size, INITIAL_SUBJECTS.length);
    assert.equal(INITIAL_SUBJECTS.every((s) => s.isPublished === false), true);
  });

  await test("Unpublished PDFs stay honestly marked unpublished while all non-disabled subjects use the exact Sem 7 checkout flow", () => {
    const products = buildIndividualProducts(INITIAL_SUBJECTS);
    const packages = buildSemesterPackages(INITIAL_SUBJECTS);
    // Honest PDF status: never falsely claim unverified PDFs are PDF Available
    assert.equal(products.every((p) => p.isAvailable === false), true);
    assert.equal(packages.every((p) => p.isAvailable === false), true);
    assert.equal(products.every((p) => p.isOrderable === true && p.availabilityLabel === "Order Open"), true);
    assert.equal(packages.length, 17); // 8 CSE + 8 CSE-CS + 1 CSE-AI
    assert.equal(packages.every((p) => p.isOrderable === true && p.availabilityLabel === "Order Open"), true);

    // Disabled PDF status strictly blocks purchasing even if isPublished is true
    const disabledTest = buildIndividualProducts([
      { ...INITIAL_SUBJECTS[0], isPublished: true, pdfStatus: "DISABLED" },
    ])[0];
    assert.equal(disabledTest.isAvailable, false);
    assert.equal(disabledTest.isOrderable, false);
    assert.equal(disabledTest.availabilityLabel, "DISABLED");
  });

  await test("Package savings math is exact and never invents fake discounts", () => {
    const packages = buildSemesterPackages(INITIAL_SUBJECTS);
    const csePkg = packages.find((p) => p.domainId === "cse" && p.semester === 7);
    const csPkg = packages.find((p) => p.domainId === "cse-cs" && p.semester === 7);
    const aiPkg = packages.find((p) => p.domainId === "cse-ai" && p.semester === 7);
    assert.equal(csePkg.individualTotalValue, 4 * 29); // 116
    assert.equal(csePkg.savingsAmount, 116 - 149); // -33 (honest negative!)
    assert.equal(csePkg.savingsPercent, 0);
    assert.equal(csPkg.individualTotalValue, 4 * 29); // 116
    assert.equal(csPkg.savingsAmount, 116 - 149); // -33 (honest negative!)
    assert.equal(csPkg.savingsPercent, 0);
    assert.equal(aiPkg.individualTotalValue, 4 * 29); // 116
    assert.equal(aiPkg.savingsAmount, 116 - 149); // -33 (honest negative!)
    assert.equal(aiPkg.savingsPercent, 0);
  });

  // 2. Cart & pricing engine using published fixture (simulating owner-supplied PDFs)
  const publishedFixture = INITIAL_SUBJECTS.map((s) => ({ ...s, isPublished: true }));
  const partialFixture = INITIAL_SUBJECTS.map((s, idx) =>
    s.domainId === "cse-ai" && idx === 8 ? { ...s, isPublished: false } : { ...s, isPublished: true }
  );
  const pubCatalog = [
    ...buildIndividualProducts(publishedFixture),
    ...buildSemesterPackages(publishedFixture),
  ];

  await test("Incomplete package stays unavailable even if only 1 PDF is missing", () => {
    const partialPkgs = buildSemesterPackages(partialFixture);
    const aiPkg = partialPkgs.find((p) => p.domainId === "cse-ai" && p.semester === 7);
    const csPkg = partialPkgs.find((p) => p.domainId === "cse-cs" && p.semester === 7);
    assert.equal(aiPkg.isAvailable, false);
    assert.equal(aiPkg.missingSubjectsCount, 1);
    assert.equal(csPkg.isAvailable, true);
  });

  await test("Cart blocks tampered prices from localStorage and deduplicates", () => {
    const raw = JSON.stringify([
      { productId: "ind-cse-sem7-pec-cs701b", price: 1, quantity: 99 },
      { productId: "ind-cse-sem7-pec-cs701b", price: 0 },
      { productId: "non-existent-id" },
    ]);
    const parsed = parseStoredCart(raw);
    const reconciled = reconcileCart(parsed, pubCatalog);
    assert.equal(reconciled.itemCount, 1);
    assert.equal(reconciled.items[0].unitPrice, 29);
    assert.equal(reconciled.items[0].product.department, "CSE");
    assert.equal(reconciled.items[0].product.semester, 7);
    assert.equal(reconciled.total, 29);
    assert.equal(reconciled.notices.length, 2);
  });

  await test("Adding a package replaces overlapping individual subjects (no double charging)", () => {
    let state = [];
    let res = addProductToCartState(state, "ind-cse-sem7-pec-cs701b", pubCatalog);
    assert.equal(res.added, true);
    state = res.nextItems;

    res = addProductToCartState(state, "ind-cse-sem7-pec-cs702e", pubCatalog);
    assert.equal(res.added, true);
    state = res.nextItems;

    res = addProductToCartState(state, "pkg-cse-sem7", pubCatalog);
    assert.equal(res.added, true);
    assert.equal(res.notice.type, "replaced_by_package");
    const reconciled = reconcileCart(res.nextItems, pubCatalog);
    assert.equal(reconciled.itemCount, 1);
    assert.equal(reconciled.total, 149);

    // Trying to add an individual already inside the Regular CSE package must be blocked
    const blocked = addProductToCartState(res.nextItems, "ind-cse-sem7-hsmc701", pubCatalog);
    assert.equal(blocked.added, false);

    // Adding CSE-AI's independent HSMC701 IS allowed because it is a different domain!
    const independent = addProductToCartState(res.nextItems, "ind-cse-ai-sem7-hsmc701", pubCatalog);
    assert.equal(independent.added, true);
    const combined = reconcileCart(independent.nextItems, pubCatalog);
    assert.equal(combined.total, 149 + 29);

    const summary = summarizeCartForOrder(combined.items);
    assert.equal(
      summary.productTypeSummary,
      "Mixed (Complete Subject Suggestion + Complete Semester Package — FREE Micro Included)"
    );
    assert.match(summary.paperCodesSummary, /PEC-CS701B/);
    assert.match(summary.paperCodesSummary, /HSMC701/);
  });

  await test("Micro Suggestion is bundled FREE with ₹29 & ₹149 orders (not sold separately) and has separate PDFs", () => {
    const microProducts = buildMicroSuggestionProducts(INITIAL_SUBJECTS);
    const completeProducts = buildIndividualProducts(INITIAL_SUBJECTS);
    const packages = buildSemesterPackages(INITIAL_SUBJECTS);
    const purchasableCatalog = [...completeProducts, ...packages];

    assert.equal(microProducts.length, 12);
    for (const mp of microProducts) {
      assert.equal(mp.type, "micro_suggestion");
      assert.equal(mp.price, 0);
      assert.equal(mp.isOrderable, false); // FREE with ₹29 & ₹149, never sold separately
      assert.match(mp.samplePdfUrl, /^\/samples\/micro-suggestion\/.+\.pdf$/);
      const diskPath = path.join(rootDir, "public", mp.samplePdfUrl.replace(/^\//, ""));
      assert.equal(fs.existsSync(diskPath), true, `Missing Micro Suggestion PDF: ${diskPath}`);
    }

    // Any stale micro-* ID left in localStorage must be dropped with a clear FREE notice
    const staleMicro = parseStoredCart(JSON.stringify([{ productId: "micro-cse-sem7-pec-cs701b" }]));
    const recStale = reconcileCart(staleMicro, purchasableCatalog);
    assert.equal(recStale.itemCount, 0);
    assert.match(recStale.notices[0].message, /FREE/);

    // ₹29 individual order includes FREE Micro Suggestion in order summary
    const recComplete = reconcileCart(
      parseStoredCart(JSON.stringify([{ productId: "ind-cse-sem7-pec-cs701b" }])),
      purchasableCatalog
    );
    assert.equal(recComplete.total, 29);
    const indSummary = summarizeCartForOrder(recComplete.items);
    assert.equal(indSummary.productTypeSummary, "Complete Subject Suggestion (+ FREE Micro Suggestion)");
    assert.equal(indSummary.selectedSubjectsSummary, "Cloud Computing [+ FREE Micro Suggestion]");
    assert.equal(indSummary.paperCodesSummary, "PEC-CS701B");

    // ₹149 semester bundle includes FREE Micro Suggestions for every included subject
    const recPkg = reconcileCart(
      parseStoredCart(JSON.stringify([{ productId: "pkg-cse-sem7" }])),
      purchasableCatalog
    );
    assert.equal(recPkg.total, 149);
    const pkgSummary = summarizeCartForOrder(recPkg.items);
    assert.equal(pkgSummary.productTypeSummary, "Complete Semester Package (+ FREE Micro Suggestions)");
    assert.match(pkgSummary.selectedSubjectsSummary, /FREE Micro/);
  });

  await test("Validation enforces all 6 required student fields and UTR", () => {
    const invalid = validateCustomerForm({
      fullName: "A",
      semester: "",
      academicYear: "bad",
      mobileNumber: "12345",
      email: "not-an-email",
      department: "",
      utr: "12",
    });
    assert.equal(invalid.isValid, false);
    assert.equal(Object.keys(invalid.errors).length, 7);

    const valid = validateCustomerForm({
      fullName: "Subham Das",
      semester: 7,
      academicYear: "2026-2027",
      mobileNumber: "+91 9876543210",
      email: "student@example.com",
      department: "CSE-CS",
      utr: "435912345678",
    });
    assert.equal(valid.isValid, true);
  });

  await test("Order reference format matches SUG-YYYYMMDD-XXXXXX", () => {
    const ref = generateOrderReference(new Date("2026-12-24T10:00:00Z"));
    assert.match(ref, /^SUG-20261224-[A-Z2-9]{6}$/);
  });

  await test("Google Forms connects all 16 verified entry IDs and guards missing configs", async () => {
    const status = getGoogleFormsConfigStatus();
    assert.equal(status.configured, true);
    assert.equal(status.missingKeys.length, 0);
    assert.equal(
      status.actionUrl,
      "https://docs.google.com/forms/d/e/1FAIpQLSfmj2SLk6gW1oyzYkli9Gr7AlNPaLyZn1q-ayYiYgZ_-mIeIg/formResponse"
    );

    const payload = {
      orderReference: "SUG-20261224-ABCDEF",
      fullName: "Test Student",
      semester: "7",
      academicYear: "2026-2027",
      mobileNumber: "9876543210",
      email: "test@example.com",
      department: "CSE",
      productType: "Individual Subject Suggestion",
      selectedSubjects: "Cloud Computing",
      paperCodes: "PEC-CS701B",
      totalAmount: 29,
      paymentMethod: "Personal UPI",
      utr: "435912345678",
      paymentStatus: "Pending Verification",
      deliveryStatus: "Pending",
      submittedAt: "2026-12-25T11:00:00.000Z",
    };

    const body = buildGoogleFormsBody(payload);
    assert.equal(Array.from(body.keys()).length, 16);
    assert.equal(body.get("entry.25823134"), "SUG-20261224-ABCDEF");
    assert.equal(body.get("entry.1308928250"), "Pending Verification");
    assert.equal(body.get("entry.2016253881"), "Pending");
    assert.equal(body.get("entry.1057581533"), "2026-12-25T11:00:00.000Z");

    // Empty override config must still NEVER fake success
    const emptyConfig = {
      formId: "",
      entries: Object.fromEntries(Object.keys(Object.fromEntries(body)).map((k) => [k, ""])),
    };
    const blocked = await submitOrderToGoogleForms(payload, {
      formId: "",
      entries: {
        orderReference: "",
        fullName: "",
        department: "",
        semester: "",
        academicYear: "",
        mobileNumber: "",
        email: "",
        productType: "",
        selectedSubjects: "",
        paperCodes: "",
        totalAmount: "",
        paymentMethod: "",
        utr: "",
        paymentStatus: "",
        deliveryStatus: "",
        orderTimestamp: "",
      },
    });
    assert.equal(emptyConfig.formId, "");
    assert.equal(blocked.ok, false);
    assert.equal(blocked.reason, "NOT_CONFIGURED");
  });

  await test("Order status model enforces manual verification and progress steps", () => {
    const initial = getInitialOrderStatuses();
    assert.equal(initial.orderStatus, "Submitted");
    assert.equal(initial.paymentStatus, "Pending Verification");
    assert.equal(initial.deliveryStatus, "Pending");

    // Progress tracker for freshly submitted order
    const stepsPending = getOrderProgressSteps("Pending Verification", "Pending");
    assert.equal(stepsPending[0].state, "completed"); // Order Submitted
    assert.equal(stepsPending[1].state, "current");   // Payment Verified (awaiting)
    assert.equal(stepsPending[2].state, "pending");   // PDF Delivered

    // Rejected payment pauses delivery
    const stepsRejected = getOrderProgressSteps("Rejected", "Pending");
    assert.equal(stepsRejected[1].state, "rejected");
    assert.equal(stepsRejected[2].state, "pending");

    // Verified + Processing
    const stepsProcessing = getOrderProgressSteps("Verified", "Processing");
    assert.equal(stepsProcessing[1].state, "completed");
    assert.equal(stepsProcessing[2].state, "current");

    // Verified + Delivered
    const stepsDone = getOrderProgressSteps("Verified", "Delivered");
    assert.equal(stepsDone.every((s) => s.state === "completed"), true);

    // Guard blocks Processing/Delivered when payment is NOT Verified
    assert.equal(validateManualStatusUpdate("Pending Verification", "Delivered").valid, false);
    assert.equal(validateManualStatusUpdate("Pending Verification", "Processing").valid, false);
    assert.equal(validateManualStatusUpdate("Rejected", "Delivered").valid, false);
    assert.equal(validateManualStatusUpdate("Verified", "Processing").valid, true);
    assert.equal(validateManualStatusUpdate("Verified", "Delivered").valid, true);
  });

  await test("All 5 live order-status sync scenarios behave accurately", async () => {
    // 1. Pending Verification + Pending → Submitted
    assert.equal(deriveOrderStatus("Pending Verification", "Pending"), "Submitted");
    const case1 = parseLiveOrderStatusPayload(
      {
        found: true,
        orderReference: "SUG-20261225-TEST01",
        paymentStatus: "Pending Verification",
        deliveryStatus: "Pending",
        lastUpdated: "2026-12-25T11:00:00.000Z",
      },
      "SUG-20261225-TEST01"
    );
    assert.equal(case1.ok, true);
    assert.equal(case1.data.orderStatus, "Submitted");

    // 2. Verified + Pending → Under Verification
    assert.equal(deriveOrderStatus("Verified", "Pending"), "Under Verification");
    const case2 = parseLiveOrderStatusPayload(
      {
        found: true,
        orderReference: "SUG-20261225-TEST02",
        paymentStatus: "Verified",
        deliveryStatus: "Pending",
        lastUpdated: "2026-12-25T11:10:00.000Z",
      },
      "SUG-20261225-TEST02"
    );
    assert.equal(case2.ok, true);
    assert.equal(case2.data.orderStatus, "Under Verification");
    assert.equal(case2.data.paymentStatus, "Verified");
    assert.equal(case2.data.deliveryStatus, "Pending");

    // 3. Verified + Delivered → Delivered (all 3 steps completed, PII stripped)
    assert.equal(deriveOrderStatus("Verified", "Delivered"), "Delivered");
    const case3 = parseLiveOrderStatusPayload(
      {
        found: true,
        orderReference: "SUG-20261225-TEST03",
        orderStatus: "Completed",
        paymentStatus: "Verified",
        deliveryStatus: "Delivered",
        lastUpdated: "2026-12-25T11:20:00.000Z",
        email: "must-be-stripped@example.com",
        mobileNumber: "9999999999",
      },
      "SUG-20261225-TEST03"
    );
    assert.equal(case3.ok, true);
    assert.equal(case3.data.orderStatus, "Delivered");
    assert.equal(case3.data.paymentStatus, "Verified");
    assert.equal(case3.data.deliveryStatus, "Delivered");
    assert.equal("email" in case3.data, false);
    assert.equal("mobileNumber" in case3.data, false);
    const steps3 = getOrderProgressSteps(case3.data.paymentStatus, case3.data.deliveryStatus);
    assert.equal(steps3.every((s) => s.state === "completed"), true);

    // 4. Order Reference not found
    const case4 = parseLiveOrderStatusPayload(
      { found: false, orderReference: "SUG-20261225-MISSING" },
      "SUG-20261225-MISSING"
    );
    assert.equal(case4.ok, false);
    assert.equal(case4.reason, "NOT_FOUND");

    // 5. API unavailable / unconfigured endpoint
    const case5Unconfigured = await fetchLiveOrderStatus("SUG-20261225-TEST01", "");
    assert.equal(case5Unconfigured.ok, false);
    assert.equal(case5Unconfigured.reason, "NOT_CONFIGURED");

    const case5Unreachable = await fetchLiveOrderStatus(
      "SUG-20261225-TEST01",
      "https://127.0.0.1:1/nonexistent"
    );
    assert.equal(case5Unreachable.ok, false);
    assert.equal(case5Unreachable.reason, "NETWORK_ERROR");

    // Invalid ref & unrecognized status rejected safely
    const badRef = await fetchLiveOrderStatus("bad ref!", "https://script.google.com/macros/s/test/exec");
    assert.equal(badRef.ok, false);
    assert.equal(badRef.reason, "INVALID_ORDER_REFERENCE");

    const badStatus = parseLiveOrderStatusPayload(
      {
        found: true,
        orderReference: "SUG-20261225-TEST03",
        paymentStatus: "AutoPaid",
        deliveryStatus: "Delivered",
      },
      "SUG-20261225-TEST03"
    );
    assert.equal(badStatus.ok, false);
    assert.equal(badStatus.reason, "INVALID_RESPONSE");

    const mismatch = parseLiveOrderStatusPayload(
      {
        found: true,
        orderReference: "SUG-OTHER-000000",
        paymentStatus: "Verified",
        deliveryStatus: "Delivered",
      },
      "SUG-20261225-TEST03"
    );
    assert.equal(mismatch.ok, false);
    assert.equal(mismatch.reason, "INVALID_RESPONSE");
  });

  await test("Academic calendar loads Jan 2027 CSE & CSE-CS routines, keeps CSE-AI empty, and exports ICS honestly", () => {
    assert.equal(ACADEMIC_ROUTINE_META.publicationStatus, "MAKAUT Examination Routine Available");
    assert.equal(EXAM_ROUTINE_ENTRIES.length, 8);

    const cse = EXAM_ROUTINE_ENTRIES.filter((e) => e.domainId === "cse" && e.semester === 7);
    const cs = EXAM_ROUTINE_ENTRIES.filter((e) => e.domainId === "cse-cs" && e.semester === 7);
    const ai = EXAM_ROUTINE_ENTRIES.filter((e) => e.domainId === "cse-ai");

    assert.equal(cse.length, 4);
    assert.deepEqual(
      cse.map((e) => [e.examDate, e.subjectName, e.paperCode, e.ugCode, e.startTime, e.endTime]),
      [
        ["2027-01-07", "Project Management and Entrepreneurship", "HSMC701 (7559)", "001", "14:00", "17:00"],
        ["2027-01-08", "Cloud Computing", "PEC-CS701B (7553)", "001", "14:00", "17:00"],
        ["2027-01-09", "Cyber Security", "PEC-CS702E (7558)", "001", "14:00", "17:00"],
        ["2027-01-11", "Multimedia Systems", "OECCS701B (7563)", "001", "14:00", "17:00"],
      ]
    );

    assert.equal(cs.length, 4);
    assert.deepEqual(
      cs.map((e) => [e.examDate, e.subjectName, e.paperCode, e.ugCode, e.startTime, e.endTime]),
      [
        ["2027-01-07", "Project Management and Entrepreneurship", "HSMC701", "317", "14:00", "17:00"],
        ["2027-01-08", "Digital Forensics", null, "317", "14:00", "17:00"],
        ["2027-01-09", "Malware Analysis", null, "317", "14:00", "17:00"],
        ["2027-01-11", "Soft Skill and Interpersonal Communication", null, "317", "14:00", "17:00"],
      ]
    );

    // CSE-AI must stay strictly empty (no fabricated dates)
    assert.equal(ai.length, 0);

    // Separate domains on the same date/time must NOT trigger false conflicts
    assert.equal(detectRoutineConflicts(EXAM_ROUTINE_ENTRIES).length, 0);

    const refNow = new Date("2026-12-25T20:00:00+05:30");

    // Combined filter check for Regular CSE
    const cseJan = filterCalendarExams(EXAM_ROUTINE_ENTRIES, {
      domainId: "cse",
      semester: 7,
      academicSession: "2026-2027",
      monthKey: "2027-01",
      searchQuery: "PEC-CS701B",
      timing: "upcoming",
      now: refNow,
    });
    assert.equal(cseJan.length, 1);
    assert.equal(cseJan[0].paperCode, "PEC-CS701B (7553)");

    // Search safely works even when CSE-CS entries have null paperCode
    const dfSearch = filterCalendarExams(EXAM_ROUTINE_ENTRIES, {
      domainId: "cse-cs",
      semester: 7,
      academicSession: "2026-2027",
      monthKey: "2027-01",
      searchQuery: "Digital Forensics",
      timing: "upcoming",
      now: refNow,
    });
    assert.equal(dfSearch.length, 1);
    assert.equal(dfSearch[0].paperCode, null);

    // Stats & countdown check
    const stats = getCalendarDashboardStats(cse, refNow);
    assert.equal(stats.totalScheduled, 4);
    assert.equal(stats.upcomingCount, 4);
    assert.equal(stats.completedCount, 0);
    assert.equal(stats.nextExam.paperCode, "HSMC701 (7559)");

    const countdown = getCountdownBreakdown(cse[0], refNow);
    assert.equal(countdown.isPast, false);
    assert.equal(countdown.days, 12);
    assert.equal(countdown.hours, 18);

    // Month grid for January 2027 always yields full week rows of 7 cells
    const grid = buildMonthGrid(2027, 0, new Date(2027, 0, 7));
    assert.equal(grid.length % 7, 0);
    assert.equal(grid.some((c) => c.dateStr === "2027-01-07" && c.isToday), true);

    // ICS export marks verified entries CONFIRMED and never fabricates missing paper codes
    const ics = generateExamsIcs([dfSearch[0]], [7, 3, 1], refNow);
    assert.match(ics, /BEGIN:VCALENDAR/);
    assert.match(ics, /BEGIN:VEVENT/);
    assert.match(ics, /Paper Code: Not supplied/);
    assert.match(ics, /STATUS:CONFIRMED/);
    assert.match(ics, /TRIGGER:-P7D/);
    assert.match(ics, /TRIGGER:-P3D/);
    assert.match(ics, /TRIGGER:-P1D/);
    assert.match(ics, /END:VCALENDAR/);
  });

  await test("Every owner-verified Sem 7 subject (12/12) has exactly one unique, matching sample copy", () => {
    const sem7Core = INITIAL_SUBJECTS.filter((s) => s.semester === 7 && !s.excludeFromBundle);
    assert.equal(sem7Core.length, 12);
    assert.equal(SUBJECT_SAMPLES.length, sem7Core.length);

    const seenIds = new Set();
    for (const subject of sem7Core) {
      const sample = getSampleBySubjectId(subject.id);
      assert.ok(sample, `Missing sample for ${subject.id}`);
      assert.equal(seenIds.has(sample.subjectId), false, `Duplicate sample for ${sample.subjectId}`);
      seenIds.add(sample.subjectId);

      assert.equal(sample.domainId, subject.domainId);
      assert.equal(sample.department, subject.department);
      assert.equal(sample.semester, subject.semester);
      assert.equal(sample.paperCode, subject.paperCode);
      assert.equal(sample.paperName, subject.paperName);
      assert.equal(sample.paperType, subject.paperType);
      assert.equal(sample.units.length, 2);
      assert.ok(sample.quickRevision.length >= 3);

      // No Digital Forensics bleed into unrelated subjects
      const fullText = JSON.stringify(sample).toLowerCase();
      if (subject.id !== "cse-cs-sem7-pecicb701a") {
        assert.equal(fullText.includes("writeblocker"), false, `DF leak into ${subject.id}`);
        assert.equal(fullText.includes("chain of custody"), false, `DF leak into ${subject.id}`);
      } else {
        assert.equal(fullText.includes("writeblocker"), true);
        assert.equal(fullText.includes("chain of custody"), true);
      }

      // No fabricated guaranteed-exam claims
      assert.equal(fullText.includes("100% common"), false);
      assert.equal(fullText.includes("guaranteed"), false);
    }
  });

  await test("Approved student reviews parser handles empty [], strips PII, skips Pending/Rejected, and rejects invalid JSON", () => {
    assert.deepEqual(parseApprovedReviews([]), []);
    assert.equal(parseApprovedReviews({ error: "not an array" }), null);

    const parsed = parseApprovedReviews([
      {
        name: "Test Reviewer",
        department: "CSE-CS",
        semester: "7th",
        rating: 9, // clamped to 5
        review: "Very helpful notes!",
        avatarId: "avatar-03",
        email: "private@example.com",
        mobile: "9999999999",
        orderReference: "SUG-PRIVATE",
      },
      {
        name: "Pending Student",
        department: "CSE",
        semester: "7th",
        rating: 4,
        review: "Should not appear",
        status: "Pending",
      },
      {
        name: "Rejected Student",
        department: "CSE",
        semester: "7th",
        rating: 1,
        review: "Should not appear",
        status: "Rejected",
      },
    ]);

    assert.equal(parsed.length, 1);
    assert.equal(parsed[0].rating, 5);
    assert.equal(parsed[0].avatarId, "avatar-03");
    assert.equal("email" in parsed[0], false);
    assert.equal("mobile" in parsed[0], false);
    assert.equal("orderReference" in parsed[0], false);
  });

  await test("Native review submission validates fields, strips privileged fields, and rejects HTML/fake success", async () => {
    const invalid = validateReviewSubmission({
      name: "A",
      department: "ECE",
      semester: "9th",
      rating: 0,
      review: "short",
      orderReference: "bad ref!!",
      consent: false,
    });
    assert.equal(invalid.isValid, false);
    assert.equal(Object.keys(invalid.errors).length, 7);

    const validInput = {
      name: "Aarav Sen",
      department: "CSE",
      semester: "7th",
      rating: 5,
      review: "Clear, exam-oriented notes that helped me revise quickly.",
      orderReference: "sug-20261226-abc123",
      consent: true,
      submissionId: "REV-TEST-001",
    };
    assert.equal(validateReviewSubmission(validInput).isValid, true);

    // Intercept global fetch to verify CORS-safe POST, stripped privileged fields, and HTML rejection
    const realFetch = globalThis.fetch;
    let capturedBody = null;
    let capturedContentType = null;

    try {
      globalThis.fetch = async (_url, init) => {
        capturedContentType = init?.headers?.["Content-Type"];
        capturedBody = JSON.parse(String(init?.body || "{}"));
        return new Response("<!DOCTYPE html><html>Script function not found: doPost</html>", {
          status: 200,
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      };

      const htmlRes = await submitStudentReview(
        {
          ...validInput,
          approvalStatus: "Approved",
          adminNotes: "hacked",
          avatarId: "avatar-99",
        },
        "https://example.invalid/exec"
      );
      assert.equal(htmlRes.ok, false);
      assert.equal(htmlRes.reason, "INVALID_RESPONSE");
      assert.match(htmlRes.message, /doPost/i);
      assert.equal(capturedContentType, "text/plain;charset=utf-8");
      assert.equal("approvalStatus" in capturedBody, false);
      assert.equal("adminNotes" in capturedBody, false);
      assert.equal("avatarId" in capturedBody, false);
      assert.equal(capturedBody.orderReference, "SUG-20261226-ABC123");
      assert.equal(capturedBody.semester, "7th Semester");

      // Semester normalization accepts all 8 semesters (case/whitespace/short-form tolerant)
      assert.equal(normalizeSemester("1st Semester"), "1st Semester");
      assert.equal(normalizeSemester("  4TH   semester "), "4th Semester");
      assert.equal(normalizeSemester("7th"), "7th Semester");
      assert.equal(normalizeSemester("8"), "8th Semester");
      assert.equal(normalizeSemester("9th Semester"), null);
      assert.equal(normalizeSemester("INVALID"), null);

      // Same-origin /api/reviews proxy sends application/json and accepts live { success: true }
      let proxyContentType = null;
      globalThis.fetch = async (_url, init) => {
        proxyContentType = init?.headers?.["Content-Type"];
        return new Response(JSON.stringify({ success: true, status: "Pending" }), {
          status: 201,
          headers: { "content-type": "application/json" },
        });
      };
      const proxyOk = await submitStudentReview(validInput);
      assert.equal(proxyOk.ok, true);
      assert.equal(proxyContentType, "application/json");

      // Duplicate response handled explicitly
      globalThis.fetch = async () =>
        new Response(
          JSON.stringify({
            ok: false,
            error: "DUPLICATE_SUBMISSION",
            message: "Already submitted.",
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      const dupRes = await submitStudentReview(validInput, "https://example.invalid/exec");
      assert.equal(dupRes.ok, false);
      assert.equal(dupRes.reason, "DUPLICATE_SUBMISSION");

      // Accepted JSON response returns exact pending confirmation message
      globalThis.fetch = async () =>
        new Response(JSON.stringify({ ok: true, status: "pending" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      const okRes = await submitStudentReview(validInput, "https://example.invalid/exec");
      assert.equal(okRes.ok, true);
      assert.equal(
        okRes.message,
        "Your review has been submitted successfully and is awaiting verification."
      );
    } finally {
      globalThis.fetch = realFetch;
    }

    // parseApprovedReviews must deduplicate identical rows and reject non-Approved status / missing consent
    const deduped = parseApprovedReviews([
      { name: "Same", department: "CSE", semester: "7th", rating: 5, review: "Helpful review text here.", status: "Approved", consent: true },
      { name: "Same", department: "CSE", semester: "7th", rating: 5, review: "Helpful review text here.", status: "Approved", consent: true },
      { name: "NoConsent", department: "CSE", semester: "7th", rating: 5, review: "Should be hidden.", status: "Approved", consent: false },
      { name: "Wait", department: "CSE", semester: "7th", rating: 5, review: "Still pending.", approvalStatus: "Pending" },
    ]);
    assert.equal(deduped.length, 1);
    assert.equal(deduped[0].name, "Same");
  });

  await test("Automated email delivery restores 4 verified CSE-CS IDs, blocks cross-dept HSMC701, verifies Drive PDFs, and enforces all safeguards", () => {
    const helperCode = fs.readFileSync(
      path.join(rootDir, "google-apps-script/order-status-endpoint.gs"),
      "utf8"
    );
    const deliveryCode = fs.readFileSync(
      path.join(rootDir, "google-apps-script/automated-pdf-delivery.gs"),
      "utf8"
    );
    const auditCode = fs.readFileSync(
      path.join(rootDir, "google-apps-script/audit-complete-pdfs.gs"),
      "utf8"
    );

    // Ensure Micro mapping is completely removed from delivery script
    assert.equal(deliveryCode.includes("MICRO_SUGGESTION_PDF_MAP"), false);
    // Ensure referenced audit function actually exists in audit-complete-pdfs.gs
    assert.equal(auditCode.includes("function auditSuggestionHubCompletePdfs()"), true);
    // Ensure Orders script NEVER uses the separate Student Reviews Spreadsheet ID
    assert.equal(deliveryCode.includes("11SBYUFNKHSAbZJpSJFfNyJHDbGe5FxuKKAjqtbXPtXQ"), false);

    const headers = [
      "Order Reference",
      "Full Name",
      "Department",
      "Semester",
      "Email Address",
      "Product Type",
      "Paper Codes",
      "Payment Status",
      "Delivery Status",
      "Order Status",
      "Last Updated",
      "Admin Notes",
    ];

    const RESTORED_IDS = {
      "7|PECICB701A": "1l-XefYvtqjrAKdIhmGMKFr3Q0HSVsnem",
      "7|PECICB702B": "1cRUA0Wwe8-v3w0X8fmwo-ev5nRp8lJzN",
      "7|OECICB701A": "1Wtb-p_aqUbXicYqlxggNuRJuL0hStFm9",
      "7|HSMC701": "1eDQ9_gBiVSPdcNch1RVWFzbduR9zz7bh",
    };

    const createHarness = (initialRows, opts = {}) => {
      const rows = initialRows.map((r) => [...r]);
      const sentEmails = [];
      const fetchedIds = [];
      const logs = [];

      const sheet = {
        getSheetId: () => opts.sheetGid ?? 123456,
        getLastColumn: () => headers.length,
        getLastRow: () => rows.length + 1,
        getRange: (row, col, numRows = 1, numCols = 1) => ({
          getValues: () => {
            const out = [];
            for (let r = 0; r < numRows; r++) {
              const source = row + r === 1 ? headers : rows[row + r - 2];
              out.push(source.slice(col - 1, col - 1 + numCols));
            }
            return out;
          },
          setValue: (val) => {
            if (row >= 2) rows[row - 2][col - 1] = val;
          },
          getSheet: () => sheet,
          getRow: () => row,
          getNumRows: () => numRows,
          getColumn: () => col,
          getNumColumns: () => numCols,
        }),
      };

      const sandbox = {
        console,
        Logger: { log: (m) => logs.push(String(m)) },
        LockService: {
          getScriptLock: () => ({
            tryLock: () => true,
            releaseLock: () => {},
          }),
        },
        SpreadsheetApp: {
          flush: () => {},
          getActiveSpreadsheet: () =>
            opts.standalone ? null : { getName: () => "Orders", getSheets: () => [sheet] },
          openById: (id) => ({
            getName: () => `Opened:${id}`,
            getSheets: () => [sheet],
          }),
        },
        DriveApp: {
          getFileById: (id) => {
            fetchedIds.push(id);
            if (opts.driveThrow) throw new Error(opts.driveThrow);
            const override = opts.fileOverrides?.[id] || {};
            if (override.throw) throw new Error(override.throw);
            return {
              getName: () => override.name || `${id}.pdf`,
              isTrashed: () => Boolean(override.trashed),
              getMimeType: () => override.mimeType ?? opts.mimeType ?? "application/pdf",
              getSize: () => override.size ?? opts.fileSize ?? 102400,
              getBlob: () => ({ name: override.name || `${id}.pdf` }),
            };
          },
        },
        MailApp: {
          sendEmail: (payload) => {
            if (opts.mailThrow) throw new Error(opts.mailThrow);
            sentEmails.push(payload);
          },
        },
      };

      const ctx = vm.createContext(sandbox);
      vm.runInContext(helperCode, ctx);
      vm.runInContext(deliveryCode, ctx);
      return { ctx, sheet, rows, sentEmails, fetchedIds, logs };
    };

    // 1. Default repo file restores EXACT 4 verified CSE-CS Drive IDs, leaves 6 CSE/CSE-AI empty,
    //    and keeps cross-department HSMC701 sharing DISABLED by default
    const cleanCtx = createHarness([]).ctx;
    const mapKeys = Object.keys(cleanCtx.COMPLETE_SUGGESTION_PDF_MAP);
    assert.equal(mapKeys.length, 10);
    assert.equal(cleanCtx.HSMC701_EQUIVALENCE_CONFIRMED_, false);
    assert.equal(cleanCtx.COMPLETE_SUGGESTION_PDF_MAP["7|HSMC701"].sharedAcrossDepartments, false);
    assert.deepEqual(Array.from(cleanCtx.COMPLETE_SUGGESTION_PDF_MAP["7|HSMC701"].confirmedDepartments), ["CSE-CS"]);
    for (const [k, expectedId] of Object.entries(RESTORED_IDS)) {
      assert.equal(cleanCtx.COMPLETE_SUGGESTION_PDF_MAP[k].fileId, expectedId);
    }
    for (const k of mapKeys) {
      if (!(k in RESTORED_IDS)) {
        assert.equal(cleanCtx.COMPLETE_SUGGESTION_PDF_MAP[k].fileId, "", `Expected empty ID for ${k}`);
      }
    }

    // 2. CSE-CS Sem 7 complete 4-subject package (using restored IDs + comma/semicolon/newline delimiters)
    const h1 = createHarness([
      ["SUG-CS-PKG", "Student CS", "CSE-CS", "7th Semester", "cs@example.com", "Complete Semester Package", "PECICB701A, PECICB702B; HSMC701\nOECICB701A", "Verified", "Pending", "Submitted", "", ""],
    ]);
    h1.ctx.onOrderStatusVerifiedEdit({ range: h1.sheet.getRange(2, 8, 1, 1) });
    assert.equal(h1.sentEmails.length, 1);
    assert.deepEqual(h1.fetchedIds, [
      RESTORED_IDS["7|PECICB701A"],
      RESTORED_IDS["7|PECICB702B"],
      RESTORED_IDS["7|HSMC701"],
      RESTORED_IDS["7|OECICB701A"],
    ]);
    assert.equal(h1.rows[0][8], "Delivered");
    assert.equal(h1.rows[0][9], "Completed");
    // Duplicate edit on Delivered row sends 0 emails
    h1.ctx.onOrderStatusVerifiedEdit({ range: h1.sheet.getRange(2, 8, 1, 1) });
    assert.equal(h1.sentEmails.length, 1);

    // 3. Cross-department HSMC701 sharing is STRICTLY BLOCKED for CSE, CSE-AI, and unknown dept
    const hCross = createHarness([
      ["SUG-CSE-HSMC", "Student CSE", "CSE", "7", "cse@example.com", "Complete Subject Suggestion", "HSMC-701", "Verified", "Pending", "Submitted", "", ""],
      ["SUG-AI-HSMC", "Student AI", "CSE-AI", "7th", "ai@example.com", "Complete Subject Suggestion", "HSMC701", "Verified", "Pending", "Submitted", "", ""],
      ["SUG-NO-DEPT", "Student ?", "", "7", "u@example.com", "Complete Subject Suggestion", "HSMC701", "Verified", "Pending", "Submitted", "", ""],
    ]);
    hCross.ctx.onOrderStatusVerifiedEdit({ range: hCross.sheet.getRange(2, 8, 3, 1) });
    assert.equal(hCross.sentEmails.length, 0);
    assert.match(hCross.rows[0][11], /Cross-department sharing disabled/i);
    assert.match(hCross.rows[1][11], /Cross-department sharing disabled/i);
    assert.match(hCross.rows[2][11], /Missing department|Cross-department sharing disabled/i);

    // 4. Explicit opt-in ONLY enables HSMC701 for explicitly confirmed departments
    const hOptIn = createHarness([
      ["SUG-CSE-HSMC2", "Student CSE", "CSE", "7", "cse@example.com", "Complete Subject Suggestion", "HSMC701", "Verified", "Pending", "Submitted", "", ""],
      ["SUG-AI-HSMC2", "Student AI", "CSE-AI", "7", "ai@example.com", "Complete Subject Suggestion", "HSMC701", "Verified", "Pending", "Submitted", "", ""],
    ]);
    hOptIn.ctx.HSMC701_EQUIVALENCE_CONFIRMED_ = true;
    hOptIn.ctx.COMPLETE_SUGGESTION_PDF_MAP["7|HSMC701"].sharedAcrossDepartments = true;
    hOptIn.ctx.COMPLETE_SUGGESTION_PDF_MAP["7|HSMC701"].confirmedDepartments = ["CSE-CS", "CSE"];
    hOptIn.ctx.onOrderStatusVerifiedEdit({ range: hOptIn.sheet.getRange(2, 8, 2, 1) });
    assert.equal(hOptIn.sentEmails.length, 1);
    assert.equal(hOptIn.sentEmails[0].to, "cse@example.com");
    assert.match(hOptIn.rows[1][11], /Cross-department sharing disabled/i);

    // 5. Partial package missing ONE Complete PDF sends ZERO partial emails & flags MANUAL REVIEW
    const hPartial = createHarness([
      ["SUG-CSE-PKG", "Student CSE", "CSE", "7", "cse@example.com", "Complete Semester Package", "PECCS701B, HSMC701", "Verified", "Pending", "Submitted", "", ""],
    ]);
    hPartial.ctx.onOrderStatusVerifiedEdit({ range: hPartial.sheet.getRange(2, 8, 1, 1) });
    assert.equal(hPartial.sentEmails.length, 0);
    assert.equal(hPartial.rows[0][8], "Pending");
    assert.match(hPartial.rows[0][11], /MANUAL REVIEW REQUIRED/);
    assert.match(hPartial.rows[0][11], /PEC-CS701B/); // formatting alias resolved!

    // 6. Unaliased different paper code NEVER auto-maps to HSMC701
    const hAlias = createHarness([
      ["SUG-BAD-CODE", "Student X", "CSE-CS", "7", "x@example.com", "Complete Subject Suggestion", "PROJICB781", "Verified", "Pending", "Submitted", "", ""],
    ]);
    hAlias.ctx.onOrderStatusVerifiedEdit({ range: hAlias.sheet.getRange(2, 8, 1, 1) });
    assert.equal(hAlias.sentEmails.length, 0);
    assert.match(hAlias.rows[0][11], /No verified Complete PDF entry or alias/);

    // 7. Pre-send Drive error rolls Processing back to Pending safely
    const hPre = createHarness(
      [["SUG-PRE-ERR", "Student P", "CSE-CS", "7", "p@example.com", "Complete Subject Suggestion", "PECICB701A", "Verified", "Pending", "Submitted", "", ""]],
      { driveThrow: "Access denied: DriveApp" }
    );
    hPre.ctx.onOrderStatusVerifiedEdit({ range: hPre.sheet.getRange(2, 8, 1, 1) });
    assert.equal(hPre.sentEmails.length, 0);
    assert.equal(hPre.rows[0][8], "Pending");
    assert.match(hPre.rows[0][11], /Pre-send error/);

    // 8. Ambiguous MailApp error DURING send keeps Processing lock (never auto-retries!)
    const hAmbig = createHarness(
      [["SUG-AMBIG", "Student A", "CSE-CS", "7", "a@example.com", "Complete Subject Suggestion", "PECICB701A", "Verified", "Pending", "Submitted", "", ""]],
      { mailThrow: "Connection reset during send" }
    );
    hAmbig.ctx.onOrderStatusVerifiedEdit({ range: hAmbig.sheet.getRange(2, 8, 1, 1) });
    assert.equal(hAmbig.sentEmails.length, 0);
    assert.equal(hAmbig.rows[0][8], "Processing");
    assert.match(hAmbig.rows[0][11], /AMBIGUOUS SEND/);

    // 9. Already Processing row skipped (duplicate guard)
    const hProc = createHarness([
      ["SUG-PROC", "Student R", "CSE-CS", "7", "r@example.com", "Complete Subject Suggestion", "HSMC701", "Verified", "Processing", "Under Verification", "", ""],
    ]);
    hProc.ctx.onOrderStatusVerifiedEdit({ range: hProc.sheet.getRange(2, 8, 1, 1) });
    assert.equal(hProc.sentEmails.length, 0);

    // 10. Standalone guard fails loudly when no Spreadsheet ID and no active sheet
    const hStandalone = createHarness([], { standalone: true });
    assert.throws(() => hStandalone.ctx.previewOrderDeliveryMatches(), /ORDER_SPREADSHEET_ID_/);

    // 11. Read-only verifyConfiguredDrivePdfIds() checks real, non-trashed, application/pdf files
    const hVerifyOk = createHarness([
      ["SUG-PREV", "Student V", "CSE-CS", "7", "v@example.com", "Complete Subject Suggestion", "PECICB701A", "Verified", "Pending", "Submitted", "", ""],
    ]);
    const okSummary = hVerifyOk.ctx.verifyConfiguredDrivePdfIds();
    assert.equal(okSummary.total, 10);
    assert.equal(okSummary.configured, 4);
    assert.equal(okSummary.passed, 4);
    assert.equal(okSummary.failed, 0);
    assert.equal(okSummary.missing, 6);
    assert.equal(hVerifyOk.sentEmails.length, 0);

    const hVerifyBad = createHarness([], {
      fileOverrides: {
        [RESTORED_IDS["7|PECICB701A"]]: { trashed: true },
        [RESTORED_IDS["7|PECICB702B"]]: { mimeType: "text/plain" },
      },
    });
    const badSummary = hVerifyBad.ctx.verifyConfiguredDrivePdfIds();
    assert.equal(badSummary.passed, 2);
    assert.equal(badSummary.failed, 2);
    assert.equal(hVerifyBad.sentEmails.length, 0);

    // 12. Read-only preview & readiness audit report exact CSE-CS FULL / CSE & CSE-AI NOT READY
    hVerifyOk.ctx.previewOrderDeliveryMatches();
    hVerifyOk.ctx.auditCompletePdfReadiness();
    assert.equal(hVerifyOk.sentEmails.length, 0);
    assert.equal(hVerifyOk.logs.some((l) => l.includes("CSE-CS Semester 7 -> FULL SUPPORT")), true);
    assert.equal(hVerifyOk.logs.some((l) => l.includes("CSE Semester 7 -> NOT READY")), true);
    assert.equal(hVerifyOk.logs.some((l) => l.includes("CSE-AI Semester 7 -> NOT READY")), true);
    assert.equal(hVerifyOk.logs.some((l) => l.includes("PECICB701A -> Digital Forensics")), true);
  });

  await test("Regular CSE Sem 7 end-to-end mapping, scope lock, Micro exclusion, and safe-block in unmodified delivery script", () => {
    const completeProducts = buildIndividualProducts(INITIAL_SUBJECTS);
    const packages = buildSemesterPackages(INITIAL_SUBJECTS);
    const catalog = [...completeProducts, ...packages];

    // Authoritative non-production fixture for Regular CSE Sem 7 (does NOT alter production .gs files)
    const CSE_SEM7_EXPECTED = [
      {
        productId: "ind-cse-sem7-pec-cs701b",
        paperCode: "PEC-CS701B",
        subjectName: "Cloud Computing",
        filename: "Cloud-Computing-PEC-CS701B.pdf",
        fileId: "10_wl8eQLCTpx7V8c1YytWSRdsDp9FNio",
      },
      {
        productId: "ind-cse-sem7-pec-cs702e",
        paperCode: "PEC-CS702E",
        subjectName: "Cyber Security",
        filename: "Cyber-Security-PEC-CS702E.pdf",
        fileId: "1ZnbpmyetM861_kGrc_Fv0SFXKi_zUVmD",
      },
      {
        productId: "ind-cse-sem7-oeccs701b",
        paperCode: "OECCS701B",
        subjectName: "Multimedia Systems",
        filename: "Multimedia-Systems-OECCS701B.pdf",
        fileId: "1VdevlDyH5fJ_wlBQvNrpWTB5bH08wkC4",
      },
      {
        productId: "ind-cse-sem7-hsmc701",
        paperCode: "HSMC701",
        subjectName: "Project Management and Entrepreneurship",
        filename: "Project-Management-and-Entrepreneurship-HSMC701.pdf",
        fileId: "1TVflrzjPOgx9zy6VKtYNESAgjlMVpupW",
      },
    ];

    const deptScopedFixture = new Map(
      CSE_SEM7_EXPECTED.map((e) => [`CSE|7|${e.paperCode}`, e])
    );
    const resolveFixture = (dept, sem, code) =>
      deptScopedFixture.get(`${dept}|${sem}|${code}`) ?? null;

    // 1. Every individual Regular CSE Sem 7 subject maps cleanly end-to-end
    for (const spec of CSE_SEM7_EXPECTED) {
      const added = addProductToCartState([], spec.productId, catalog);
      assert.equal(added.added, true);
      const cart = reconcileCart(added.nextItems, catalog);
      assert.equal(cart.itemCount, 1);
      assert.equal(cart.total, 29);

      const scope = getCartScope(cart.items);
      assert.equal(scope.isMixed, false);
      assert.equal(scope.singleDepartment, "CSE");
      assert.equal(scope.singleSemester, 7);

      const okScope = validateOrderScopeMatch(cart.items, "CSE", 7);
      assert.equal(okScope.ok, true);

      // Mismatched department or semester MUST be rejected safely
      assert.equal(validateOrderScopeMatch(cart.items, "CSE-CS", 7).ok, false);
      assert.equal(validateOrderScopeMatch(cart.items, "CSE-AI", 7).ok, false);
      assert.equal(validateOrderScopeMatch(cart.items, "CSE", 6).ok, false);

      const summary = summarizeCartForOrder(cart.items);
      assert.equal(summary.paperCodesSummary, spec.paperCode);

      const formParams = buildGoogleFormsBody({
        orderReference: "SUG-20261230-TEST01",
        fullName: "Test Student",
        department: okScope.department,
        semester: String(okScope.semester),
        academicYear: "2026-2027",
        mobileNumber: "9876543210",
        email: "student@example.com",
        productType: summary.productTypeSummary,
        selectedSubjects: summary.selectedSubjectsSummary,
        paperCodes: summary.paperCodesSummary,
        totalAmount: cart.total,
        paymentMethod: "Personal UPI",
        utr: "TESTUTR12345",
        paymentStatus: "Pending Verification",
        deliveryStatus: "Pending",
        submittedAt: "2026-12-30T06:55:00.000Z",
      });

      assert.equal(formParams.get(GOOGLE_FORMS_CONFIG.entries.department), "CSE");
      assert.equal(formParams.get(GOOGLE_FORMS_CONFIG.entries.semester), "7");
      assert.equal(formParams.get(GOOGLE_FORMS_CONFIG.entries.paperCodes), spec.paperCode);
      assert.equal(formParams.get(GOOGLE_FORMS_CONFIG.entries.totalAmount), "29");
      assert.equal(formParams.get(GOOGLE_FORMS_CONFIG.entries.paymentStatus), "Pending Verification");
      assert.equal(formParams.get(GOOGLE_FORMS_CONFIG.entries.deliveryStatus), "Pending");

      const resolved = resolveFixture(
        formParams.get(GOOGLE_FORMS_CONFIG.entries.department),
        formParams.get(GOOGLE_FORMS_CONFIG.entries.semester),
        formParams.get(GOOGLE_FORMS_CONFIG.entries.paperCodes)
      );
      assert.ok(resolved);
      assert.equal(resolved.filename, spec.filename);
      assert.equal(resolved.fileId, spec.fileId);
    }

    // 2. Complete Regular CSE Sem 7 package (₹149) includes all 4 exact codes in order
    const pkgAdded = addProductToCartState([], "pkg-cse-sem7", catalog);
    const pkgCart = reconcileCart(pkgAdded.nextItems, catalog);
    assert.equal(pkgCart.total, 149);
    const pkgSummary = summarizeCartForOrder(pkgCart.items);
    assert.equal(pkgSummary.paperCodesSummary, "PEC-CS701B, PEC-CS702E, OECCS701B, HSMC701");
    assert.equal(validateOrderScopeMatch(pkgCart.items, "CSE", 7).ok, true);
    assert.equal(validateOrderScopeMatch(pkgCart.items, "CSE-CS", 7).ok, false);

    // 3. Mixed-branch cart (CSE HSMC701 + CSE-CS HSMC701) is blocked before checkout submission
    const mixedAdd1 = addProductToCartState([], "ind-cse-sem7-hsmc701", catalog);
    const mixedAdd2 = addProductToCartState(mixedAdd1.nextItems, "ind-cse-cs-sem7-hsmc701", catalog);
    const mixedCart = reconcileCart(mixedAdd2.nextItems, catalog);
    assert.equal(getCartScope(mixedCart.items).isMixed, true);
    const mixedCheck = validateOrderScopeMatch(mixedCart.items, "CSE", 7);
    assert.equal(mixedCheck.ok, false);
    assert.match(mixedCheck.message, /multiple departments/i);

    // 4. Unknown codes, other branches, other semesters, and Micro IDs never resolve to Regular CSE PDFs
    assert.equal(resolveFixture("CSE", "7", "UNKNOWN999"), null);
    assert.equal(resolveFixture("CSE", "6", "PEC-CS701B"), null);
    assert.equal(resolveFixture("CSE-CS", "7", "HSMC701"), null);
    assert.equal(resolveFixture("CSE-AI", "7", "HSMC701"), null);
    assert.equal(resolveFixture("CSE-CS", "7", "PEC-CS701B"), null);
    assert.equal(resolveFixture("CSE-AI", "7", "PEC-CS701B"), null);
    assert.notEqual(
      resolveFixture("CSE", "7", "HSMC701").fileId,
      "1eDQ9_gBiVSPdcNch1RVWFzbduR9zz7bh" // CSE-CS HSMC701 ID must NEVER match Regular CSE
    );

    const microAdd = addProductToCartState([], "micro-cse-sem7-pec-cs701b", catalog);
    assert.equal(microAdd.added, false);
    assert.equal(reconcileCart([{ productId: "micro-cse-sem7-hsmc701", addedAt: "2026-12-30T00:00:00.000Z" }], catalog).itemCount, 0);

    // 5. Verify unmodified production automated-pdf-delivery.gs fails safely for all 4 Regular CSE subjects
    const helperCode = fs.readFileSync(
      path.join(rootDir, "google-apps-script/order-status-endpoint.gs"),
      "utf8"
    );
    const deliveryCode = fs.readFileSync(
      path.join(rootDir, "google-apps-script/automated-pdf-delivery.gs"),
      "utf8"
    );
    const ctx = vm.createContext({ console, Logger: { log: () => {} } });
    vm.runInContext(helperCode, ctx);
    vm.runInContext(deliveryCode, ctx);
    for (const spec of CSE_SEM7_EXPECTED) {
      const res = ctx.resolveOrderPdfMappings_("CSE", "7", spec.paperCode);
      assert.equal(res.ok, false, `Unmodified delivery script must not silently misroute ${spec.paperCode}`);
      assert.equal(res.items.length, 0);
    }
  });

  await test("All 16 CSE & CSE-CS branch-semester routes clone the exact Sem 7 Buy Now -> Checkout -> Google Forms flow", () => {
    const allProducts = [...buildIndividualProducts(INITIAL_SUBJECTS), ...buildSemesterPackages(INITIAL_SUBJECTS)];
    const cseBySem = (sem) => INITIAL_SUBJECTS.filter((s) => s.domainId === "cse" && s.semester === sem);
    const csBySem = (sem) => INITIAL_SUBJECTS.filter((s) => s.domainId === "cse-cs" && s.semester === sem);

    // Exact counts verified from official MAKAUT AllSem23.pdf, CSE-CS 317 (Sem 1-4), and sem567822.pdf
    assert.deepEqual(
      [1, 2, 3, 4, 5, 6, 7, 8].map((s) => cseBySem(s).length),
      [3, 4, 5, 6, 7, 7, 9, 5] // Total = 46 Regular CSE theory subjects
    );
    assert.deepEqual(
      [1, 2, 3, 4, 5, 6, 7, 8].map((s) => csBySem(s).length),
      [3, 4, 5, 6, 10, 11, 10, 8] // Total = 57 CSE-CS theory subjects
    );
    assert.equal(INITIAL_SUBJECTS.length, 46 + 57 + 4); // 107 total (incl. 4 CSE-AI Sem 7)

    // No duplicate (domainId, semester, paperCode) combinations
    const keys = INITIAL_SUBJECTS.map((s) => `${s.domainId}|${s.semester}|${s.paperCode}`);
    assert.equal(new Set(keys).size, keys.length);

    // CSE-CS Sem 6 typo fix: Organizational Behaviour is OECICB601B, Economic Policies is OECICB601D
    assert.equal(csBySem(6).find((s) => s.paperName === "Organizational Behaviour").paperCode, "OECICB601B");
    assert.equal(csBySem(6).find((s) => s.paperName === "Economic Policies of India").paperCode, "OECICB601D");

    // Buy Now -> Cart -> Scope Lock -> Google Forms payload for EVERY ONE of the 16 branch-semester combos
    const samplePicks = [
      ["CSE", 1, "ind-cse-sem1-bs-m101", "BS-M101"],
      ["CSE", 2, "ind-cse-sem2-es-cs201", "ES-CS201"],
      ["CSE", 3, "ind-cse-sem3-pcc-cs301", "PCC-CS301"],
      ["CSE", 4, "ind-cse-sem4-pcc-cs404", "PCC-CS404"],
      ["CSE", 5, "ind-cse-sem5-pcc-cs502", "PCC-CS502"],
      ["CSE", 6, "ind-cse-sem6-pcc-cs601", "PCC-CS601"],
      ["CSE", 7, "ind-cse-sem7-pec-cs701b", "PEC-CS701B"],
      ["CSE", 8, "ind-cse-sem8-pec-cs801b", "PEC-CS801B"],
      ["CSE-CS", 1, "ind-cse-cs-sem1-bs-m101", "BS-M101"],
      ["CSE-CS", 2, "ind-cse-cs-sem2-es-cs201", "ES-CS201"],
      ["CSE-CS", 3, "ind-cse-cs-sem3-pcc-cs301", "PCC-CS301"],
      ["CSE-CS", 4, "ind-cse-cs-sem4-pcc-icb401", "PCC-ICB401"],
      ["CSE-CS", 5, "ind-cse-cs-sem5-pccccs501", "PCCCCS501"],
      ["CSE-CS", 6, "ind-cse-cs-sem6-pcccs601", "PCCCS601"],
      ["CSE-CS", 7, "ind-cse-cs-sem7-pecicb701a", "PECICB701A"],
      ["CSE-CS", 8, "ind-cse-cs-sem8-pecicb801a", "PECICB801A"],
    ];

    assert.equal(samplePicks.length, 16);
    for (const [dept, sem, productId, paperCode] of samplePicks) {
      const added = addProductToCartState([], productId, allProducts);
      assert.equal(added.added, true, `Buy Now failed for ${productId}`);
      const cart = reconcileCart(added.nextItems, allProducts);
      assert.equal(cart.total, 29);

      const scope = validateOrderScopeMatch(cart.items, dept, sem);
      assert.equal(scope.ok, true);
      const summary = summarizeCartForOrder(cart.items);
      assert.equal(summary.paperCodesSummary, paperCode);

      const params = buildGoogleFormsBody({
        orderReference: "SUG-20261230-CLONE1",
        fullName: "Test Student",
        department: scope.department,
        semester: String(scope.semester),
        academicYear: "2026-2027",
        mobileNumber: "9876543210",
        email: "student@example.com",
        productType: summary.productTypeSummary,
        selectedSubjects: summary.selectedSubjectsSummary,
        paperCodes: summary.paperCodesSummary,
        totalAmount: cart.total,
        paymentMethod: "Personal UPI",
        utr: "TESTUTR12345",
        paymentStatus: "Pending Verification",
        deliveryStatus: "Pending",
        submittedAt: "2026-12-30T16:15:00.000Z",
      });
      assert.equal(params.get(GOOGLE_FORMS_CONFIG.entries.department), dept);
      assert.equal(params.get(GOOGLE_FORMS_CONFIG.entries.semester), String(sem));
      assert.equal(params.get(GOOGLE_FORMS_CONFIG.entries.paperCodes), paperCode);
      assert.equal(params.get(GOOGLE_FORMS_CONFIG.entries.totalAmount), "29");
      assert.equal(params.get(GOOGLE_FORMS_CONFIG.entries.paymentStatus), "Pending Verification");
      assert.equal(params.get(GOOGLE_FORMS_CONFIG.entries.deliveryStatus), "Pending");
    }

    // Also verify Disabled status blocks cart insertion completely
    const disabledCatalog = buildIndividualProducts([
      { ...INITIAL_SUBJECTS[0], pdfStatus: "DISABLED" },
    ]);
    assert.equal(addProductToCartState([], disabledCatalog[0].id, disabledCatalog).added, false);
  });

  await test("Every CSE & CSE-CS subject (103/103) has a unique verified PDF preview file on disk", () => {
    const cseAndCsProducts = buildIndividualProducts(INITIAL_SUBJECTS).filter(
      (p) => p.domainId === "cse" || p.domainId === "cse-cs"
    );
    assert.equal(cseAndCsProducts.length, 103);
    assert.equal(Object.keys(GENERATED_SUBJECT_PREVIEWS).length, 95);

    const seenUrls = new Set();
    for (const p of cseAndCsProducts) {
      const sample = getSampleBySubjectId(p.subjectId);
      const url = sample ? `/samples/${p.slug}.pdf` : getGeneratedSubjectPreviewUrl(p.slug);
      assert.ok(url, `Missing preview PDF for ${p.slug}`);
      assert.equal(seenUrls.has(url), false, `Duplicate preview URL ${url}`);
      seenUrls.add(url);

      const diskPath = path.join(rootDir, "public", url.replace(/^\//, ""));
      assert.equal(fs.existsSync(diskPath), true, `Missing PDF file on disk: ${diskPath}`);
      assert.ok(fs.statSync(diskPath).size > 5000, `PDF file unexpectedly tiny: ${diskPath}`);
    }
  });

  console.log(`\nALL ${passed} CORE TESTS PASSED.`);
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}
