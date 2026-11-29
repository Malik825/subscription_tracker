# AGENTS.md

Guidance for AI coding agents and contributors working in the **Subscription Tracker** (`SmartAuraTracker` / `SubTrack`) repository.

---

## 1. Project Overview

Full-stack subscription management platform combining recurring payment tracking, automated renewal/trial reminders, family sharing & cost splitting, an AI subscription assistant, and OCR receipt scanning.

- **Frontend (`aura-tracker-pro/`)**: React 18, TypeScript, Vite 5, Tailwind CSS, shadcn/ui, Redux Toolkit + RTK Query, TanStack Query, React Router v6, React Hook Form + Zod, Recharts. Deployed on Vercel (`vercel.json` SPA rewrites).
- **Backend (`backend/`)**: Node.js (ESM `"type": "module"`), Express 5, MongoDB + Mongoose 9, JWT (HttpOnly cookies), Stripe & Paystack billing, Resend & Nodemailer emails, Groq SDK (AI chat/insights), Tesseract.js (receipt OCR), Upstash QStash Workflow + `node-cron` reminders, `express-rate-limit`. Deployed on Render.
- **Shared Services (`services/`)**: `services/notification.service.js` — notification creation/cleanup service imported by backend controllers and schedulers.

---

## 2. Repository Structure

```text
subscription_tracker/
├── .github/workflows/ci-cd.yml   # CI: audit, frontend lint, frontend build, branch-check
├── WORKFLOW.md                   # Git branching workflow (feature/* -> dev -> main)
├── aura-tracker-pro/             # Frontend Vite + React + TS app
│   ├── src/
│   │   ├── api/                  # RTK Query slices + api.config.ts
│   │   ├── components/           # Shared components, ai/, and ui/ (shadcn/ui)
│   │   ├── features/auth/        # Redux slices (authSlice, notificationSoundSlice)
│   │   ├── hooks/                # useAuth, useSubscriptions, useProFeature, voice/haptic hooks
│   │   ├── layouts/              # DashboardLayout.tsx (protected route wrapper)
│   │   ├── lib/                  # axios.ts, queryClient.ts, utils.ts, voice/haptic/sound utils
│   │   ├── pages/                # Route pages + pages/Auth/ (VerifyEmail, ForgotPassword, ResetPassword)
│   │   ├── schemas/              # Zod validation schemas (auth.ts, subscriptionSchema.ts)
│   │   ├── theme/                # ThemeProvider (default: dark, storageKey: subtrack-theme)
│   │   ├── App.tsx               # Route definitions & lazy-loaded pages
│   │   ├── main.tsx              # Providers (QueryClient, Redux, Theme, Tooltip, Toasters)
│   │   └── store.ts              # Redux store + RTK Query middlewares
│   ├── tailwind.config.ts
│   └── vite.config.ts            # Dev port 8080, proxies /api -> http://localhost:5500
├── backend/                      # Express 5 API server
│   ├── config/                   # env.js, rateLimiter.js, nodemailer.js, upsatsh.js
│   ├── controllers/              # auth, user, subscription, payment, paymentTracking, ai, notifications, settings, sharingGroup, workflow
│   ├── database/mongodb.js       # Mongoose connection
│   ├── middlewares/              # auth.middleware.js, requirePro.middleware.js, error.middleware.js, validateSettings.middleware.js
│   ├── models/                   # User, Subscription, Payment, Notification, Settings, SharingGroup
│   ├── routes/                   # Mounted under /api/v1/* in server.js
│   ├── utils/                    # ApiError, apiResponse, asyncHandler, aiHelper, email templates/senders, crons/schedulers
│   └── server.js                 # Express app entrypoint
└── services/
    └── notification.service.js   # In-app notification helper service
```

---

## 3. Setup, Commands & Environment

### Development Commands

**Frontend (`aura-tracker-pro/`):**
```bash
cd aura-tracker-pro
npm install
npm run dev      # Vite dev server on http://localhost:8080 (proxies /api -> localhost:5500)
npm run lint     # ESLint (run before committing — enforced in CI)
npm run build    # Production Vite build (terser strips console.log in prod)
```

**Backend (`backend/`):**
```bash
cd backend
npm install
npm run dev      # nodemon server.js
npm start        # node server.js
```

### Environment Variables

> **Security Rule:** NEVER commit `.env*` files, API keys, database URIs, webhook secrets, or JWT secrets to git or documentation.

- **Backend** loads `backend/.env.${NODE_ENV || "development"}.local` (via `backend/config/env.js`). Required/supported variable names:
  - Core: `PORT` (default dev proxy expects `5500`), `NODE_ENV`, `DB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL`, `SERVER_URL`
  - Billing: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRO_PRICE_ID`, `PAYSTACK_SECRET_KEY`, `PAYSTACK_PLAN_CODE`
  - Email & AI: `RESEND_API_KEY`, `GROQ_API_KEY`
  - Workflows & Security: `QSTASH_URL`, `QSTASH_TOKEN`, `QSTASH_CURRENT_SIGNING_KEY`, `QSTASH_NEXT_SIGNING_KEY`, `QSTASH_WORKFLOW_URL`, `ARCJET_ENV`, `ARCJET_KEY`
- **Frontend** (`aura-tracker-pro/.env.local`):
  - `VITE_API_URL` (optional in dev; RTK Query defaults to `/api/v1` via Vite proxy, Axios defaults to `http://localhost:5500/api/v1`).

---

## 4. Architecture & Coding Conventions

### Frontend Conventions
- **Path alias**: Always use `@/` for imports inside `aura-tracker-pro/src/` (configured in `vite.config.ts` and `tsconfig.json`).
- **Styling & Design System**:
  - Tailwind CSS with CSS custom properties in `src/index.css` (`--background`, `--foreground`, `--primary` teal `173 80% 40%/50%`, `--glow-secondary` violet, `--glow-tertiary` magenta, `--success`, `--warning`, `--destructive`).
  - Font family: `Poppins`.
  - Utility classes in `src/index.css`: `.glass`, `.glass-hover`, `.glass-premium`, `.glow-primary`, `.glow-accent`, `.gradient-text`, `.aura-bg`, `.stat-card`.
  - Theme defaults to `dark` (`ThemeProvider`), and all UI must look polished in both light and dark modes.
- **UI Primitives**: Use existing shadcn/ui components in `src/components/ui/` and icons from `lucide-react`.
- **State & Data Fetching**:
  - Primary server-state layer is **RTK Query** (`src/api/*.ts`, wired in `src/store.ts`). Prefer RTK Query over raw `src/lib/axios.ts` for new endpoints so cache invalidation stays consistent.
  - `useAuth()` (`src/hooks/useAuth.ts`) reads from `authApi`'s `useCheckAuthQuery` cache. Prefer `useAuth()` over reading `state.auth` directly.
  - Polling intervals are centralized in `src/api/api.config.ts` and automatically disabled in dev mode to avoid hitting rate limits.
- **Forms & Validation**: Use `react-hook-form` + `zod` (`@hookform/resolvers/zod`), keeping schemas in `src/schemas/` aligned with backend Mongoose validation rules.
- **Auth Flow**:
  - Cookie-based JWT (`credentials: "include"` / `withCredentials: true`).
  - Public routes: `/`, `/auth`, `/verify-email`, `/forgot-password`, `/reset-password`.
  - Protected routes: Nested under `<DashboardLayout />` in `src/App.tsx`.

### Backend Conventions
- **ESM only**: All files use `import`/`export` with explicit `.js` file extensions on relative imports.
- **API Prefix**: All routes are mounted under `/api/v1/` (`auth`, `users`, `subscriptions`, `workflow`, `payments`, `ai`, `notifications`, `settings`, `sharing-groups`, `payment-tracking`).
- **Response Shape**: Standard JSON envelope `{ success: boolean, message?: string, data?: ... }`. Errors flow to `middlewares/error.middleware.js`.
- **Auth & Plans**:
  - `authMiddleware` checks `Authorization: Bearer <token>` first, then `req.cookies.token`.
  - User plans are `"free"` or `"pro"` (`models/user.model.js`); pro-only routes use `middlewares/requirePro.middleware.js`.
  - Email verification is enforced on login (`isVerified: true`). Password reset uses a 6-digit OTP expiring in 15 minutes.
- **Rate Limiting**: Configured in `config/rateLimiter.js` (`default`, `auth`, `authenticated`, `ai`, `webhook`, `email`).

---

## 5. Git & CI/CD Workflow

- Follow `WORKFLOW.md`: branch off `dev` (`feature/*` or `fix/*`), open PRs to `dev`, then merge `dev` -> `main`.
- Avoid direct pushes to `main` (`.github/workflows/ci-cd.yml` has a `branch-check` job that fails on direct pushes to `main`).
- Before finishing any frontend change, verify:
  1. `npm run lint` passes in `aura-tracker-pro/`
  2. `npm run build` succeeds cleanly in `aura-tracker-pro/`

---

## 6. Known Issues & Technical Debt to Keep in Mind

When touching related areas, watch for (or fix) these existing issues:

1. **Duplicate Toaster**: `<Toaster />` is mounted in both `src/main.tsx` and `src/App.tsx`.
2. **Auth Slice vs. Email Verification**: `authSlice.ts` sets `isAuthenticated = true` on `register.matchFulfilled`, even though backend `registerUser` requires email verification before issuing an auth cookie.
3. **Username Length Mismatch**: Frontend `registerSchema` allows `min(2)` chars while backend `user.model.js` enforces `minLength: 3`.
4. **Navbar vs. `useAuth`**: `Navbar.tsx` reads `state.auth.user` from Redux instead of `useAuth()`.
5. **Express `trust proxy` & Webhook Routing (`backend/server.js`)**:
   - Production branch logs `"Trust proxy enabled"` without calling `app.set("trust proxy", 1)`.
   - Webhook `express.raw()` mounts `paymentRouter` at `/api/v1/payments/stripe/webhook` while `paymentRouter` itself defines `/stripe/webhook`, causing requests to fall through past `express.json()`.
6. **Stray / Misplaced Files**: `backend/config/api.config.ts` (duplicate of frontend config), `aura-tracker-pro/vite.config.ts.timestamp-*.mjs`, `backend/models/index.html`, and typoed `backend/config/upsatsh.js`.
7. **Brand Naming Consistency**: Canonical brand name is **SmartAuraTracker** (`smartauratracker.com`). Use it consistently across all pages, metadata, and emails.
