/**
 * SUGGESTIONHUB (Powered by SN Security)
 * Automated Private Complete-PDF Email Delivery — Google Apps Script Module
 * ---------------------------------------------------------------------------
 * ARCHITECTURE:
 * - Department-independent Complete PDF resolution using:
 *     "<SEMESTER>|<CANONICAL_PAPER_CODE>"
 *   plus explicit verified formatting aliases (`VERIFIED_PAPER_CODE_ALIASES_`).
 * - Restores the four verified CSE-CS Semester 7 Google Drive File IDs exactly:
 *     PECICB701A -> 1l-XefYvtqjrAKdIhmGMKFr3Q0HSVsnem (Digital Forensics)
 *     PECICB702B -> 1cRUA0Wwe8-v3w0X8fmwo-ev5nRp8lJzN (Malware Analysis)
 *     OECICB701A -> 1Wtb-p_aqUbXicYqlxggNuRJuL0hStFm9 (Soft Skill & Interpersonal Comm.)
 *     HSMC701    -> 1eDQ9_gBiVSPdcNch1RVWFzbduR9zz7bh (PM&E — verified for CSE-CS ONLY)
 * - Cross-department sharing for `7|HSMC701` is DISABLED by default
 *   (`HSMC701_EQUIVALENCE_CONFIRMED_ = false`, `sharedAcrossDepartments: false`,
 *   `confirmedDepartments: ["CSE-CS"]`) until syllabus equivalence is explicitly verified.
 * - Supports BOTH individual subject orders AND complete-semester package orders.
 *   If ANY Complete PDF in an order is missing or unverified for that department,
 *   NO partial email is sent — the row is flagged for manual review in `Admin Notes`.
 * - Micro Suggestion PDFs are intentionally excluded from automated email delivery.
 *   Website display of FREE Micro Suggestions remains completely unchanged.
 *
 * SPREADSHEET BINDING NOTE (IMPORTANT — DO NOT BLANK OUT LIVE VALUES):
 * - No Orders Spreadsheet ID or Sheet GID is stored in this Git repository
 *   (the spreadsheet ID inside `student-reviews-endpoint.gs` belongs to the
 *   separate Student Reviews sheet, NOT Orders).
 * - Before replacing a standalone live Apps Script deployment, copy the REAL
 *   Orders Spreadsheet ID and Sheet GID from your existing live script into
 *   `ORDER_SPREADSHEET_ID_` and `ORDER_SHEET_GID_` below.
 * - If this project IS container-bound to the Orders Sheet, `getActiveSpreadsheet()`
 *   and `findOrderSheet_(ss)` locate the tab dynamically by `"Order Reference"` header.
 * - This script fails loudly if neither a configured ID nor an active Orders Sheet
 *   is found (it never silently falls back to `sheets[0]`).
 *
 * COMPATIBILITY & SAFETY GUARANTEES:
 * 1. Must be pasted as `PdfDelivery.gs` inside the SAME Apps Script project as
 *    `order-status-endpoint.gs` (reuses `normalizeHeader_`, `normalizeText_`,
 *    `findOrderSheet_`, `findColumnIndex_` — do NOT redefine them here).
 * 2. Keep `order-status-endpoint.gs`'s simple `onEdit(e)` as-is (it only updates
 *    `Last Updated`). Attach `onOrderStatusVerifiedEdit` ONLY as a single
 *    installable `On edit` trigger (delete any old `handleSuggestionHubEdit`
 *    trigger first so duplicate triggers never race).
 * 3. NEVER invents Drive File IDs; run `auditSuggestionHubCompletePdfs()` from
 *    `audit-complete-pdfs.gs` to obtain missing CSE / CSE-AI File IDs.
 * 4. Run `verifyConfiguredDrivePdfIds()` (read-only) to confirm all four restored
 *    File IDs resolve to real, non-trashed `application/pdf` Drive files.
 * 5. Preserves LockService duplicate protection, `Processing` claim/flush before
 *    send, email/MIME/size/trash checks, and ambiguous-send safeguard:
 *      - Error BEFORE `MailApp.sendEmail` -> rolls `Delivery Status` back to `Pending`.
 *      - Error DURING `MailApp.sendEmail` -> keeps `Processing` and logs `AMBIGUOUS SEND`.
 */

// Copy your EXISTING live Orders Spreadsheet ID and Sheet GID here if standalone.
// Leave as "" / null ONLY after verifying this Apps Script project is container-bound
// to the Orders Google Sheet. NEVER paste the Student Reviews Sheet ID here.
var ORDER_SPREADSHEET_ID_ = "";
var ORDER_SHEET_GID_ = null;

// Cross-department sharing switch for `7|HSMC701`.
// Keep `false` until syllabus equivalence across CSE / CSE-AI / CSE-CS is verified.
var HSMC701_EQUIVALENCE_CONFIRMED_ = false;

var EMAIL_REGEX_ = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var MAX_TOTAL_ATTACHMENT_BYTES_ = 24 * 1024 * 1024; // Safety margin under Gmail 25 MB limit
var PAPER_CODE_SPLIT_REGEX_ = /[,;\r\n|]+/; // Matches Form ", " plus manual ; / newline / | delimiters

/**
 * Department-independent Complete Subject Suggestion PDF registry.
 * Key format: "<SEMESTER_NUMBER>|<CANONICAL_PAPER_CODE>"
 *
 * The 4 CSE-CS Semester 7 IDs below are the previously verified Drive File IDs.
 * Obtain missing CSE / CSE-AI IDs by running `auditSuggestionHubCompletePdfs()`
 * from `google-apps-script/audit-complete-pdfs.gs`. NEVER invent File IDs.
 */
var COMPLETE_SUGGESTION_PDF_MAP = {
  // CSE-CS Semester 7 — four restored verified Google Drive File IDs
  "7|PECICB701A": {
    subjectName: "Digital Forensics",
    fileId: "1l-XefYvtqjrAKdIhmGMKFr3Q0HSVsnem",
    primaryDepartment: "CSE-CS",
    sharedAcrossDepartments: false,
    confirmedDepartments: ["CSE-CS"],
  },
  "7|PECICB702B": {
    subjectName: "Malware Analysis",
    fileId: "1cRUA0Wwe8-v3w0X8fmwo-ev5nRp8lJzN",
    primaryDepartment: "CSE-CS",
    sharedAcrossDepartments: false,
    confirmedDepartments: ["CSE-CS"],
  },
  "7|OECICB701A": {
    subjectName: "Soft Skill and Interpersonal Communication",
    fileId: "1Wtb-p_aqUbXicYqlxggNuRJuL0hStFm9",
    primaryDepartment: "CSE-CS",
    sharedAcrossDepartments: false,
    confirmedDepartments: ["CSE-CS"],
  },
  "7|HSMC701": {
    subjectName: "Project Management and Entrepreneurship",
    fileId: "1eDQ9_gBiVSPdcNch1RVWFzbduR9zz7bh",
    primaryDepartment: "CSE-CS",
    sharedAcrossDepartments: false, // Keep false until syllabus equivalence is verified
    confirmedDepartments: ["CSE-CS"],
  },

  // Regular CSE Semester 7 — pending verified Drive File IDs
  "7|PEC-CS701B": {
    subjectName: "Cloud Computing",
    fileId: "",
    primaryDepartment: "CSE",
    sharedAcrossDepartments: false,
    confirmedDepartments: ["CSE"],
  },
  "7|PEC-CS702E": {
    subjectName: "Cyber Security",
    fileId: "",
    primaryDepartment: "CSE",
    sharedAcrossDepartments: false,
    confirmedDepartments: ["CSE"],
  },
  "7|OECCS701B": {
    subjectName: "Multimedia Systems",
    fileId: "",
    primaryDepartment: "CSE",
    sharedAcrossDepartments: false,
    confirmedDepartments: ["CSE"],
  },

  // CSE-AI Semester 7 — pending verified Drive File IDs
  "7|PEC-AI701B": {
    subjectName: "Computer Vision",
    fileId: "",
    primaryDepartment: "CSE-AI",
    sharedAcrossDepartments: false,
    confirmedDepartments: ["CSE-AI"],
  },
  "7|PEC-AI702A": {
    subjectName: "Robotics",
    fileId: "",
    primaryDepartment: "CSE-AI",
    sharedAcrossDepartments: false,
    confirmedDepartments: ["CSE-AI"],
  },
  "7|OEC-AI701C": {
    subjectName: "E-commerce and ERP",
    fileId: "",
    primaryDepartment: "CSE-AI",
    sharedAcrossDepartments: false,
    confirmedDepartments: ["CSE-AI"],
  },
};

/**
 * Explicit verified paper-code aliases ONLY (formatting variants of the exact same code).
 * NEVER map two genuinely different paper codes here unless syllabus equivalence is verified.
 */
var VERIFIED_PAPER_CODE_ALIASES_ = {
  "PECICB701A": "PECICB701A",
  "PEC-ICB701A": "PECICB701A",
  "PECICB702B": "PECICB702B",
  "PEC-ICB702B": "PECICB702B",
  "OECICB701A": "OECICB701A",
  "OEC-ICB701A": "OECICB701A",
  "HSMC701": "HSMC701",
  "HSMC-701": "HSMC701",
  "PEC-CS701B": "PEC-CS701B",
  "PECCS701B": "PEC-CS701B",
  "PEC-CS702E": "PEC-CS702E",
  "PECCS702E": "PEC-CS702E",
  "OECCS701B": "OECCS701B",
  "OEC-CS701B": "OECCS701B",
  "PEC-AI701B": "PEC-AI701B",
  "PECAI701B": "PEC-AI701B",
  "PEC-AI702A": "PEC-AI702A",
  "PECAI702A": "PEC-AI702A",
  "OEC-AI701C": "OEC-AI701C",
  "OECAI701C": "OEC-AI701C",
};

/**
 * Known Semester 7 catalogs strictly for honest readiness auditing.
 */
var DEPARTMENT_CATALOG_AUDIT_ = {
  "CSE|7": ["PEC-CS701B", "PEC-CS702E", "OECCS701B", "HSMC701"],
  "CSE-AI|7": ["PEC-AI701B", "PEC-AI702A", "OEC-AI701C", "HSMC701"],
  "CSE-CS|7": ["PECICB701A", "PECICB702B", "HSMC701", "OECICB701A"],
};

function getOrderSpreadsheet_() {
  var configuredId = ORDER_SPREADSHEET_ID_ ? normalizeText_(ORDER_SPREADSHEET_ID_) : "";
  if (configuredId !== "") {
    return SpreadsheetApp.openById(configuredId);
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) {
    throw new Error(
      "No active Spreadsheet found. If this Apps Script project is standalone, " +
      "restore your existing Orders Spreadsheet ID into ORDER_SPREADSHEET_ID_."
    );
  }
  return active;
}

function getOrderSheet_(ss) {
  var sheets = ss.getSheets();
  if (ORDER_SHEET_GID_ !== null && ORDER_SHEET_GID_ !== undefined && ORDER_SHEET_GID_ !== "") {
    var targetGid = Number(ORDER_SHEET_GID_);
    for (var g = 0; g < sheets.length; g++) {
      if (sheets[g].getSheetId && sheets[g].getSheetId() === targetGid) {
        return sheets[g];
      }
    }
    throw new Error(
      "Configured ORDER_SHEET_GID_ (" + targetGid + ") was not found in spreadsheet '" +
      (ss.getName ? ss.getName() : "Orders") + "'."
    );
  }

  // Reuse dynamic order-sheet detection from `order-status-endpoint.gs`
  if (typeof findOrderSheet_ === "function") {
    var found = findOrderSheet_(ss);
    if (found && found.sheet) return found.sheet;
  }

  throw new Error(
    "Could not locate an Orders sheet containing the 'Order Reference' header. " +
    "Restore your existing Orders Sheet GID into ORDER_SHEET_GID_."
  );
}

function normalizeSemesterKey_(raw) {
  var text = normalizeText_(raw);
  var match = text.match(/(\d+)/);
  return match ? match[1] : text;
}

function normalizeDepartmentKey_(raw) {
  var upper = normalizeText_(raw).toUpperCase().replace(/\s+/g, " ");
  if (upper === "CSE-CS" || upper === "CSE - CS" || upper === "CSE (CYBER SECURITY)") return "CSE-CS";
  if (upper === "CSE-AI" || upper === "CSE - AI" || upper === "CSE (AI)") return "CSE-AI";
  if (upper === "CSE" || upper === "REGULAR CSE" || upper === "CSE (REGULAR)") return "CSE";
  return upper;
}

function resolveCanonicalPaperCode_(rawCode) {
  var cleaned = normalizeText_(rawCode).toUpperCase().replace(/\s+/g, "");
  // Strip trailing routine sub-codes like "(7553)" if pasted from exam routines
  cleaned = cleaned.replace(/\(\d+\)$/, "");
  if (Object.prototype.hasOwnProperty.call(VERIFIED_PAPER_CODE_ALIASES_, cleaned)) {
    return VERIFIED_PAPER_CODE_ALIASES_[cleaned];
  }
  var compact = cleaned.replace(/[-_]/g, "");
  if (Object.prototype.hasOwnProperty.call(VERIFIED_PAPER_CODE_ALIASES_, compact)) {
    return VERIFIED_PAPER_CODE_ALIASES_[compact];
  }
  return cleaned;
}

function splitPaperCodes_(paperCodesRaw) {
  var rawCodes = String(paperCodesRaw || "")
    .split(PAPER_CODE_SPLIT_REGEX_)
    .map(function (c) { return normalizeText_(c).toUpperCase(); })
    .filter(Boolean);

  var uniqueCodes = [];
  for (var u = 0; u < rawCodes.length; u++) {
    var canonical = resolveCanonicalPaperCode_(rawCodes[u]);
    if (canonical && uniqueCodes.indexOf(canonical) === -1) {
      uniqueCodes.push(canonical);
    }
  }
  return uniqueCodes;
}

function writeAdminNote_(sheet, row, colNotes, message) {
  if (colNotes !== -1) {
    sheet.getRange(row, colNotes + 1).setValue(message);
  }
}

function formatBytesReadable_(bytes) {
  var num = Number(bytes) || 0;
  if (num < 1024) return num + " B";
  if (num < 1024 * 1024) return (num / 1024).toFixed(1) + " KB";
  return (num / (1024 * 1024)).toFixed(2) + " MB";
}

/**
 * Read-only check verifying a Drive File ID resolves to a real, non-trashed
 * `application/pdf` file within the Gmail 24 MB safety limit.
 */
function inspectDriveFileReadOnly_(fileId) {
  var trimmed = fileId ? normalizeText_(fileId) : "";
  if (!trimmed) {
    return { ok: false, fileId: "", reason: "Empty Drive File ID" };
  }
  try {
    var file = DriveApp.getFileById(trimmed);
    var name = file.getName ? String(file.getName() || "") : "(unnamed)";
    var trashed = Boolean(file.isTrashed && file.isTrashed());
    var mimeType = file.getMimeType ? String(file.getMimeType() || "") : "";
    var sizeBytes = file.getSize ? Number(file.getSize()) : 0;

    if (trashed) {
      return { ok: false, fileId: trimmed, name: name, trashed: true, mimeType: mimeType, sizeBytes: sizeBytes, reason: "File is in Drive Trash" };
    }
    if (mimeType !== "application/pdf") {
      return { ok: false, fileId: trimmed, name: name, trashed: false, mimeType: mimeType, sizeBytes: sizeBytes, reason: "Invalid MIME type '" + mimeType + "' (expected application/pdf)" };
    }
    if (sizeBytes <= 0) {
      return { ok: false, fileId: trimmed, name: name, trashed: false, mimeType: mimeType, sizeBytes: sizeBytes, reason: "File appears empty (0 bytes)" };
    }
    if (sizeBytes > MAX_TOTAL_ATTACHMENT_BYTES_) {
      return { ok: false, fileId: trimmed, name: name, trashed: false, mimeType: mimeType, sizeBytes: sizeBytes, reason: "Single file exceeds 24 MB safe email limit (" + formatBytesReadable_(sizeBytes) + ")" };
    }

    return { ok: true, fileId: trimmed, name: name, trashed: false, mimeType: mimeType, sizeBytes: sizeBytes, reason: "OK" };
  } catch (err) {
    return {
      ok: false,
      fileId: trimmed,
      reason: "Drive lookup failed: " + (err && err.message ? String(err.message) : String(err)),
    };
  }
}

/**
 * Resolve ONLY the required private Complete Subject Suggestion PDFs for an order.
 * Department-independent key lookup using "<SEMESTER>|<CANONICAL_PAPER_CODE>" +
 * explicit formatting aliases. Cross-department sharing is strictly BLOCKED unless
 * explicitly enabled and department-confirmed.
 * Micro Suggestion PDFs are intentionally excluded.
 */
function resolveOrderPdfMappings_(department, semester, paperCodesRaw) {
  var dept = normalizeDepartmentKey_(department);
  var sem = normalizeSemesterKey_(semester);
  var uniqueCodes = splitPaperCodes_(paperCodesRaw);

  var resolved = [];
  var missingDetails = [];

  for (var i = 0; i < uniqueCodes.length; i++) {
    var code = uniqueCodes[i];
    var mapKey = sem + "|" + code;

    if (!Object.prototype.hasOwnProperty.call(COMPLETE_SUGGESTION_PDF_MAP, mapKey)) {
      missingDetails.push({
        department: dept || "UNKNOWN",
        semester: sem || "UNKNOWN",
        paperCode: code,
        mapKey: mapKey,
        reason: "No verified Complete PDF entry or alias for " + mapKey,
      });
      continue;
    }

    var record = COMPLETE_SUGGESTION_PDF_MAP[mapKey];
    var fileId = record && record.fileId ? normalizeText_(record.fileId) : "";
    var primaryDept = record && record.primaryDepartment ? normalizeDepartmentKey_(record.primaryDepartment) : "";

    // Enforce strict department verification: cross-department sharing stays BLOCKED
    // unless global equivalence flag, per-record sharing flag, and explicit dept list all agree.
    if (primaryDept && dept !== primaryDept) {
      var sharingEnabled =
        record.sharedAcrossDepartments === true &&
        (code !== "HSMC701" || HSMC701_EQUIVALENCE_CONFIRMED_ === true);
      var deptConfirmed =
        Boolean(dept) &&
        Array.isArray(record.confirmedDepartments) &&
        record.confirmedDepartments.indexOf(dept) !== -1;

      if (!sharingEnabled || !deptConfirmed) {
        missingDetails.push({
          department: dept || "UNKNOWN",
          semester: sem || "UNKNOWN",
          paperCode: code,
          mapKey: mapKey,
          reason:
            "Cross-department sharing disabled for " + mapKey +
            " (verified for " + primaryDept + " only; requested " + (dept || "UNKNOWN") + ")",
        });
        continue;
      }
    } else if (!dept && primaryDept) {
      missingDetails.push({
        department: "UNKNOWN",
        semester: sem || "UNKNOWN",
        paperCode: code,
        mapKey: mapKey,
        reason: "Missing department on order row; cannot verify entitlement for " + mapKey,
      });
      continue;
    }

    if (!fileId) {
      missingDetails.push({
        department: dept || "UNKNOWN",
        semester: sem || "UNKNOWN",
        paperCode: code,
        mapKey: mapKey,
        reason: "Missing verified Drive File ID for " + record.subjectName + " (" + mapKey + ")",
      });
      continue;
    }

    resolved.push({
      department: dept || "UNKNOWN",
      semester: sem || "UNKNOWN",
      paperCode: code,
      mapKey: mapKey,
      subjectName: record.subjectName,
      kind: "Complete Subject Suggestion",
      fileId: fileId,
      primaryDepartment: primaryDept,
      shared: Boolean(record.sharedAcrossDepartments),
    });
  }

  return {
    ok: uniqueCodes.length > 0 && missingDetails.length === 0 && resolved.length === uniqueCodes.length,
    department: dept,
    semester: sem,
    expectedCount: uniqueCodes.length,
    items: resolved,
    missingDetails: missingDetails,
    missingKeys: missingDetails.map(function (m) {
      return m.paperCode + " (" + m.reason + ")";
    }),
  };
}

/**
 * Evaluate a single row strictly WITHOUT sending emails or writing to the Sheet.
 */
function inspectOrderRowForDelivery_(headers, rowValues, verifyDriveFiles) {
  var colOrderRef = findColumnIndex_(headers, ["order reference"]);
  var colDept = findColumnIndex_(headers, ["department"]);
  var colSem = findColumnIndex_(headers, ["semester"]);
  var colEmail = findColumnIndex_(headers, ["email address", "email"]);
  var colCodes = findColumnIndex_(headers, ["paper codes"]);
  var colPayment = findColumnIndex_(headers, ["payment status"]);
  var colDelivery = findColumnIndex_(headers, ["delivery status"]);

  var orderRef = colOrderRef !== -1 ? normalizeText_(rowValues[colOrderRef]) : "";
  var dept = colDept !== -1 ? normalizeDepartmentKey_(rowValues[colDept]) : "";
  var sem = colSem !== -1 ? normalizeSemesterKey_(rowValues[colSem]) : "";
  var email = colEmail !== -1 ? normalizeText_(rowValues[colEmail]) : "";
  var codes = colCodes !== -1 ? rowValues[colCodes] : "";
  var paymentStatus = colPayment !== -1 ? normalizeText_(rowValues[colPayment]) : "";
  var deliveryStatus = colDelivery !== -1 ? normalizeText_(rowValues[colDelivery]) : "";

  if (paymentStatus.toLowerCase() !== "verified") {
    return { orderRef: orderRef, department: dept, semester: sem, ready: false, skipReason: "Payment Status is '" + paymentStatus + "' (not Verified)" };
  }
  if (deliveryStatus.toLowerCase() === "delivered") {
    return { orderRef: orderRef, department: dept, semester: sem, ready: false, skipReason: "Already Delivered (duplicate protection)" };
  }
  if (deliveryStatus.toLowerCase() === "processing") {
    return { orderRef: orderRef, department: dept, semester: sem, ready: false, skipReason: "Already Processing / check ambiguous send" };
  }
  if (!email || !EMAIL_REGEX_.test(email)) {
    return { orderRef: orderRef, department: dept, semester: sem, ready: false, skipReason: "Missing or invalid customer email" };
  }

  var mapping = resolveOrderPdfMappings_(dept, sem, codes);
  if (!mapping.ok) {
    return {
      orderRef: orderRef,
      department: dept,
      semester: sem,
      ready: false,
      matchedPdfs: mapping.items,
      skipReason: mapping.expectedCount === 0
        ? "No paper codes listed"
        : "MANUAL REVIEW REQUIRED — " + mapping.missingKeys.join("; "),
    };
  }

  if (verifyDriveFiles) {
    var driveIssues = [];
    var totalBytes = 0;
    for (var i = 0; i < mapping.items.length; i++) {
      var check = inspectDriveFileReadOnly_(mapping.items[i].fileId);
      if (!check.ok) {
        driveIssues.push(mapping.items[i].paperCode + " (" + check.reason + ")");
      } else {
        totalBytes += check.sizeBytes;
      }
    }
    if (driveIssues.length === 0 && totalBytes > MAX_TOTAL_ATTACHMENT_BYTES_) {
      driveIssues.push("Combined attachment size exceeds 24 MB (" + formatBytesReadable_(totalBytes) + ")");
    }
    if (driveIssues.length > 0) {
      return {
        orderRef: orderRef,
        department: dept,
        semester: sem,
        ready: false,
        matchedPdfs: mapping.items,
        skipReason: "DRIVE CHECK FAILED — " + driveIssues.join("; "),
      };
    }
  }

  return {
    orderRef: orderRef,
    department: dept,
    semester: sem,
    ready: true,
    matchedPdfs: mapping.items,
    skipReason: "READY (all " + mapping.items.length + " Complete PDF(s) verified)",
  };
}

/**
 * Process a single edited order row safely with duplicate protection,
 * full-order atomicity (never partial emails), and ambiguous-send safeguard.
 */
function processOrderRowVerified_(sheet, headers, row) {
  var colOrderRef = findColumnIndex_(headers, ["order reference"]);
  var colName = findColumnIndex_(headers, ["full name"]);
  var colDept = findColumnIndex_(headers, ["department"]);
  var colSem = findColumnIndex_(headers, ["semester"]);
  var colEmail = findColumnIndex_(headers, ["email address", "email"]);
  var colProductType = findColumnIndex_(headers, ["product type"]);
  var colCodes = findColumnIndex_(headers, ["paper codes"]);
  var colPayment = findColumnIndex_(headers, ["payment status"]);
  var colDelivery = findColumnIndex_(headers, ["delivery status"]);
  var colOrderStatus = findColumnIndex_(headers, ["order status"]);
  var colLastUpdated = findColumnIndex_(headers, ["last updated"]);
  var colNotes = findColumnIndex_(headers, ["admin notes"]);

  if (
    colOrderRef === -1 || colEmail === -1 || colPayment === -1 ||
    colDelivery === -1 || colCodes === -1
  ) {
    return { ok: false, reason: "MISSING_REQUIRED_COLUMNS" };
  }

  var lastCol = headers.length;
  var rowValues = sheet.getRange(row, 1, 1, lastCol).getValues()[0];
  var paymentStatus = normalizeText_(rowValues[colPayment]);
  var deliveryStatus = normalizeText_(rowValues[colDelivery]);
  var deliveryLower = deliveryStatus.toLowerCase();

  if (paymentStatus.toLowerCase() !== "verified") {
    return { ok: false, reason: "NOT_VERIFIED" };
  }
  if (deliveryLower === "delivered") {
    return { ok: false, reason: "ALREADY_DELIVERED" };
  }
  if (deliveryLower === "processing") {
    return { ok: false, reason: "ALREADY_PROCESSING" };
  }

  var orderRef = normalizeText_(rowValues[colOrderRef]);
  var fullName = colName !== -1 ? normalizeText_(rowValues[colName]) : "Student";
  var email = normalizeText_(rowValues[colEmail]);
  var productType = colProductType !== -1 ? rowValues[colProductType] : "";
  var codes = rowValues[colCodes];
  var dept = colDept !== -1 ? rowValues[colDept] : "";
  var sem = colSem !== -1 ? rowValues[colSem] : "";

  if (!email || !EMAIL_REGEX_.test(email)) {
    var emailErr = "MANUAL REVIEW REQUIRED — Delivery aborted: missing or invalid customer email.";
    writeAdminNote_(sheet, row, colNotes, emailErr);
    Logger.log("Order " + orderRef + ": " + emailErr);
    return { ok: false, reason: "INVALID_EMAIL", message: emailErr };
  }

  var mapping = resolveOrderPdfMappings_(dept, sem, codes);
  if (!mapping.ok) {
    // STRICT: NEVER send a partial email when any Complete PDF is missing
    var missingMsg = mapping.expectedCount === 0
      ? "MANUAL REVIEW REQUIRED — No paper codes found on order row."
      : "MANUAL REVIEW REQUIRED — Missing/blocked Complete PDF(s) (expected " + mapping.expectedCount +
        ", matched " + mapping.items.length + "). Details: " + mapping.missingKeys.join("; ");
    writeAdminNote_(sheet, row, colNotes, missingMsg);
    Logger.log("Order " + orderRef + ": " + missingMsg);
    return { ok: false, reason: "MANUAL_REVIEW_MISSING_PDF", message: missingMsg };
  }

  // Claim the row before slow Drive/Mail operations to prevent concurrent duplicate sends
  sheet.getRange(row, colDelivery + 1).setValue("Processing");
  if (typeof SpreadsheetApp !== "undefined" && SpreadsheetApp.flush) {
    SpreadsheetApp.flush();
  }

  var mailSendAttempted = false;

  try {
    var blobs = [];
    var totalBytes = 0;

    for (var i = 0; i < mapping.items.length; i++) {
      var entry = mapping.items[i];
      var file = DriveApp.getFileById(entry.fileId);

      if (file.isTrashed && file.isTrashed()) {
        throw new Error("Drive file is trashed for " + entry.mapKey);
      }

      var mime = file.getMimeType ? String(file.getMimeType() || "") : "";
      if (mime !== "application/pdf") {
        throw new Error("Invalid file type (" + (mime || "unknown") + ") for " + entry.mapKey + "; expected application/pdf.");
      }

      var fileSize = file.getSize ? Number(file.getSize()) : 0;
      if (fileSize <= 0) {
        throw new Error("Drive file appears empty (0 bytes) for " + entry.mapKey);
      }
      totalBytes += fileSize;
      if (totalBytes > MAX_TOTAL_ATTACHMENT_BYTES_) {
        throw new Error("Total attachment size exceeds 24 MB safe email limit.");
      }

      blobs.push(file.getBlob());
    }

    if (blobs.length !== mapping.expectedCount) {
      throw new Error(
        "Attachment count mismatch (" + blobs.length + "/" + mapping.expectedCount + ")."
      );
    }

    var subjectLine = "SuggestionHub — Your Verified Study Material (" + orderRef + ")";
    var attachedSummary = mapping.items
      .map(function (it) { return "- " + it.paperCode + ": " + it.subjectName; })
      .join("\n");
    var bodyText =
      "Hello " + fullName + ",\n\n" +
      "Thank you for your order with SuggestionHub (Powered by SN Security).\n" +
      "Your payment for Order Reference " + orderRef + " has been verified.\n\n" +
      "Product Type: " + normalizeText_(productType) + "\n" +
      "Attached Complete Subject Suggestion PDF(s) (" + blobs.length + "):\n" +
      attachedSummary + "\n\n" +
      "Please keep these files for your personal exam preparation only.\n" +
      "If you cannot see future emails in your Inbox, please check your Spam / Junk folder and mark us as Not Spam.\n\n" +
      "Support: tmsnsecure@gmail.com | Telegram: @tmsnsecurity\n" +
      "SuggestionHub — Powered by SN Security";

    // Mark send boundary so exceptions DURING send are treated as ambiguous (no blind auto-retry)
    mailSendAttempted = true;
    MailApp.sendEmail({
      to: email,
      subject: subjectLine,
      body: bodyText,
      attachments: blobs,
      name: "SuggestionHub — SN Security",
    });

    var stamp = new Date().toISOString();
    sheet.getRange(row, colDelivery + 1).setValue("Delivered");
    if (colOrderStatus !== -1) {
      sheet.getRange(row, colOrderStatus + 1).setValue("Completed");
    }
    if (colLastUpdated !== -1) {
      sheet.getRange(row, colLastUpdated + 1).setValue(stamp);
    }
    writeAdminNote_(
      sheet,
      row,
      colNotes,
      "Auto-delivered " + blobs.length + " Complete PDF(s) [" +
        mapping.items.map(function (it) { return it.paperCode; }).join(", ") +
        "] on " + stamp
    );

    return { ok: true, attachedCount: blobs.length, orderReference: orderRef };
  } catch (err) {
    var errDetail = err && err.message ? String(err.message) : String(err);
    var stampErr = new Date().toISOString();

    if (mailSendAttempted) {
      // AMBIGUOUS-SEND SAFEGUARD: Keep Delivery Status = "Processing" so automatic
      // retries CANNOT double-send if Gmail already accepted the message.
      var ambigMsg =
        "AMBIGUOUS SEND (" + stampErr + ") — Verify Gmail Sent folder before retrying! Error: " + errDetail;
      writeAdminNote_(sheet, row, colNotes, ambigMsg);
      Logger.log("Order " + orderRef + ": " + ambigMsg);
      return { ok: false, reason: "AMBIGUOUS_SEND", message: ambigMsg };
    }

    // Failure strictly BEFORE MailApp.sendEmail -> safe to roll back to Pending
    var failMsg = "MANUAL REVIEW REQUIRED — Pre-send error (" + stampErr + "): " + errDetail;
    sheet.getRange(row, colDelivery + 1).setValue("Pending");
    writeAdminNote_(sheet, row, colNotes, failMsg);
    Logger.log("Order " + orderRef + ": " + failMsg);
    return { ok: false, reason: "DELIVERY_FAILED", message: failMsg };
  }
}

/**
 * Installable On-Edit Trigger Handler.
 * Configure via Apps Script -> Triggers -> Add Trigger:
 *   Function: onOrderStatusVerifiedEdit
 *   Event source: From spreadsheet
 *   Event type: On edit
 * (Delete any old `handleSuggestionHubEdit` installable trigger first.)
 */
function onOrderStatusVerifiedEdit(e) {
  if (!e || !e.range) return;
  var sheet = e.range.getSheet();
  var startRow = e.range.getRow();
  var numRows = e.range.getNumRows ? e.range.getNumRows() : 1;
  var editedCol = e.range.getColumn();
  var numCols = e.range.getNumColumns ? e.range.getNumColumns() : 1;

  if (startRow + numRows - 1 < 2) return;

  var lastCol = sheet.getLastColumn();
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];

  var touchedPaymentStatus = false;
  for (var c = editedCol; c < editedCol + numCols; c++) {
    if (normalizeHeader_(headers[c - 1]) === "payment status") {
      touchedPaymentStatus = true;
      break;
    }
  }
  if (!touchedPaymentStatus) return;

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    Logger.log("Skipped edit trigger: could not acquire script lock.");
    return;
  }

  try {
    var firstDataRow = Math.max(2, startRow);
    var lastDataRow = startRow + numRows - 1;
    for (var row = firstDataRow; row <= lastDataRow; row++) {
      processOrderRowVerified_(sheet, headers, row);
    }
  } finally {
    try {
      lock.releaseLock();
    } catch (_ignore) {}
  }
}

/**
 * READ-ONLY DRIVE FILE ID CHECK (Safe to run manually — never sends emails or edits sheets).
 * Confirms the four restored CSE-CS IDs (and any future IDs) resolve to real,
 * non-trashed `application/pdf` Drive files within the 24 MB safety limit.
 */
function verifyConfiguredDrivePdfIds() {
  Logger.log("=== READ-ONLY DRIVE PDF ID VERIFICATION ===");
  var keys = Object.keys(COMPLETE_SUGGESTION_PDF_MAP);
  var summary = {
    total: keys.length,
    configured: 0,
    passed: 0,
    failed: 0,
    missing: 0,
    results: [],
  };

  for (var i = 0; i < keys.length; i++) {
    var mapKey = keys[i];
    var rec = COMPLETE_SUGGESTION_PDF_MAP[mapKey];
    var fileId = rec && rec.fileId ? normalizeText_(rec.fileId) : "";

    if (!fileId) {
      summary.missing += 1;
      Logger.log("[MISSING] " + mapKey + " | " + rec.subjectName + " (Dept: " + rec.primaryDepartment + ") — no Drive File ID configured");
      summary.results.push({ mapKey: mapKey, subjectName: rec.subjectName, status: "MISSING", fileId: "" });
      continue;
    }

    summary.configured += 1;
    var check = inspectDriveFileReadOnly_(fileId);
    if (check.ok) {
      summary.passed += 1;
      Logger.log(
        "[PASS]    " + mapKey + " | " + rec.subjectName +
        " | ID: " + fileId +
        " | File: " + check.name +
        " | MIME: " + check.mimeType +
        " | Size: " + formatBytesReadable_(check.sizeBytes) +
        " | Trashed: false"
      );
      summary.results.push({
        mapKey: mapKey,
        subjectName: rec.subjectName,
        status: "PASS",
        fileId: fileId,
        name: check.name,
        mimeType: check.mimeType,
        sizeBytes: check.sizeBytes,
      });
    } else {
      summary.failed += 1;
      Logger.log(
        "[FAIL]    " + mapKey + " | " + rec.subjectName +
        " | ID: " + fileId +
        " | Reason: " + check.reason
      );
      summary.results.push({
        mapKey: mapKey,
        subjectName: rec.subjectName,
        status: "FAIL",
        fileId: fileId,
        reason: check.reason,
      });
    }
  }

  Logger.log(
    "SUMMARY: total=" + summary.total +
    " | configured=" + summary.configured +
    " | passed=" + summary.passed +
    " | failed=" + summary.failed +
    " | missing=" + summary.missing
  );
  Logger.log("Read-only check finished. No files were modified and no emails were sent.");
  return summary;
}

/**
 * READ-ONLY PREVIEW FUNCTION (Safe to run manually — never sends emails or edits rows).
 * Logs exact department, semester, paper code, matched PDF, Drive check status, and skip/review reason.
 */
function previewOrderDeliveryMatches() {
  var ss = getOrderSpreadsheet_();
  var sheet = getOrderSheet_(ss);
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();

  Logger.log("=== READ-ONLY ORDER DELIVERY PREVIEW (WITH DRIVE PDF CHECK) ===");
  if (lastRow < 2 || lastCol < 1) {
    Logger.log("No order rows found.");
    return;
  }

  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var data = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();

  for (var i = 0; i < data.length; i++) {
    var report = inspectOrderRowForDelivery_(headers, data[i], true);
    var matchedText = report.matchedPdfs && report.matchedPdfs.length > 0
      ? report.matchedPdfs.map(function (m) {
          return m.paperCode + " -> " + m.subjectName + " (ID: " + m.fileId + ")";
        }).join(" | ")
      : "None";

    Logger.log(
      "Row " + (i + 2) + " | Ref: " + (report.orderRef || "N/A") +
      " | Dept: " + (report.department || "N/A") +
      " | Sem: " + (report.semester || "N/A") +
      " | Ready: " + (report.ready ? "YES" : "NO") +
      " | Matched PDF(s): " + matchedText +
      " | Reason: " + report.skipReason
    );
  }
}

/**
 * READ-ONLY READINESS AUDIT (Never claims full department support when any PDF is missing).
 */
function auditCompletePdfReadiness() {
  Logger.log("=== SUGGESTIONHUB COMPLETE PDF READINESS AUDIT ===");
  Logger.log("HSMC701 cross-department equivalence confirmed: " + HSMC701_EQUIVALENCE_CONFIRMED_);
  var deptSemKeys = Object.keys(DEPARTMENT_CATALOG_AUDIT_);

  for (var i = 0; i < deptSemKeys.length; i++) {
    var dsKey = deptSemKeys[i];
    var parts = dsKey.split("|");
    var dept = parts[0];
    var sem = parts[1];
    var codes = DEPARTMENT_CATALOG_AUDIT_[dsKey];
    var check = resolveOrderPdfMappings_(dept, sem, codes.join(", "));
    var status = check.ok ? "FULL SUPPORT" : (check.items.length > 0 ? "PARTIAL SUPPORT" : "NOT READY");

    Logger.log(
      dept + " Semester " + sem + " -> " + status +
      " (" + check.items.length + "/" + check.expectedCount + " verified Complete PDFs)"
    );
    for (var m = 0; m < check.missingDetails.length; m++) {
      var miss = check.missingDetails[m];
      Logger.log("  MISSING/BLOCKED: " + miss.paperCode + " | " + miss.reason);
    }
  }
}
