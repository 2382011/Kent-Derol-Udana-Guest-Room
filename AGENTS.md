# AGENTS.md

Kent Derol-Udana Guest Room: a public site and owner panel for an 18-room student boarding house. **Read `PLAN.md` first** and continue from the next unfinished milestone. Milestone 1 (UI with stubbed data) is complete.

## Stack
TanStack Start + React 19, TanStack Router (file routes), Tailwind CSS 4 with theme variables in `src/styles.css`, shadcn/ui in `src/components/ui`, sonner toasts, lucide icons. Netlify deploy via `@netlify/vite-plugin-tanstack-start`.

## Layout
```
src/
  lib/
    fixtures.ts      # ALL stub data + domain types (rooms, residents, bills, tickets, announcements, waitlist). Swap for DB in Milestone 2.
    admin-store.tsx  # React context holding mutable admin state (markPaid, setTicketStatus, addAnnouncement).
    format.ts        # Rupiah/date formatting, bill state (lunas/terlambat/jatuh-tempo/mendatang), WhatsApp link + reminder text, Image CDN helper.
  components/
    room-map.tsx     # Floor-by-floor room grid, used on public page and /admin/kamar.
    admin.tsx        # BillRow (+ mark-paid dialog), BillBadge, Avatar, StatCard, PageTitle.
  routes/
    index.tsx            # Public landing page (Indonesian copy).
    admin.tsx            # Owner panel layout: sidebar (desktop), bottom nav (mobile), AdminStoreProvider.
    admin.index.tsx      # Ringkasan dashboard
    admin.tagihan.tsx    # Bills
    admin.penghuni.tsx   # Residents + detail sheet
    admin.kamar.tsx      # Rooms + occupant/waitlist sheet
    admin.komunikasi.tsx # Announcements (WA Group) + complaints
public/img/          # AI-generated photos; always reference them through cdn() (Netlify Image CDN).
```

## Conventions & decisions
- UI copy is in **Bahasa Indonesia**. Code identifiers are in English, and domain enums use the Indonesian terms (`lunas`, `terisi`, `segera-kosong`).
- Design for phones first: the owner said he'll use it on his phone. The admin uses a bottom nav below `md`.
- "Today" in the stub data is fixed (`TODAY` in fixtures) so the demo stays consistent. Replace it with the real date once data is live.
- Dates are formatted with `timeZone: 'Asia/Jakarta'` to avoid SSR/client hydration mismatches.
- Billing is anchored to each resident's check-in day of the month (from the interview). The due day is capped at 28.
- WhatsApp is the existing channel, so reminders, replies and announcements open prefilled `wa.me` links instead of sending automatically.
- `KOS.whatsapp` in fixtures is a placeholder number and must be replaced with the owner's real number.
- `/admin` is currently unprotected (preview banner shown). Milestone 3 adds Netlify Identity.
- Persistence must use Netlify Database (Drizzle, `db/schema.ts`). Keep the type shapes in `fixtures.ts` as the starting model.
