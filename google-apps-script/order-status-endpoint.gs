/**
 * SUGGESTION (Powered by SN Security)
 * Read-Only Live Order Status Lookup — Google Apps Script Web App
 * -------------------------------------------------------------------
 * IMPORTANT SECURITY GUARANTEES:
 * 1. Read-only (`doGet` only). Never updates or modifies any order.
 * 2. Binds directly to the private Google Sheet (`getActiveSpreadsheet()`).
 *    No Spreadsheet ID is exposed or required in frontend code.
 * 3. Never returns PII (no Full Name, Email, Mobile, UTR, Amount, or Subjects).
 * 4. Returns ONLY allowlisted status values for an EXACT Order Reference match.
 * 5. Matches columns dynamically by header name (handles NBSPs & spaces from Google Forms).
 */

var ALLOWED_ORDER_STATUSES = [
  "Submitted",
  "Under Verification",
  "Delivered",
  "Completed",
  "Rejected",
];

var ALLOWED_PAYMENT_STATUSES = [
  "Pending Verification",
  "Verified",
  "Rejected",
];

var ALLOWED_DELIVERY_STATUSES = [
  "Pending",
  "Processing",
  "Delivered",
];

var ORDER_REF_REGEX = /^SUG-[A-Z0-9-]{4,36}$/;

function normalizeHeader_(value) {
  return String(value || "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function normalizeText_(value) {
  return String(value || "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function allowValue_(raw, allowList, fallback) {
  var cleaned = normalizeText_(raw);
  for (var i = 0; i < allowList.length; i++) {
    if (allowList[i].toLowerCase() === cleaned.toLowerCase()) {
      return allowList[i];
    }
  }
  return fallback;
}

function deriveOrderStatus_(paymentStatus, deliveryStatus) {
  if (paymentStatus === "Rejected") return "Rejected";
  if (paymentStatus === "Verified" && deliveryStatus === "Delivered") return "Delivered";
  if (paymentStatus === "Verified") return "Under Verification";
  return "Submitted";
}

function toIsoTimestamp_(value) {
  if (!value) return new Date().toISOString();
  if (value instanceof Date && !isNaN(value.getTime())) {
    return value.toISOString();
  }
  var parsed = new Date(String(value));
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }
  return normalizeText_(value) || new Date().toISOString();
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Locate the Form Responses sheet dynamically without guessing tab names.
 */
function findOrderSheet_(ss) {
  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    var sheet = sheets[i];
    if (sheet.getLastColumn() < 1) continue;
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    for (var j = 0; j < headers.length; j++) {
      if (normalizeHeader_(headers[j]) === "order reference") {
        return { sheet: sheet, headers: headers };
      }
    }
  }
  return null;
}

function findColumnIndex_(headers, candidateNames) {
  for (var c = 0; c < candidateNames.length; c++) {
    var target = candidateNames[c].toLowerCase();
    for (var i = 0; i < headers.length; i++) {
      if (normalizeHeader_(headers[i]) === target) {
        return i;
      }
    }
  }
  return -1;
}

/**
 * Public read-only status endpoint:
 * GET <WEB_APP_URL>?orderRef=SUG-YYYYMMDD-XXXXXX
 */
function doGet(e) {
  try {
    var rawRef = (e && e.parameter && e.parameter.orderRef) ? String(e.parameter.orderRef) : "";
    var orderRef = normalizeText_(rawRef).toUpperCase();

    if (!orderRef || !ORDER_REF_REGEX.test(orderRef)) {
      return jsonResponse({
        found: false,
        error: "INVALID_ORDER_REFERENCE",
      });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var target = findOrderSheet_(ss);
    if (!target) {
      return jsonResponse({
        found: false,
        error: "SERVICE_UNAVAILABLE",
      });
    }

    var sheet = target.sheet;
    var headers = target.headers;
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();

    if (lastRow < 2) {
      return jsonResponse({ found: false, orderReference: orderRef });
    }

    var colOrderRef = findColumnIndex_(headers, ["order reference"]);
    var colPaymentStatus = findColumnIndex_(headers, ["payment status"]);
    var colDeliveryStatus = findColumnIndex_(headers, ["delivery status"]);
    var colLastUpdated = findColumnIndex_(headers, [
      "last updated",
      "order timestamp",
      "timestamp",
    ]);

    if (colOrderRef === -1 || colPaymentStatus === -1 || colDeliveryStatus === -1) {
      return jsonResponse({
        found: false,
        error: "SERVICE_UNAVAILABLE",
      });
    }

    var data = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();

    // Scan from bottom to top so the most recent matching entry is returned
    for (var r = data.length - 1; r >= 0; r--) {
      var row = data[r];
      var rowRef = normalizeText_(row[colOrderRef]).toUpperCase();
      if (rowRef === orderRef) {
        var paymentStatus = allowValue_(
          row[colPaymentStatus],
          ALLOWED_PAYMENT_STATUSES,
          "Pending Verification"
        );
        var deliveryStatus = allowValue_(
          row[colDeliveryStatus],
          ALLOWED_DELIVERY_STATUSES,
          "Pending"
        );
        var orderStatus = deriveOrderStatus_(paymentStatus, deliveryStatus);
        var lastUpdated = colLastUpdated !== -1
          ? toIsoTimestamp_(row[colLastUpdated])
          : new Date().toISOString();

        // STRICT: return status metadata ONLY — never return any customer PII
        return jsonResponse({
          found: true,
          orderReference: orderRef,
          orderStatus: orderStatus,
          paymentStatus: paymentStatus,
          deliveryStatus: deliveryStatus,
          lastUpdated: lastUpdated,
        });
      }
    }

    return jsonResponse({
      found: false,
      orderReference: orderRef,
    });
  } catch (_err) {
    return jsonResponse({
      found: false,
      error: "SERVICE_UNAVAILABLE",
    });
  }
}

/**
 * Optional owner convenience trigger:
 * Automatically updates a "Last Updated" column whenever you manually edit
 * Order Status, Payment Status, or Delivery Status in Google Sheets.
 * (No setup required for basic lookup — create an optional "Last Updated" header.)
 */
function onEdit(e) {
  try {
    if (!e || !e.range) return;
    var sheet = e.range.getSheet();
    var row = e.range.getRow();
    if (row < 2) return;

    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    var editedHeader = normalizeHeader_(headers[e.range.getColumn() - 1]);

    if (
      editedHeader !== "order status" &&
      editedHeader !== "payment status" &&
      editedHeader !== "delivery status"
    ) {
      return;
    }

    var colLastUpdated = findColumnIndex_(headers, ["last updated"]);
    if (colLastUpdated !== -1) {
      sheet.getRange(row, colLastUpdated + 1).setValue(new Date().toISOString());
    }
  } catch (_err) {
    // Ignore trigger errors silently to never block owner sheet edits
  }
}
