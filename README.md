# SkillSwap: Peer Skill Exchange & Time-Credit Platform

A single-page React + TypeScript web application where demo community members exchange 1-on-1 mentoring sessions using reconciled time credits persisted in browser `localStorage`.

**Name:** Sachin Kumar Sharma  
**Roll Number:** `2601030023`

---

## File Structure

```
src/
├── domain/
│   ├── types.ts             # Domain types for members, offers, slots, bookings, ledger
│   ├── seedData.ts          # 5 demo members and 15 offers with relative timestamps
│   └── skillSwapEngine.ts   # Single source of truth for all business rules & persistence
├── components/
│   ├── TopBar.tsx           # 3-zone navigation header & active member switcher
│   ├── WorkspaceStrip.tsx   # Active member status, theme toggle, Reset demo control
│   ├── MarketplaceView.tsx  # Landing hero, search/filter/sort, offer cards, leaderboard
│   ├── SlotPickerModal.tsx  # Slot picker showing open, taken, and past slots
│   ├── WalletView.tsx       # Reconciled balance, ledger table, CSV export
│   ├── MySessionsView.tsx   # List & agenda views, refund policy cancel, 1-time rating
│   ├── MentorDeskView.tsx   # Offer creation, bookings completion, live demo test helpers
│   └── ToastBanner.tsx      # Accessible success/error notifications
├── utils/
│   └── formatters.ts        # Locale-aware date, relative countdown, and input formatters
├── App.tsx                  # Root shell wiring all views to skillSwapEngine
└── index.css                # Tailwind CSS v4 styles & dark-mode custom variant
```

---

## Completed Features

- **Zero-Login Member Switching:** Switch seamlessly in the header between 5 demo members (`Aarav`, `Meera`, `Kabir`, `Sana`, `Dev`), each starting with 10 credits. Selection and all data persist in `localStorage`.
- **Single-Module Business Rules (`src/domain/skillSwapEngine.ts`):** All mutations (`bookSession`, `cancelSession`, `completeSession`, `rateSession`, `createOffer`) live in one module so wallet balance and transaction ledger never diverge.
- **Skill Marketplace:**
  - 15 seeded offers across `Programming`, `Languages`, `Music`, `Design`, and `Academics` with relative slots spanning the next 7 days (including `<2h` slots, near-future slots, and a past slot).
  - Combined live search (title/mentor), category filter, level filter, and cost/rating sort (asc/desc).
  - `"Fully Booked"` badge and disabled action for offers with 0 open future slots; blocks booking own offers.
  - Slot picker modal listing open, taken, and past slots with inline validation feedback.
- **Credit Wallet & Reconciled Ledger:**
  - Live balance strictly computed from `10 + sum(ledger entries)` with a `reconciled ✓` indicator.
  - Full ledger table (`Date`, `Type`, `Booking ID`, `Skill`, `Amount`) + CSV export.
- **Session Booking Validation:** Blocks insufficient credits, taken/past slots, `>= 3` active bookings, overlapping time intervals (`start + duration`), and self-booking. Generates unique `SSW-XXXXXX` IDs.
- **My Sessions (Cancel & One-Time Rating):**
  - Real-time cancellation policy: `>= 2h` before start refunds 100%; `< 2h` before start refunds `Math.floor(cost * 0.5)`; frees the slot and adds a `Refund` ledger entry. Blocks cancelling started, completed, or cancelled sessions.
  - One-time `1–5` star rating after `Completed`, updating offer average rating and count; blocks duplicate ratings.
  - Includes a List / Agenda (calendar) toggle.
- **Mentor Desk & Live Test Helpers:**
  - Validated Create Offer form (title, category, level, 30/60 min, 1–5 credits, multiple future non-duplicate slots with field-level errors).
  - Mentor bookings sorted by start time; `"Mark Completed"` allowed only when `Booked` and `Date.now() >= startTime`, crediting the mentor via an `Earning` ledger entry.
  - **Live Demo Test Helpers** on Mentor Desk (`Add +15s Slot`, `Add +45m Slot (<2h)`, `Seed Started Demo Session`) plus a global `Reset demo` button.
- **Optional Enhancements Included:** Light/Dark mode toggle, Ledger CSV export, Top Mentors Leaderboard, Recommended Offers by booked categories, and My Sessions Agenda view.

---

## AI Tools Used

- Built with Google AI Studio Build coding assistant (Gemini) for TypeScript architecture, domain logic, and responsive Tailwind CSS v4 UI implementation.

---

## Known Issues & Notes

- All data is stored locally in browser `localStorage` (`skillswap_platform_state_v1`). Clearing site data or opening in a fresh incognito session restores the default seeded state.
- Timestamps use the browser's real `Date.now()` clock; the UI refreshes relative countdowns every 5 seconds.

---

## Deploy Steps (Vercel / Netlify / GitHub Pages)

### Local Development
```bash
npm install
npm run dev
```

### Production Build
```bash
npm run build
```
Outputs static production assets to `dist/`.

### Deploy to Vercel
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/new).
3. Framework Preset: **Vite** · Build Command: `npm run build` · Output Directory: `dist`.
4. Click **Deploy**.

### Deploy to Netlify
1. Connect the repository in [Netlify](https://app.netlify.com/).
2. Build Command: `npm run build` · Publish Directory: `dist`.
3. Click **Deploy site**.

### Deploy to GitHub Pages
1. In `vite.config.ts`, set `base: './'` (or `/<repo-name>/`).
2. Run `npm run build` and publish the `dist/` folder using GitHub Actions (`actions/deploy-pages`) or `gh-pages`.
