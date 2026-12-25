# Manual Order Verification & Live Status Setup — SUGGESTION (SN Security)

## 1. Deploy the Read-Only Live Status Endpoint (Google Apps Script)

Your Google Sheet stays **completely private (Restricted)** — no Spreadsheet ID, API key, or customer PII is ever exposed to the browser.

1. Open the **private Google Sheet** linked to your Google Form.
2. *(Optional)* Add two extra header columns in Row 1 if you want explicit tracking:
   - `Order Status` (`Submitted`, `Under Verification`, `Completed`, `Rejected`)
   - `Last Updated` (auto-stamped whenever you edit status cells via the built-in `onEdit` trigger)
   - Note: `Order Status` is optional — if absent, the script derives it automatically from `Payment Status` and `Delivery Status`.
3. Inside the Sheet menu, click **Extensions → Apps Script**.
4. Delete the placeholder `Code.gs` code and paste the entire contents of:
   `google-apps-script/order-status-endpoint.gs`
5. Click **Save** (`Ctrl+S`).
6. Click **Deploy → New deployment**.
7. Click the gear icon next to *Select type* → choose **Web app**.
8. Configure exactly:
   - **Description:** `SUGGESTION Order Status Lookup (Read-Only)`
   - **Execute as:** `Me` (your Google account that owns the Sheet)
   - **Who has access:** `Anyone` *(required so students' browsers can query status; only non-PII allowlisted status fields for an exact matching `Order Reference` are ever returned)*
9. Click **Deploy**, authorize the script when prompted, and copy the resulting **Web app URL** (`https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec`).
10. Add it to `.env.local` (and **Vercel → Project Settings → Environment Variables**):

```bash
NEXT_PUBLIC_ORDER_STATUS_ENDPOINT=https://script.google.com/macros/s/<YOUR_REAL_DEPLOYMENT_ID>/exec
```

11. Restart `npm run dev` (or redeploy on Vercel).

### Verify Before Going Live

Open this URL in your browser (replacing `<YOUR_REAL_DEPLOYMENT_ID>` with the real deployed ID and using your existing order reference):

```text
https://script.google.com/macros/s/<YOUR_REAL_DEPLOYMENT_ID>/exec?orderRef=SUG-TEST-CONN01
```

Expected JSON response (zero personal data returned):

```json
{
  "found": true,
  "orderReference": "SUG-TEST-CONN01",
  "orderStatus": "Completed",
  "paymentStatus": "Verified",
  "deliveryStatus": "Delivered",
  "lastUpdated": "2026-12-25T11:20:00.000Z"
}
```

Then open `/order-confirmation` after an order submission (or click **Refresh Status**) — it will fetch live updates immediately and auto-refresh every 30 seconds while the tab is open.

---

## 2. Google Sheets Status Columns & Dropdown Rules

Configure **Data → Data validation → Dropdown** on the status columns:

| Column | Accepted Values | Initial Value (from Form) |
|---|---|---|
| **Order Status** *(optional)* | `Submitted`, `Under Verification`, `Completed`, `Rejected` | `Submitted` |
| **Payment Status** (`entry.1308928250`) | `Pending Verification`, `Verified`, `Rejected` | `Pending Verification` |
| **Delivery Status** (`entry.2016253881`) | `Pending`, `Processing`, `Delivered` | `Pending` |
| **Admin Notes** *(optional)* | Free text | *(blank)* |

## 3. Exact 6-Step Owner Workflow

1. Search the Sheet by **Order Reference**.
2. Confirm actual UPI credit in your bank/UPI app for the exact amount (`₹29` / `₹150`).
3. Set **Payment Status** → `Verified` (or `Rejected`).
4. Only when `Payment Status === Verified`, set **Delivery Status** → `Processing`.
5. Send the exact PDF(s) matching **Paper Code(s)** manually via Email or WhatsApp.
6. Only after successful dispatch, set **Delivery Status** → `Delivered` (and **Order Status** → `Completed`).
