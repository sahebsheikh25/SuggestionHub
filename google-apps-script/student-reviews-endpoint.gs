/**
 * SuggestionHub (Powered by SN Security)
 * Student Reviews Public API & Native Submission Handler — Google Apps Script Web App
 * -----------------------------------------------------------------------------------
 * Existing Spreadsheet ID: 11SBYUFNKHSAbZJpSJFfNyJHDbGe5FxuKKAjqtbXPtXQ
 *
 * Exact Sheet Columns (A–K):
 *   A (0)  Timestamp
 *   B (1)  Student Full Name
 *   C (2)  Department
 *   D (3)  Semester
 *   E (4)  Overall Rating
 *   F (5)  Your Review
 *   G (6)  Order Reference (Optional)
 *   H (7)  Permission to Display Review
 *   I (8)  Approval Status            <-- Forced to "Pending" on every submission
 *   J (9)  Avatar ID                  <-- Assigned server-side (avatar-01 .. avatar-08)
 *   K (10) Admin Notes                <-- Forced to "" on every submission (admin only)
 *
 * DEPLOYMENT NOTE:
 * After pasting this code into the existing Apps Script project bound to the review
 * spreadsheet, click:
 *   Deploy -> Manage deployments -> Edit (pencil icon) -> Version: New version -> Deploy
 * (Creating a "New deployment" would change the Web App URL; always update the existing one!)
 *
 * SECURITY GUARANTEES:
 * 1. `doGet` returns ONLY rows where Approval Status === "Approved" AND public display
 *    consent is affirmative.
 * 2. `doGet` returns ONLY public allowlisted fields: name, department, semester, rating,
 *    review, avatarId. NEVER exposes Timestamp, Order Reference, Consent text, Approval
 *    Status, Admin Notes, email, or phone.
 * 3. `doPost` ignores any privileged fields sent by the client (status, approvalStatus,
 *    adminNotes, timestamp, avatarId). Every new submission is written as "Pending".
 * 4. Neutralizes spreadsheet formula injection (leading =, +, -, @, \t, \r).
 * 5. Includes honeypot check, strict validation & length limits, LockService concurrency
 *    guard, submissionId + content deduplication, and basic per-name rate limiting.
 */

var REVIEW_SPREADSHEET_ID = "11SBYUFNKHSAbZJpSJFfNyJHDbGe5FxuKKAjqtbXPtXQ";

var ALLOWED_DEPARTMENTS = ["CSE", "CSE-AI", "CSE-CS"];
var ALLOWED_SEMESTERS = [
  "1st Semester",
  "2nd Semester",
  "3rd Semester",
  "4th Semester",
  "5th Semester",
  "6th Semester",
  "7th Semester",
  "8th Semester",
];

var SEMESTER_MAP = {
  "1": "1st Semester",
  "1st": "1st Semester",
  "1st sem": "1st Semester",
  "1st semester": "1st Semester",
  "2": "2nd Semester",
  "2nd": "2nd Semester",
  "2nd sem": "2nd Semester",
  "2nd semester": "2nd Semester",
  "3": "3rd Semester",
  "3rd": "3rd Semester",
  "3rd sem": "3rd Semester",
  "3rd semester": "3rd Semester",
  "4": "4th Semester",
  "4th": "4th Semester",
  "4th sem": "4th Semester",
  "4th semester": "4th Semester",
  "5": "5th Semester",
  "5th": "5th Semester",
  "5th sem": "5th Semester",
  "5th semester": "5th Semester",
  "6": "6th Semester",
  "6th": "6th Semester",
  "6th sem": "6th Semester",
  "6th semester": "6th Semester",
  "7": "7th Semester",
  "7th": "7th Semester",
  "7th sem": "7th Semester",
  "7th semester": "7th Semester",
  "8": "8th Semester",
  "8th": "8th Semester",
  "8th sem": "8th Semester",
  "8th semester": "8th Semester",
};

function normalizeSemester_(raw) {
  var key = cleanText_(raw).toLowerCase();
  return Object.prototype.hasOwnProperty.call(SEMESTER_MAP, key)
    ? SEMESTER_MAP[key]
    : null;
}
var AVATAR_POOL = [
  "avatar-01",
  "avatar-02",
  "avatar-03",
  "avatar-04",
  "avatar-05",
  "avatar-06",
  "avatar-07",
  "avatar-08",
];

var LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 80,
  REVIEW_MIN: 10,
  REVIEW_MAX: 600,
  ORDER_REF_MAX: 40,
};

var CONSENT_AFFIRMATIVE_TEXT =
  "Yes - I allow SuggestionHub to display my name and review publicly.";
var ORDER_REF_REGEX = /^[A-Za-z0-9-]+$/;

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function cleanText_(value, maxLen) {
  var str = String(value === null || value === undefined ? "" : value)
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (typeof maxLen === "number" && maxLen > 0) {
    str = str.slice(0, maxLen);
  }
  return str;
}

/**
 * Prevent CSV / Google Sheets formula injection when saving untrusted text.
 */
function sanitizeSheetCell_(value) {
  var text = cleanText_(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    return "'" + text;
  }
  return text;
}

function normalizeHeader_(value) {
  return cleanText_(value).toLowerCase();
}

function isConsentAllowed_(raw) {
  var cleaned = cleanText_(raw).toLowerCase();
  if (!cleaned) return false;
  return (
    cleaned === "yes" ||
    cleaned === "true" ||
    cleaned === "allowed" ||
    cleaned.indexOf("yes") === 0 ||
    cleaned.indexOf("i allow") !== -1 ||
    cleaned.indexOf("agree") !== -1
  );
}

function pickAvatarId_(name, seedNumber) {
  var hash = Number(seedNumber) || 0;
  for (var i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 100000;
  }
  var idx = Math.abs(hash) % AVATAR_POOL.length;
  return AVATAR_POOL[idx];
}

function allowAvatarId_(raw, fallbackName, fallbackIndex) {
  var cleaned = cleanText_(raw).toLowerCase();
  if (AVATAR_POOL.indexOf(cleaned) !== -1) {
    return cleaned;
  }
  var match = cleaned.match(/(\d{1,2})/);
  if (match) {
    var num = parseInt(match[1], 10);
    if (!isNaN(num) && num >= 1) {
      return AVATAR_POOL[(num - 1) % AVATAR_POOL.length];
    }
  }
  return pickAvatarId_(fallbackName, fallbackIndex);
}

function findInList_(raw, list) {
  var target = cleanText_(raw).toLowerCase();
  for (var i = 0; i < list.length; i++) {
    if (list[i].toLowerCase() === target) {
      return list[i];
    }
  }
  return null;
}

/**
 * Locate the review sheet inside the existing spreadsheet without assuming tab name.
 */
function getReviewSheet_() {
  var ss = SpreadsheetApp.openById(REVIEW_SPREADSHEET_ID);
  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    var sheet = sheets[i];
    if (sheet.getLastColumn() >= 9) {
      var headers = sheet.getRange(1, 1, 1, Math.min(sheet.getLastColumn(), 15)).getValues()[0];
      var joined = headers.map(normalizeHeader_).join("|");
      if (joined.indexOf("approval status") !== -1 && joined.indexOf("review") !== -1) {
        return sheet;
      }
    }
  }
  return sheets[0];
}

/**
 * Public read-only endpoint: GET <WEB_APP_URL>
 * Returns strictly Approved reviews with public-safe fields only.
 */
function doGet(_e) {
  try {
    var sheet = getReviewSheet_();
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      return jsonResponse_([]);
    }

    // Read columns A–J only (skip Column K Admin Notes completely)
    var data = sheet.getRange(2, 1, lastRow - 1, 10).getValues();
    var approved = [];
    var seenKeys = {};

    for (var i = 0; i < data.length; i++) {
      var row = data[i];
      var name = cleanText_(row[1], LIMITS.NAME_MAX);
      var department = cleanText_(row[2], 40);
      var semester = cleanText_(row[3], 20);
      var rawRating = Number(row[4]);
      var reviewText = cleanText_(row[5], LIMITS.REVIEW_MAX);
      var consentRaw = row[7];
      var statusRaw = cleanText_(row[8]).toLowerCase();
      var avatarRaw = row[9];

      // STRICT: only Approved reviews with affirmative public display permission
      if (statusRaw !== "approved") continue;
      if (!isConsentAllowed_(consentRaw)) continue;
      if (!name || !reviewText) continue;

      var rating = !isNaN(rawRating)
        ? Math.max(1, Math.min(5, Math.round(rawRating)))
        : 5;

      var dedupeKey = (
        name.toLowerCase() + "|" +
        department.toLowerCase() + "|" +
        semester.toLowerCase() + "|" +
        reviewText.toLowerCase()
      );
      if (seenKeys[dedupeKey]) continue;
      seenKeys[dedupeKey] = true;

      // Return ONLY allowlisted public fields (no Timestamp, Order Ref, Consent, Status, Admin Notes)
      approved.push({
        name: name,
        department: department || "B.Tech",
        semester: semester || "Student",
        rating: rating,
        review: reviewText,
        avatarId: allowAvatarId_(avatarRaw, name, i),
      });
    }

    return jsonResponse_(approved);
  } catch (_err) {
    return jsonResponse_([]);
  }
}

/**
 * Public review submission endpoint: POST <WEB_APP_URL>
 * Accepts JSON string body sent with `Content-Type: text/plain;charset=utf-8`
 * so browsers do not send a CORS OPTIONS preflight.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  var lockAcquired = false;

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({
        ok: false,
        error: "VALIDATION_ERROR",
        message: "Empty review submission.",
      });
    }

    // Reject oversized payloads immediately
    if (e.postData.contents.length > 8192) {
      return jsonResponse_({
        ok: false,
        error: "VALIDATION_ERROR",
        message: "Submission payload is too large.",
      });
    }

    var body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (_parseErr) {
      return jsonResponse_({
        ok: false,
        error: "VALIDATION_ERROR",
        message: "Invalid submission format.",
      });
    }

    if (!body || typeof body !== "object") {
      return jsonResponse_({
        ok: false,
        error: "VALIDATION_ERROR",
        message: "Invalid submission format.",
      });
    }

    // Anti-spam honeypot: bots filling hidden "website" field are rejected silently
    if (cleanText_(body.website)) {
      return jsonResponse_({
        ok: false,
        error: "VALIDATION_ERROR",
        message: "Submission could not be accepted.",
      });
    }

    // Validate and normalize ONLY allowed public fields.
    // Privileged fields (approvalStatus, status, adminNotes, timestamp, avatarId) are IGNORED.
    var name = cleanText_(body.name, LIMITS.NAME_MAX + 5);
    var department = findInList_(body.department, ALLOWED_DEPARTMENTS);
    var semester = normalizeSemester_(body.semester);
    var rating = Number(body.rating);
    var review = cleanText_(body.review, LIMITS.REVIEW_MAX + 5);
    var orderRef = cleanText_(body.orderReference || "", LIMITS.ORDER_REF_MAX + 5).toUpperCase();
    var consent = body.consent === true;
    var submissionId = cleanText_(body.submissionId || "", 64);

    if (name.length < LIMITS.NAME_MIN || name.length > LIMITS.NAME_MAX) {
      return jsonResponse_({
        ok: false,
        error: "VALIDATION_ERROR",
        message: "Please enter a valid full name (2–80 characters).",
      });
    }
    if (!department) {
      return jsonResponse_({
        ok: false,
        error: "VALIDATION_ERROR",
        message: "Please select a valid department (CSE, CSE-AI, or CSE-CS).",
      });
    }
    if (!semester) {
      return jsonResponse_({
        ok: false,
        success: false,
        error: "VALIDATION_ERROR",
        message: "Invalid semester.",
      });
    }
    if (!isFinite(rating) || Math.floor(rating) !== rating || rating < 1 || rating > 5) {
      return jsonResponse_({
        ok: false,
        error: "VALIDATION_ERROR",
        message: "Please select a rating between 1 and 5 stars.",
      });
    }
    if (review.length < LIMITS.REVIEW_MIN || review.length > LIMITS.REVIEW_MAX) {
      return jsonResponse_({
        ok: false,
        error: "VALIDATION_ERROR",
        message: "Review text must be between 10 and 600 characters.",
      });
    }
    if (orderRef && (orderRef.length > LIMITS.ORDER_REF_MAX || !ORDER_REF_REGEX.test(orderRef))) {
      return jsonResponse_({
        ok: false,
        error: "VALIDATION_ERROR",
        message: "Order reference may only contain letters, numbers, and hyphens.",
      });
    }
    if (!consent) {
      return jsonResponse_({
        ok: false,
        error: "VALIDATION_ERROR",
        message: "Public display permission is required.",
      });
    }

    lockAcquired = lock.tryLock(10000);
    if (!lockAcquired) {
      return jsonResponse_({
        ok: false,
        error: "SERVICE_UNAVAILABLE",
        message: "The service is busy right now. Please try submitting again in a moment.",
      });
    }

    var cache = CacheService.getScriptCache();

    // 1. Idempotency check via submissionId (6 hours max TTL in Apps Script)
    if (submissionId) {
      var idKey = "rev_sid_" + submissionId.replace(/[^a-zA-Z0-9_-]/g, "");
      if (cache.get(idKey)) {
        return jsonResponse_({
          ok: false,
          error: "DUPLICATE_SUBMISSION",
          message: "This review has already been submitted and is awaiting verification.",
        });
      }
    }

    // 2. Basic rate limit (max 3 submissions per hour per normalized name)
    var rateKey = "rev_rate_" + name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 40);
    var currentCount = parseInt(cache.get(rateKey) || "0", 10);
    if (currentCount >= 3) {
      return jsonResponse_({
        ok: false,
        error: "RATE_LIMITED",
        message: "Too many review submissions recently. Please try again later.",
      });
    }

    // 3. Sheet-level duplicate check against the last 50 rows (within 10 minutes)
    var sheet = getReviewSheet_();
    var lastRow = sheet.getLastRow();
    var contentSignature = (
      name.toLowerCase() + "|" +
      department.toLowerCase() + "|" +
      semester.toLowerCase() + "|" +
      review.toLowerCase()
    );
    var now = new Date();

    if (lastRow >= 2) {
      var scanStart = Math.max(2, lastRow - 49);
      var recentRows = sheet.getRange(scanStart, 1, lastRow - scanStart + 1, 6).getValues();
      for (var r = recentRows.length - 1; r >= 0; r--) {
        var rRow = recentRows[r];
        var rSig = (
          cleanText_(rRow[1]).toLowerCase() + "|" +
          cleanText_(rRow[2]).toLowerCase() + "|" +
          cleanText_(rRow[3]).toLowerCase() + "|" +
          cleanText_(rRow[5]).toLowerCase()
        );
        if (rSig === contentSignature) {
          var rowTime = rRow[0] instanceof Date ? rRow[0].getTime() : new Date(rRow[0]).getTime();
          if (isNaN(rowTime) || now.getTime() - rowTime < 10 * 60 * 1000) {
            return jsonResponse_({
              ok: false,
              error: "DUPLICATE_SUBMISSION",
              message: "This review has already been submitted and is awaiting verification.",
            });
          }
        }
      }
    }

    // Assign a deterministic 3D cartoon avatar ID server-side
    var assignedAvatarId = pickAvatarId_(name, lastRow + 1);

    // Append row strictly in A–K column order:
    // A Timestamp | B Full Name | C Department | D Semester | E Rating |
    // F Your Review | G Order Ref | H Consent | I Approval Status | J Avatar ID | K Admin Notes
    sheet.appendRow([
      now,
      sanitizeSheetCell_(name),
      department,
      semester,
      rating,
      sanitizeSheetCell_(review),
      orderRef ? sanitizeSheetCell_(orderRef) : "",
      CONSENT_AFFIRMATIVE_TEXT,
      "Pending",
      assignedAvatarId,
      "",
    ]);

    if (submissionId) {
      cache.put("rev_sid_" + submissionId.replace(/[^a-zA-Z0-9_-]/g, ""), "1", 21600);
    }
    cache.put(rateKey, String(currentCount + 1), 3600);

    return jsonResponse_({
      ok: true,
      status: "pending",
      message: "Your review has been submitted successfully and is awaiting verification.",
    });
  } catch (_err) {
    return jsonResponse_({
      ok: false,
      error: "SERVICE_UNAVAILABLE",
      message: "Unable to save your review right now. Please try again later.",
    });
  } finally {
    if (lockAcquired) {
      try {
        lock.releaseLock();
      } catch (_ignore) {}
    }
  }
}
