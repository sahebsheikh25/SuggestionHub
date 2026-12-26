/**
 * SUGGESTIONHUB (Powered by SN Security)
 * Automated Private Dual-PDF Email Delivery — Google Apps Script Reference Module
 * --------------------------------------------------------------------------------
 * OFFER RULE:
 * - Every ₹29 Complete Subject Suggestion order includes:
 *     1. Complete Subject Suggestion PDF (`COMPLETE_SUGGESTION_PDF_MAP`)
 *     2. Separate FREE Micro Suggestion PDF (`MICRO_SUGGESTION_PDF_MAP`)
 * - Every ₹149 Complete Semester Package order includes BOTH PDFs for EVERY subject
 *   in the selected semester.
 *
 * IMPORTANT SECURITY & COMPATIBILITY GUARANTEES:
 * 1. Keeps ALL existing Google Sheet column names completely unchanged.
 * 2. Compatible with existing `order-status-endpoint.gs` (`doGet` + `onEdit`).
 *    (Paste these functions into a separate file `PdfDelivery.gs` inside the SAME
 *    Apps Script project — do NOT replace `doGet` in `order-status-endpoint.gs`.)
 * 3. NEVER sends the Complete Suggestion PDF in place of the Micro Suggestion PDF!
 * 4. NEVER marks an order `Delivered` unless EVERY required PDF (Complete + Micro
 *    for every purchased subject) exists in private Drive AND `MailApp.sendEmail`
 *    succeeds without throwing an error.
 * 5. If ANY required Complete or Micro PDF File ID is missing, the ENTIRE email is
 *    ABORTED and the exact missing key(s) are written clearly into `Admin Notes`.
 * 6. Attaches PDFs directly as email blobs from PRIVATE Google Drive files.
 *    Never exposes Drive URLs and never makes files publicly accessible.
 *
 * SETUP REQUIRED BY OWNER:
 * - Replace every empty "" string below with the actual PRIVATE Google Drive File ID
 *   for each uploaded PDF.
 * - Create an installable "On edit" trigger pointing to `onOrderStatusVerifiedEdit`
 *   (simple `onEdit` triggers cannot call `MailApp.sendEmail` or `DriveApp.getFileById`).
 */

var COMPLETE_SUGGESTION_PDF_MAP = {
  // Format: "DOMAIN|SEMESTER|PAPER_CODE": "<PRIVATE_DRIVE_FILE_ID>"
  "CSE|7|PEC-CS701B": "",
  "CSE|7|PEC-CS702E": "",
  "CSE|7|OECCS701B": "",
  "CSE|7|HSMC701": "",
  "CSE-CS|7|PECICB701A": "",
  "CSE-CS|7|PECICB702B": "",
  "CSE-CS|7|PROJICB781": "",
  "CSE-CS|7|OECICB701A": "",
  "CSE-AI|7|PEC-AI701B": "",
  "CSE-AI|7|PEC-AI702A": "",
  "CSE-AI|7|OEC-AI701C": "",
  "CSE-AI|7|HSMC701": "",
};

var MICRO_SUGGESTION_PDF_MAP = {
  // STRICTLY SEPARATE 4–5 page condensed Micro Suggestion PDFs — NEVER reuse Complete IDs!
  "CSE|7|PEC-CS701B": "",
  "CSE|7|PEC-CS702E": "",
  "CSE|7|OECCS701B": "",
  "CSE|7|HSMC701": "",
  "CSE-CS|7|PECICB701A": "",
  "CSE-CS|7|PECICB702B": "",
  "CSE-CS|7|PROJICB781": "",
  "CSE-CS|7|OECICB701A": "",
  "CSE-AI|7|PEC-AI701B": "",
  "CSE-AI|7|PEC-AI702A": "",
  "CSE-AI|7|OEC-AI701C": "",
  "CSE-AI|7|HSMC701": "",
};

/**
 * Resolve ALL required private Drive PDFs for an order row.
 * Both ₹29 individual orders and ₹149 semester packages require BOTH:
 *   - Complete Subject Suggestion PDF
 *   - Separate FREE Micro Suggestion PDF
 * for EVERY purchased paper code.
 */
function resolveOrderPdfMappings_(department, semester, paperCodesRaw) {
  var dept = normalizeText_(department).toUpperCase();
  var sem = normalizeText_(semester);

  var codes = String(paperCodesRaw || "")
    .split(",")
    .map(function (c) { return normalizeText_(c).toUpperCase(); })
    .filter(Boolean);

  // Deduplicate codes while preserving order
  var uniqueCodes = [];
  for (var u = 0; u < codes.length; u++) {
    if (uniqueCodes.indexOf(codes[u]) === -1) uniqueCodes.push(codes[u]);
  }

  var resolved = [];
  var missingKeys = [];

  for (var i = 0; i < uniqueCodes.length; i++) {
    var code = uniqueCodes[i];
    var mapKey = dept + "|" + sem + "|" + code;

    var completeId = COMPLETE_SUGGESTION_PDF_MAP[mapKey];
    var microId = MICRO_SUGGESTION_PDF_MAP[mapKey];

    if (!completeId) {
      missingKeys.push("Complete Suggestion (" + mapKey + ")");
    } else {
      resolved.push({ key: mapKey, kind: "Complete Subject Suggestion", fileId: completeId });
    }

    if (!microId) {
      missingKeys.push("FREE Micro Suggestion (" + mapKey + ")");
    } else if (completeId && microId === completeId) {
      // Hard safety guard: never allow reusing Complete PDF as Micro PDF!
      missingKeys.push("Duplicate File ID rejected — Micro must be separate (" + mapKey + ")");
    } else {
      resolved.push({ key: mapKey, kind: "FREE Micro Suggestion", fileId: microId });
    }
  }

  return {
    ok: uniqueCodes.length > 0 && missingKeys.length === 0 && resolved.length === uniqueCodes.length * 2,
    expectedCount: uniqueCodes.length * 2,
    items: resolved,
    missingKeys: missingKeys,
  };
}

/**
 * Installable On-Edit Trigger Handler.
 * Configure via Apps Script -> Triggers -> Add Trigger:
 *   Function: onOrderStatusVerifiedEdit
 *   Event source: From spreadsheet
 *   Event type: On edit
 */
function onOrderStatusVerifiedEdit(e) {
  if (!e || !e.range) return;
  var sheet = e.range.getSheet();
  var row = e.range.getRow();
  if (row < 2) return;

  var lastCol = sheet.getLastColumn();
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var editedHeader = normalizeHeader_(headers[e.range.getColumn() - 1]);
  if (editedHeader !== "payment status") return;

  var colOrderRef = findColumnIndex_(headers, ["order reference"]);
  var colName = findColumnIndex_(headers, ["full name"]);
  var colDept = findColumnIndex_(headers, ["department"]);
  var colSem = findColumnIndex_(headers, ["semester"]);
  var colEmail = findColumnIndex_(headers, ["email address", "email"]);
  var colProductType = findColumnIndex_(headers, ["product type"]);
  var colCodes = findColumnIndex_(headers, ["paper codes"]);
  var colPayment = findColumnIndex_(headers, ["payment status"]);
  var colDelivery = findColumnIndex_(headers, ["delivery status"]);
  var colLastUpdated = findColumnIndex_(headers, ["last updated"]);
  var colNotes = findColumnIndex_(headers, ["admin notes"]);

  if (
    colOrderRef === -1 || colEmail === -1 || colPayment === -1 ||
    colDelivery === -1 || colCodes === -1
  ) {
    return;
  }

  var rowValues = sheet.getRange(row, 1, 1, lastCol).getValues()[0];
  var paymentStatus = normalizeText_(rowValues[colPayment]);
  var deliveryStatus = normalizeText_(rowValues[colDelivery]);

  // Strict guard: only send when Payment Status is Verified and NOT already Delivered
  if (paymentStatus.toLowerCase() !== "verified") return;
  if (deliveryStatus.toLowerCase() === "delivered") return;

  var orderRef = normalizeText_(rowValues[colOrderRef]);
  var fullName = colName !== -1 ? normalizeText_(rowValues[colName]) : "Student";
  var email = normalizeText_(rowValues[colEmail]);
  var productType = colProductType !== -1 ? rowValues[colProductType] : "";
  var codes = rowValues[colCodes];
  var dept = colDept !== -1 ? rowValues[colDept] : "";
  var sem = colSem !== -1 ? rowValues[colSem] : "";

  if (!email) {
    if (colNotes !== -1) {
      sheet.getRange(row, colNotes + 1).setValue("Delivery aborted: missing customer email.");
    }
    return;
  }

  var mapping = resolveOrderPdfMappings_(dept, sem, codes);
  if (!mapping.ok) {
    // NEVER send an incomplete order or substitute the wrong PDF, and NEVER mark Delivered!
    var msg =
      "ERROR — Delivery aborted (expected " + mapping.expectedCount + " PDFs). Missing/invalid: " +
      mapping.missingKeys.join("; ");
    if (colNotes !== -1) {
      sheet.getRange(row, colNotes + 1).setValue(msg);
    }
    Logger.log("Order " + orderRef + ": " + msg);
    return;
  }

  var blobs = [];
  for (var i = 0; i < mapping.items.length; i++) {
    var entry = mapping.items[i];
    var file = DriveApp.getFileById(entry.fileId);
    blobs.push(file.getBlob());
  }

  if (blobs.length !== mapping.expectedCount) {
    if (colNotes !== -1) {
      sheet.getRange(row, colNotes + 1).setValue(
        "ERROR — Attachment count mismatch (" + blobs.length + "/" + mapping.expectedCount + "). Not delivered."
      );
    }
    return;
  }

  var subjectLine = "SuggestionHub — Your Verified Study Material (" + orderRef + ")";
  var bodyText =
    "Hello " + fullName + ",\n\n" +
    "Thank you for your order with SuggestionHub (Powered by SN Security).\n" +
    "Your payment for Order Reference " + orderRef + " has been verified.\n\n" +
    "Product Type: " + normalizeText_(productType) + "\n" +
    "Attached PDFs: " + blobs.length + " file(s) — Complete Subject Suggestion(s) + FREE Micro Suggestion(s)\n\n" +
    "Please keep these files for your personal exam preparation only.\n" +
    "If you cannot see future emails in your Inbox, please check your Spam / Junk folder and mark us as Not Spam.\n\n" +
    "Support: tmsnsecure@gmail.com | Telegram: @tmsnsecurity\n" +
    "SuggestionHub — Powered by SN Security";

  MailApp.sendEmail({
    to: email,
    subject: subjectLine,
    body: bodyText,
    attachments: blobs,
    name: "SuggestionHub — SN Security",
  });

  // Update Delivery Status ONLY after ALL required PDFs attached AND MailApp.sendEmail succeeded
  sheet.getRange(row, colDelivery + 1).setValue("Delivered");
  if (colLastUpdated !== -1) {
    sheet.getRange(row, colLastUpdated + 1).setValue(new Date().toISOString());
  }
  if (colNotes !== -1) {
    sheet.getRange(row, colNotes + 1).setValue(
      "Auto-delivered ALL " + blobs.length + " PDF(s) (Complete + FREE Micro) on " + new Date().toISOString()
    );
  }
}
