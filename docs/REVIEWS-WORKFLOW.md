# Student Reviews — Native Submission & Admin Approval Workflow

## 1. Architecture Overview
- **Frontend (`SuggestionHub`)**:
  - Displays **only** genuine, admin-approved reviews returned by the live Google Apps Script API (no demo/mock reviews exist in the codebase).
  - Clicking **Write a Review** opens the native modal ([ReviewSubmissionModal.tsx](../src/components/reviews/ReviewSubmissionModal.tsx)) — no redirect to Google Forms.
  - Submits to the **same-origin Vercel serverless proxy** ([`/api/reviews`](../src/app/api/reviews/route.ts)), which forwards server-to-server to Google Apps Script (eliminating browser CORS/redirect restrictions without `mode: "no-cors"`). Set `REVIEWS_APPS_SCRIPT_URL` in Vercel/server environment variables to override the default endpoint.
  - Live approved reviews auto-refresh every **20 seconds** (when the tab is visible), on tab/window focus, and when scrolling into the reviews section.
- **Backend (Existing Google Apps Script + Existing Google Sheet)**:
  - Script file: [student-reviews-endpoint.gs](../google-apps-script/student-reviews-endpoint.gs)
  - Existing Spreadsheet ID: `11SBYUFNKHSAbZJpSJFfNyJHDbGe5FxuKKAjqtbXPtXQ` (kept strictly inside the private `.gs` script — never bundled in frontend code).

## 2. Exact Google Sheet Columns (A–K)
| Column | Header | Written by Website? | Exposed Publicly? |
|---|---|---|---|
| A | Timestamp | Set server-side | No |
| B | Student Full Name | Yes (validated 2–80 chars) | Yes |
| C | Department | Yes (`CSE` / `CSE-AI` / `CSE-CS`) | Yes |
| D | Semester | Yes (`1st`–`8th`) | Yes |
| E | Overall Rating | Yes (integer `1`–`5`) | Yes |
| F | Your Review | Yes (validated 10–600 chars) | Yes |
| G | Order Reference (Optional) | Yes (optional, alphanumeric + hyphens) | **No** |
| H | Permission to Display Review | Forced affirmative after consent check | **No** |
| I | Approval Status | **Always forced to `Pending`** | **No** |
| J | Avatar ID | Assigned server-side (`avatar-01`..`avatar-08`) | Yes |
| K | Admin Notes | **Always forced to `""`** | **No** |

## 3. Required Deployment Steps (Update Existing Apps Script)
1. Open the existing Google Sheet (`11SBYUFNKHSAbZJpSJFfNyJHDbGe5FxuKKAjqtbXPtXQ`).
2. Go to **Extensions → Apps Script**.
3. Replace the existing code with the full contents of [google-apps-script/student-reviews-endpoint.gs](../google-apps-script/student-reviews-endpoint.gs).
4. Click **Save** (`Ctrl+S`).
5. Click **Deploy → Manage deployments**.
6. Click the **Edit (pencil)** icon on the **existing** Web App deployment (`AKfycbzilo0gWcC2UwRSAr2wd1oF3bxdMoHEBD6rkebgepBj6dwYrQCTxe0-5t5YywVWZhMicw`).
   - Do **not** create a "New deployment" (that would change the URL).
7. Under **Version**, choose **New version**.
8. Confirm:
   - **Execute as**: Me
   - **Who has access**: Anyone
9. Click **Deploy** and authorize permissions if prompted.

## 4. Admin Approval Workflow
1. A student submits a review on the website.
2. A new row appears in Google Sheets with Column **I** = `Pending`.
3. While `Pending`, the review is **never** returned by `doGet` or visible on the website.
4. Change Column **I** (`Approval Status`) to:
   - `Approved` → Automatically appears on SuggestionHub within ~20 seconds (or immediately on refresh/tab focus), no website redeployment required.
   - `Rejected` → Remains hidden permanently.
5. Use Column **K** (`Admin Notes`) for private internal notes — it is never read or returned by `doGet`.
