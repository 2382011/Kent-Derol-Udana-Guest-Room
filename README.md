# Kent Derol-Udana Guest Room

A website and phone-friendly management app for Kent Derol-Udana Guest Room, a student boarding house (kos) with 18 rooms near UNAI, run by Burken F Sihotang. It was built from an interview with the owner by UNAI's Faculty of Information Technology.

- **Public site (`/`)**: room types and prices (Standar, KM Dalam, KM Dalam + Water Heater, Deluxe Lantai 3), a live room map, what's included (free electricity, Wi‑Fi, water), house rules, and a waitlist form.
- **Owner panel (`/admin`)**: dashboard, monthly bills with prefilled WhatsApp reminders and "mark paid", residents with payment history, room map with occupants, announcements for the WA Group, and resident complaints.

## Tech
TanStack Start (React 19, TanStack Router), Tailwind CSS 4, shadcn/ui, lucide icons, deployed on Netlify. Images are served through Netlify Image CDN.

## Run locally
```bash
pnpm install
netlify dev        # or: pnpm dev
```

## Status
Milestone 1 (the full product surface, using sample data) is done. All data comes from `src/lib/fixtures.ts`. Changes in the owner panel stay in memory and reset when the page reloads.

Up next (see [PLAN.md](PLAN.md)): Netlify Database persistence, owner login, resident check-in/out, automatic monthly billing and payment-proof uploads, then a resident portal.
