# SUGGESTION — POWERED BY SN SECURITY

> **SMARTER PREPARATION. BETTER RESULTS.**
>
> Futuristic 3D e-commerce web platform for MAKAUT B.Tech examination suggestions, built with Next.js App Router, TypeScript, Tailwind CSS, Three.js / React Three Fiber, GSAP, Framer Motion, and frontend-first Google Forms / Sheets order collection.

---

## Strict Architecture Compliance

- **Included:** Next.js App Router, React, TypeScript, Tailwind CSS, Three.js, React Three Fiber, `@react-three/drei`, GSAP + ScrollTrigger, Framer Motion, `localStorage` cart persistence, Vercel-ready config, Google Forms / Google Sheets central config.
- **Excluded (as required):** No Supabase, Firebase, MongoDB, MySQL, PostgreSQL, Express.js backend, separate Node.js server, Razorpay, or any payment gateway.

### Important Security & Backend Limitations

Google Forms and browser `localStorage` are **not** a secure transactional backend:

- They do **not** provide secure customer accounts or protected admin authentication.
- They do **not** support cross-device order history or order tracking.
- They do **not** provide automatic payment verification.
- Direct browser submission to Google Forms uses `mode: "no-cors"`, which produces an opaque browser response (`status: 0`). The client cannot inspect Google Forms HTTP validation codes directly. See **Owner-Approved Alternative** below if strict server-verified delivery receipts are required.
- **Never** store paid suggestion PDFs inside `public/`. Any file inside Next.js's `public/` directory is downloadable via a public URL without payment verification.

---

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Useful scripts:

```bash
npm run typecheck    # TypeScript strict check
npm run lint         # ESLint check
npm run build        # Production Next.js build
npm run test:core    # Unit tests for catalog, pricing, cart, validation, Google Forms guard
```

---

## Environment Variables & Asset Checklist

Copy `.env.example` to `.env.local` (and mirror them in Vercel Project Settings → Environment Variables):

### 1. Personal UPI Payment (No Payment Gateway)

- `NEXT_PUBLIC_UPI_ID` — your real UPI ID (e.g., `yourname@bank`).
- `NEXT_PUBLIC_UPI_PAYEE_NAME` — exact payee display name.
- `NEXT_PUBLIC_UPI_QR_IMAGE` — path under `public/`, e.g., `/assets/images/upi-qr.png`.

Leave blank to show honest placeholders without displaying a fake scannable QR code.

### 2. Customer Support Contacts

- `NEXT_PUBLIC_SUPPORT_EMAIL`
- `NEXT_PUBLIC_SUPPORT_WHATSAPP`
- `NEXT_PUBLIC_SUPPORT_TELEGRAM`

### 3. Google Forms & Google Sheets Setup

1. Create a Google Form with **Short Answer** / **Dropdown** fields matching all 12 required entries:
   - Full Name
   - Semester
   - Academic Year
   - Mobile Number
   - Email
   - Department
   - Order Reference
   - Product Type
   - Selected Subjects
   - Paper Codes
   - Total Amount
   - UTR / Transaction Reference
2. Link the Form's **Responses** tab to a Google Sheet with these columns:

| Column | Information |
|---|---|
| A | Timestamp |
| B | Order Reference |
| C | Customer Name |
| D | Mobile Number |
| E | Email |
| F | Department |
| G | Semester |
| H | Academic Year |
| I | Product Type |
| J | Selected Subjects |
| K | Paper Codes |
| L | Amount |
| M | UTR |
| N | Payment Status |
| O | Delivery Status |
| P | Admin Notes |

3. Extract the real **Form ID** from `https://docs.google.com/forms/d/e/<FORM_ID>/viewform`.
4. Use **Get pre-filled link** inside Google Forms to extract each real `entry.<digits>` field ID.
5. Paste them into `.env.local` and Vercel Environment Variables matching `src/config/google-forms.ts`:
   - `NEXT_PUBLIC_GOOGLE_FORM_ID`
   - `NEXT_PUBLIC_GF_ENTRY_FULL_NAME`
   - `NEXT_PUBLIC_GF_ENTRY_SEMESTER`
   - `NEXT_PUBLIC_GF_ENTRY_ACADEMIC_YEAR`
   - `NEXT_PUBLIC_GF_ENTRY_MOBILE`
   - `NEXT_PUBLIC_GF_ENTRY_EMAIL`
   - `NEXT_PUBLIC_GF_ENTRY_DEPARTMENT`
   - `NEXT_PUBLIC_GF_ENTRY_ORDER_REFERENCE`
   - `NEXT_PUBLIC_GF_ENTRY_PRODUCT_TYPE`
   - `NEXT_PUBLIC_GF_ENTRY_SELECTED_SUBJECTS`
   - `NEXT_PUBLIC_GF_ENTRY_PAPER_CODES`
   - `NEXT_PUBLIC_GF_ENTRY_TOTAL_AMOUNT`
   - `NEXT_PUBLIC_GF_ENTRY_UTR`
6. **Verify end-to-end** with a real test submission and confirm a row appears in your Google Sheet. Do not trust `no-cors` submission without inspecting the sheet.

#### Owner-Approved Alternative if Browser `no-cors` Is Too Opaque

If you need verifiable HTTP 200 JSON responses confirming Google Sheets actually stored the order, deploy a small **Google Apps Script Web App** bound to your Google Sheet (returning JSON + CORS headers) and approve switching `submitOrderToGoogleForms()` to POST to that endpoint.

### 4. Publishing Real PDFs

All 12 initial subjects in `src/data/subjects.ts` default to `isPublished: false`:

- Keep real PDF files in **private storage** (never inside `public/`).
- Once a subject's PDF is ready for manual Email/WhatsApp delivery, set `isPublished: true` for that subject inside `src/data/subjects.ts`.
- Complete Semester Packages automatically flip from `Complete Package Coming Soon` to `Suggestions Available` **only** when every subject in that domain+semester has `isPublished: true`.

---

## Pricing Integrity

- Individual Subject Suggestion: **₹29**
- Complete Semester Package: **₹150**
- Actual package comparison:
  - **CSE (Regular Computer Science) Semester 7** (4 subjects × ₹29 = ₹116 vs ₹150 package): **₹34 more expensive than buying individually** — transparently disclosed on the UI (no invented discount!).
  - **CSE-CS Semester 7** (4 subjects × ₹29 = ₹116 vs ₹150 package): **₹34 more expensive than buying individually** — transparently disclosed on the UI (no invented discount!).
  - **CSE-AI Semester 7** (4 subjects × ₹29 = ₹116 vs ₹150 package): **₹34 more expensive than buying individually** — transparently disclosed on the UI (no invented discount!).

---

## Vercel Deployment

1. Push this repository to GitHub / GitLab / Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Framework preset is automatically detected as **Next.js**.
4. Add your real environment variables from `.env.example`.
5. Click **Deploy**.
6. Test live navigation, mobile responsiveness, cart persistence, checkout validation, and a real Google Forms → Google Sheets test order.
