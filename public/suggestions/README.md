# Public Assets Checklist — SUGGESTION (Powered by SN Security)

Place **non-sensitive, public** brand and site assets here:

- `public/assets/branding/` — SUGGESTION logo, SN Security badge, favicon/OG images.
- `public/assets/images/` — Owner's personal UPI QR image (`upi-qr.png`), preview mockups.
- `public/assets/models/` — Optional optimized GLTF/GLB 3D models (the app currently uses procedural Three.js geometry so zero broken models occur).

## SECURITY WARNING ABOUT `public/suggestions/`

Any file placed inside Next.js's `public/` directory is **publicly accessible via a direct URL** on Vercel.

Do **NOT** store paid suggestion PDFs in `public/suggestions/cse`, `public/suggestions/cse-ai`, or `public/suggestions/cse-cs` if you want to prevent unauthorized downloads before payment verification.

Keep paid PDFs in private owner storage (e.g., private Google Drive / local encrypted archive) and deliver them manually via Email or WhatsApp after verifying actual UPI credit.
