/**
 * TEMPORARY READ-ONLY AUDIT SCRIPT — SuggestionHub Complete PDFs
 * ---------------------------------------------------------------------------
 * File: google-apps-script/audit-complete-pdfs.gs
 * Function to run: auditSuggestionHubCompletePdfs
 *
 * STRICT SAFETY GUARANTEES:
 * - READ-ONLY: Does NOT modify, move, rename, delete, or share any Drive files.
 * - Does NOT send any emails (`MailApp` / `GmailApp` are never called).
 * - Does NOT touch Google Sheets, triggers, customer orders, or production scripts.
 * - Excludes all Micro Suggestion PDFs from the Complete PDF mapping.
 * - Flags ambiguous/unidentified files instead of guessing.
 *
 * HOW TO RUN:
 * 1. Open your Apps Script project -> "+" next to Files -> Script -> name it `AuditTemp`.
 * 2. Paste this entire file and click Save (Ctrl+S).
 * 3. Select `auditSuggestionHubCompletePdfs` in the top toolbar dropdown and click Run.
 * 4. View the complete structured inventory in the Execution Log at the bottom.
 * 5. Delete `AuditTemp` when you are finished auditing.
 */

var AUDIT_TARGET_FOLDER_NAME_ = "SuggestionHub Paid PDFs";
// Optional fallback: if auto-lookup fails or multiple folders share that name,
// paste the exact Google Drive Folder ID between the quotes below:
var AUDIT_FOLDER_ID_OVERRIDE_ = "";

var EXPECTED_SEM7_KEYS_ = [
  { key: "CSE|7|PEC-CS701B", subject: "Cloud Computing" },
  { key: "CSE|7|PEC-CS702E", subject: "Cyber Security" },
  { key: "CSE|7|OECCS701B", subject: "Multimedia Systems" },
  { key: "CSE|7|HSMC701", subject: "Project Management and Entrepreneurship" },
  { key: "CSE-CS|7|PECICB701A", subject: "Digital Forensics" },
  { key: "CSE-CS|7|PECICB702B", subject: "Malware Analysis" },
  { key: "CSE-CS|7|HSMC701", subject: "Project Management and Entrepreneurship" },
  { key: "CSE-CS|7|OECICB701A", subject: "Soft Skill and Interpersonal Communication" },
  { key: "CSE-AI|7|PEC-AI701B", subject: "Computer Vision" },
  { key: "CSE-AI|7|PEC-AI702A", subject: "Robotics" },
  { key: "CSE-AI|7|OEC-AI701C", subject: "E-commerce and ERP" },
  { key: "CSE-AI|7|HSMC701", subject: "Project Management and Entrepreneurship" },
];

var KNOWN_PAPER_CODES_ = [
  "PEC-CS701B",
  "PEC-CS702E",
  "OECCS701B",
  "PECICB701A",
  "PECICB702B",
  "OECICB701A",
  "PEC-AI701B",
  "PEC-AI702A",
  "OEC-AI701C",
  "HSMC701",
];

function formatAuditBytes_(bytes) {
  var num = Number(bytes) || 0;
  if (num < 1024) return num + " B";
  if (num < 1024 * 1024) return (num / 1024).toFixed(1) + " KB (" + num + " B)";
  return (num / (1024 * 1024)).toFixed(2) + " MB (" + num + " B)";
}

function isMicroSuggestionFile_(fileName, folderPath) {
  var combined = (String(fileName || "") + " " + String(folderPath || "")).toLowerCase();
  return /\bmicro\b|micro[-_\s]?(suggestion|notes|xerox|revision)/.test(combined);
}

function detectDepartment_(fileName, folderPath) {
  // Check combined text carefully so CSE-CS and CSE-AI match BEFORE regular CSE
  var text = (String(folderPath || "") + " / " + String(fileName || "")).toUpperCase();
  var matches = [];

  if (/CSE[-_\s]?CS\b|CYBER[-_\s]?SECURITY|CSE[-_\s]?ICB\b/.test(text)) {
    matches.push("CSE-CS");
  }
  if (/CSE[-_\s]?AI\b|ARTIFICIAL[-_\s]?INTELLIGENCE/.test(text)) {
    matches.push("CSE-AI");
  }
  // Match Regular CSE only when not already part of CSE-CS / CSE-AI
  var stripped = text
    .replace(/CSE[-_\s]?CS\b/g, " ")
    .replace(/CSE[-_\s]?AI\b/g, " ")
    .replace(/CSE[-_\s]?ICB\b/g, " ");
  if (/\bREGULAR[-_\s]?CSE\b|\bCSE\b/.test(stripped)) {
    matches.push("CSE");
  }

  // Prefer the most specific single match if found cleanly in filename first
  if (matches.length === 1) return matches[0];
  if (matches.length > 1) {
    var fn = String(fileName || "").toUpperCase();
    if (/CSE[-_\s]?CS\b|ICB/.test(fn)) return "CSE-CS";
    if (/CSE[-_\s]?AI\b|-AI7/.test(fn)) return "CSE-AI";
    if (/PEC[-_\s]?CS7|OECCS7|REGULAR[-_\s]?CSE/.test(fn)) return "CSE";
    return null; // Ambiguous — flag instead of guessing!
  }
  return null;
}

function detectSemester_(fileName, folderPath) {
  // Prioritize filename, then folder path
  var sources = [String(fileName || ""), String(folderPath || "")];
  for (var s = 0; s < sources.length; s++) {
    var text = sources[s];
    var m1 = text.match(/(?:\bsem(?:ester)?[-_\s]*)([1-8])\b/i);
    if (m1) return m1[1];
    var m2 = text.match(/\b([1-8])(?:st|nd|rd|th)[-_\s]*sem(?:ester)?\b/i);
    if (m2) return m2[1];
    var m3 = text.match(/(?:CS|AI|ICB|HSMC)[-_]?([1-8])\d{2}/i);
    if (m3) return m3[1];
  }
  return null;
}

function detectPaperCode_(fileName) {
  var upper = String(fileName || "").toUpperCase();
  // Strip separators to match both "PEC-CS701B" and "PECCS701B" / "PEC_CS701B"
  var compact = upper.replace(/[-_\s]/g, "");

  var matched = [];
  for (var i = 0; i < KNOWN_PAPER_CODES_.length; i++) {
    var canonical = KNOWN_PAPER_CODES_[i];
    var canonCompact = canonical.replace(/[-_\s]/g, "");
    if (upper.indexOf(canonical) !== -1 || compact.indexOf(canonCompact) !== -1) {
      matched.push(canonical);
    }
  }
  if (matched.length === 1) return matched[0];
  if (matched.length > 1) return null; // Ambiguous — flag instead of guessing!
  return null;
}

function walkFolderRecursive_(folder, pathPrefix, results) {
  var currentPath = pathPrefix ? pathPrefix + " / " + folder.getName() : folder.getName();

  // Inspect files in current folder (read-only)
  var files = folder.getFiles();
  while (files.hasNext()) {
    var file = files.next();
    if (file.isTrashed()) continue;

    var name = file.getName();
    var id = file.getId();
    var mime = file.getMimeType();
    var size = file.getSize();

    if (mime !== "application/pdf") {
      results.nonPdfFiles.push({
        name: name,
        id: id,
        mimeType: mime,
        folderPath: currentPath,
        size: size,
      });
      continue;
    }

    if (isMicroSuggestionFile_(name, currentPath)) {
      results.excludedMicro.push({
        name: name,
        id: id,
        mimeType: mime,
        folderPath: currentPath,
        size: size,
      });
      continue;
    }

    var department = detectDepartment_(name, currentPath);
    var semester = detectSemester_(name, currentPath);
    var paperCode = detectPaperCode_(name);
    var mapKey = (department && semester && paperCode)
      ? department + "|" + semester + "|" + paperCode
      : null;

    var entry = {
      name: name,
      id: id,
      mimeType: mime,
      folderPath: currentPath,
      size: size,
      department: department,
      semester: semester,
      paperCode: paperCode,
      mapKey: mapKey,
    };

    results.completePdfs.push(entry);

    if (!mapKey) {
      var reasons = [];
      if (!department) reasons.push("department");
      if (!semester) reasons.push("semester");
      if (!paperCode) reasons.push("paper code");
      results.flagged.push({
        name: name,
        id: id,
        folderPath: currentPath,
        missing: reasons.join(", "),
      });
    } else {
      if (!results.byKey[mapKey]) results.byKey[mapKey] = [];
      results.byKey[mapKey].push(entry);
    }
  }

  // Recurse into subfolders (read-only)
  var subFolders = folder.getFolders();
  while (subFolders.hasNext()) {
    var sub = subFolders.next();
    if (sub.isTrashed()) continue;
    walkFolderRecursive_(sub, currentPath, results);
  }
}

function auditSuggestionHubCompletePdfs() {
  var rootFolder = null;

  if (AUDIT_FOLDER_ID_OVERRIDE_ && AUDIT_FOLDER_ID_OVERRIDE_.trim() !== "") {
    rootFolder = DriveApp.getFolderById(AUDIT_FOLDER_ID_OVERRIDE_.trim());
  } else {
    var folders = DriveApp.getFoldersByName(AUDIT_TARGET_FOLDER_NAME_);
    var matches = [];
    while (folders.hasNext()) {
      var f = folders.next();
      if (!f.isTrashed()) matches.push(f);
    }

    if (matches.length === 0) {
      Logger.log("ERROR: Could not find any non-trashed folder named '" + AUDIT_TARGET_FOLDER_NAME_ + "'.");
      Logger.log("Please reply with the exact Google Drive Folder ID and set AUDIT_FOLDER_ID_OVERRIDE_.");
      return;
    }

    if (matches.length > 1) {
      Logger.log("WARNING: Multiple folders named '" + AUDIT_TARGET_FOLDER_NAME_ + "' were found:");
      for (var m = 0; m < matches.length; m++) {
        Logger.log("  [" + (m + 1) + "] Name: " + matches[m].getName() + " | Folder ID: " + matches[m].getId());
      }
      Logger.log("Please set AUDIT_FOLDER_ID_OVERRIDE_ to the exact Folder ID you want to audit and re-run.");
      return;
    }

    rootFolder = matches[0];
  }

  var results = {
    completePdfs: [],
    excludedMicro: [],
    nonPdfFiles: [],
    flagged: [],
    byKey: {},
  };

  walkFolderRecursive_(rootFolder, "", results);

  Logger.log("====================================================================");
  Logger.log("SUGGESTIONHUB — COMPLETE PDF READ-ONLY DRIVE AUDIT");
  Logger.log("Root Folder: " + rootFolder.getName() + " (ID: " + rootFolder.getId() + ")");
  Logger.log("Complete PDFs found: " + results.completePdfs.length);
  Logger.log("Excluded Micro PDFs: " + results.excludedMicro.length);
  Logger.log("Flagged / Unidentified Complete PDFs: " + results.flagged.length);
  Logger.log("Non-PDF files skipped: " + results.nonPdfFiles.length);
  Logger.log("====================================================================");

  Logger.log("\n--- 1. COMPLETE SUGGESTION PDF INVENTORY ---");
  for (var i = 0; i < results.completePdfs.length; i++) {
    var item = results.completePdfs[i];
    Logger.log(
      "[" + (i + 1) + "] " + item.name + "\n" +
      "    File ID    : " + item.id + "\n" +
      "    MIME Type  : " + item.mimeType + "\n" +
      "    Size       : " + formatAuditBytes_(item.size) + "\n" +
      "    Folder     : " + item.folderPath + "\n" +
      "    Parsed     : dept=" + (item.department || "UNKNOWN") +
      " | sem=" + (item.semester || "UNKNOWN") +
      " | code=" + (item.paperCode || "UNKNOWN") +
      " | key=" + (item.mapKey || "FLAGGED")
    );
  }

  Logger.log("\n--- 2. DRAFT COMPLETE_SUGGESTION_PDF_MAP (SEMESTER 7) ---");
  Logger.log("var COMPLETE_SUGGESTION_PDF_MAP = {");
  var missingSem7 = [];
  var duplicateSem7 = [];

  for (var k = 0; k < EXPECTED_SEM7_KEYS_.length; k++) {
    var spec = EXPECTED_SEM7_KEYS_[k];
    var list = results.byKey[spec.key] || [];
    if (list.length === 1) {
      Logger.log('  "' + spec.key + '": "' + list[0].id + '", // ' + spec.subject + " (" + list[0].name + ")");
    } else if (list.length > 1) {
      duplicateSem7.push({ key: spec.key, subject: spec.subject, files: list });
      Logger.log('  "' + spec.key + '": "", // DUPLICATE (' + list.length + ' matches) — verify manually!');
    } else {
      missingSem7.push(spec);
      Logger.log('  "' + spec.key + '": "", // MISSING — ' + spec.subject);
    }
  }
  Logger.log("};");

  Logger.log("\n--- 3. MISSING SEMESTER 7 COMPLETE PDFs (" + missingSem7.length + ") ---");
  for (var ms = 0; ms < missingSem7.length; ms++) {
    Logger.log("  MISSING: " + missingSem7[ms].key + " — " + missingSem7[ms].subject);
  }

  Logger.log("\n--- 4. DUPLICATE KEY CONFLICTS (" + duplicateSem7.length + ") ---");
  for (var d = 0; d < duplicateSem7.length; d++) {
    Logger.log("  CONFLICT: " + duplicateSem7[d].key + " — " + duplicateSem7[d].subject);
    for (var df = 0; df < duplicateSem7[d].files.length; df++) {
      var dupFile = duplicateSem7[d].files[df];
      Logger.log("    -> " + dupFile.name + " | ID: " + dupFile.id + " | " + dupFile.folderPath);
    }
  }

  Logger.log("\n--- 5. FLAGGED / UNIDENTIFIED COMPLETE PDFs (" + results.flagged.length + ") ---");
  for (var fl = 0; fl < results.flagged.length; fl++) {
    var bad = results.flagged[fl];
    Logger.log(
      "  FLAGGED: " + bad.name + " | ID: " + bad.id +
      " | Missing: " + bad.missing + " | Folder: " + bad.folderPath
    );
  }

  Logger.log("\n--- 6. EXCLUDED MICRO SUGGESTION PDFs (" + results.excludedMicro.length + ") ---");
  for (var ex = 0; ex < results.excludedMicro.length; ex++) {
    var mic = results.excludedMicro[ex];
    Logger.log("  EXCLUDED MICRO: " + mic.name + " | ID: " + mic.id + " | Folder: " + mic.folderPath);
  }

  if (results.nonPdfFiles.length > 0) {
    Logger.log("\n--- 7. NON-PDF FILES SKIPPED (" + results.nonPdfFiles.length + ") ---");
    for (var np = 0; np < results.nonPdfFiles.length; np++) {
      var other = results.nonPdfFiles[np];
      Logger.log("  SKIPPED: " + other.name + " | MIME: " + other.mimeType + " | Folder: " + other.folderPath);
    }
  }

  Logger.log("\nAUDIT COMPLETE — Read-only run finished. No files, sheets, or emails were touched.");
}
