# Monogram — Executive Digital Business Card

Create, customize, share, and install a sleek digital business card with **bilingual Arabic (RTL) / English (LTR)** support, stateless **`#c=` URL sharing**, **Card-Only Home Screen PWA** install for iOS and Android, **one-tap vCard (`.vcf`) download**, **QR codes**, and **3D gyroscope parallax tilt**.

---

## Features

- **Bilingual Arabic (RTL) & English (LTR)** — Full interface and card direction switching with dedicated Arabic (`IBM Plex Sans Arabic`) and Latin (`Inter`, `Plus Jakarta Sans`, `JetBrains Mono`) typography.
- **Stateless `#c=` URL Sharing** — Cards are compressed client-side with `lz-string` into URL-safe `#c=` hash fragments. No database or user account is required to share or open a card.
- **Card-Only Home Screen App (iOS & Android PWA)** — Install directly to the Home Screen on both **Android** (native Chromium install prompt + manual menu fallback) and **iOS** (Safari **Share → Add to Home Screen** guidance, with a copy-link warning in non-Safari iOS browsers). Launching the installed app opens straight into the user's card in minimal mode rather than the builder, backed by the `#c=` launch payload and persisted local state.
- **Card-Only / Minimal Presentation Mode** — Clean public presentation showing only the person's identity, contact/social actions, and compact QR strip without builder chrome or clutter, plus a discreet floating control pill to return to full view, toggle motion, or switch language.
- **Independent Page Background & Auto-Contrast** — Pick any outer page background color independently of the card theme (persisted in active state, local drafts, and `#c=` URLs). Helper labels, borders, buttons, and the sticky bar automatically adjust for WCAG-safe contrast.
- **14 Card Themes + Custom 3-Color Triad** — Choose from curated executive presets or customize **Primary**, **Secondary**, and **Accent** colors with live contrast adaptation.
- **3D Physical Tilt (Gyroscope Parallax)** — Subtle hardware-accelerated 3D tilt and specular sheen driven by `DeviceOrientationEvent` (`beta` / `gamma`) with baseline calibration and explicit iOS `requestPermission()` trigger on tap, smooth pointer/hover fallback on desktop, automatic `prefers-reduced-motion` support, and a persisted on/off toggle.
- **One-Tap vCard & QR Code** — Download `.vcf` contacts (including embedded photo) or show/download a QR code for either the shareable card URL or a direct vCard payload.
- **Portrait Cropper & Company Logo** — Client-side image cropping, zoom, and circular or rounded-square framing.
- **Local Drafts** — Save, reload, and delete up to 20 drafts in `localStorage` with automatic active-card saving.
- **Apple & Google Wallet Ready (Optional)** — Includes Vercel serverless signers at `/api/wallet/apple` and `/api/wallet/google` plus JSON payload preview/export when signing secrets are not configured.

---

## Tech Stack

- **React 19** + **TypeScript 5.8**
- **Vite 6** + **Tailwind CSS 4**
- **`lucide-react`**, **`lz-string`**, **`qrcode`**
- **PWA**: Web App Manifest (`public/manifest.webmanifest` + dynamic per-card Blob manifest), Service Worker (`public/sw.js`), static PNG icons (`public/icons/`)
- **Optional Serverless API**: `passkit-generator` for Apple `.pkpass` signing & Google Wallet JWT issuing on Vercel

---

## Project Structure

```text
├── api/wallet/
│   ├── apple.ts            # Optional Apple Wallet (.pkpass) signer
│   └── google.ts           # Optional Google Wallet JWT signer
├── public/
│   ├── icon.svg
│   ├── icons/              # PWA & Apple Touch PNG icons
│   ├── manifest.webmanifest
│   └── sw.js               # Lightweight offline shell service worker
├── src/
│   ├── components/         # Builder form, card pass, public view, modals
│   ├── hooks/
│   │   └── useCardTilt.ts  # Gyroscope + pointer 3D tilt hook
│   ├── lib/                # Colors, themes, i18n, PWA, share, storage, vCard, wallet
│   ├── types/card.ts       # Shared card types
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── vercel.json             # SPA rewrite preserving /api/* and static files
└── vite.config.ts
```

---

## Getting Started

```bash
npm install
npm run dev
```

Build for production (includes TypeScript check via `tsc -b`):

```bash
npm run build
npm run preview
```

---

## Deploying to Vercel

1. Push the repository to GitHub and import it in **Vercel**.
2. Keep the default Vite build settings (`npm run build`, output directory `dist`).
3. `vercel.json` routes non-API paths to `index.html` while keeping `/api/*` and static PWA assets (`/sw.js`, `/manifest.webmanifest`, `/icons/*`) intact.

### Optional: Wallet Signing Environment Variables

The app works completely as a static site without any backend variables. To enable live signed **Apple Wallet** or **Google Wallet** passes, add the variables from `.env.example` in **Vercel Project Settings → Environment Variables**:

- **Apple Wallet (`.pkpass`):**
  - `APPLE_PASS_TYPE_IDENTIFIER`
  - `APPLE_TEAM_IDENTIFIER`
  - `APPLE_WWDR_PEM_BASE64`
  - `APPLE_SIGNER_CERT_PEM_BASE64`
  - `APPLE_SIGNER_KEY_PEM_BASE64`
  - `APPLE_SIGNER_KEY_PASSPHRASE` (optional)
- **Google Wallet:**
  - `GOOGLE_WALLET_ISSUER_ID`
  - `GOOGLE_WALLET_CLASS_SUFFIX`
  - `GOOGLE_WALLET_SERVICE_ACCOUNT_JSON`

---

## نبذة بالعربية (مونوغرام)

تطبيق **مونوغرام** لإنشاء ومشاركة بطاقة أعمال رقمية احترافية يدعم **العربية (RTL)** و**الإنجليزية (LTR)** دون الحاجة لتسجيل حساب أو قاعدة بيانات:

- **مشاركة فورية عبر رابط `#c=`** مضغوط داخل المتصفح مع دعم حفظ **vCard (`.vcf`)** ورموز **QR**.
- **تطبيق مستقل على الشاشة الرئيسية (iOS و Android)** يفتح مباشرة على البطاقة في وضع العرض النظيف (وليس المحرر) مع إرشادات مخصصة لكل نظام.
- **وضع البطاقة فقط (Minimal)** مع اختيار **لون خلفية الصفحة** وتباين تلقائي للنصوص والأزرار، ويُحفظ ضمن المسودات ورابط `#c=`.
- **تأثير إمالة ثلاثي الأبعاد (Gyroscope)** على الجوال مع إذن iOS التفاعلي، وتأثير المؤشر على سطح المكتب، واحترام إعداد تقليل الحركة مع زر تشغيل/إيقاف.
- جاهز للنشر مباشرة على **Vercel** كـ Static Site مع دعم اختياري لتوقيع بطاقات **Apple Wallet** و**Google Wallet**.
