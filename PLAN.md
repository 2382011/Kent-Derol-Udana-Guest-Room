# Roadmap — Kent Derol-Udana Guest Room

Based on the interview with the owner, Burken F Sihotang (18 rooms, run with Excel and WhatsApp so far). The goals: stop losing data, make billing and reminders easier, show room availability and prices online, and keep resident communication in one place. Phone-first, low running cost.

## Milestone 1 — Product surface ✅ (done)
- Public site `/`: room types and prices, live room map by floor, what's included, house rules, waitlist form, WhatsApp contact.
- Owner panel `/admin` (mobile bottom nav): Ringkasan, Tagihan, Penghuni, Kamar, Komunikasi.
- All data is stubbed in `src/lib/fixtures.ts` and held in memory by `src/lib/admin-store.tsx`.

## Milestone 2 — Data model & persistence (Netlify Database)
- Drizzle schema in `db/schema.ts`: `rooms`, `room_types`, `residents`, `stays` (check-in/out, billing day), `bills`, `payments`, `announcements`, `tickets`, `waitlist`.
- Seed it from the fixtures, and replace fixture reads with route loaders/server functions.
- Turn store actions (mark paid, post announcement, change complaint status) into server functions.
- This fixes the main pain point: data no longer lives on one laptop.

## Milestone 3 — Owner login
- Netlify Identity login for the owner (plus optional staff roles for security/cleaning).
- Protect `/admin` and every admin server function. Remove the "Mode pratinjau" banner.

## Milestone 4 — Resident lifecycle
- Add/edit residents, check-in and assign a room, move rooms, check-out.
- Prorated refund helper for early check-out (based on the agreement described in the interview).
- Room status switches automatically between filled, vacating soon and available.
- Waitlist: store public form submissions, turn a waitlist entry into a resident.

## Milestone 5 — Billing automation
- A scheduled function creates each resident's bill on their billing day.
- Payment-proof upload (Netlify Blobs) from residents, with an owner approval step.
- Instalment agreements for residents with hardship (note + partial payments).
- Monthly report and CSV/Excel export, so the owner keeps a familiar backup.

## Milestone 6 — Resident portal & communication
- Resident login: see own bills, upload a receipt, submit complaints (water, electricity, cleaning), read announcements.
- Optional automated WhatsApp sending through a provider. Until then, the prefilled `wa.me` links stay.

## Milestone 7 — Polish
- Owner-editable prices, photos and house rules; real WhatsApp number; PWA install for the phone home screen.
