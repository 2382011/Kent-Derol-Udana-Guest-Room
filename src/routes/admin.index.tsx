import { createFileRoute, Link } from '@tanstack/react-router'
import { AlertTriangle, ArrowRight, BedDouble, ClipboardList, Wallet, Wrench } from 'lucide-react'
import { Avatar, BillRow, PageTitle, StatCard } from '@/components/admin'
import { useAdmin } from '@/lib/admin-store'
import { KOS, ROOMS, TODAY } from '@/lib/fixtures'
import { billState, formatDate, formatRupiah, residentOf, roomTypeOf } from '@/lib/format'

export const Route = createFileRoute('/admin/')({
  component: Dashboard,
})

const CURRENT = TODAY.toISOString().slice(0, 7)

function Dashboard() {
  const { bills, tickets, waitlist } = useAdmin()
  const occupied = ROOMS.filter((r) => r.status !== 'kosong').length
  const thisMonth = bills.filter((b) => b.period === CURRENT)
  const received = thisMonth.filter((b) => b.status === 'lunas').reduce((s, b) => s + b.amount, 0)
  const expected = thisMonth.reduce((s, b) => s + b.amount, 0)
  const overdue = bills.filter((b) => billState(b).state === 'terlambat')
  const overdueTotal = overdue.reduce((s, b) => s + b.amount, 0)
  const dueSoon = bills.filter((b) => billState(b).state === 'jatuh-tempo')
  const openTickets = tickets.filter((t) => t.status !== 'selesai')
  const pct = Math.round((received / expected) * 100)

  return (
    <>
      <PageTitle
        title={`Selamat pagi, Pak ${KOS.owner.split(' ').at(-1)}`}
        subtitle={formatDate(TODAY.toISOString(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={BedDouble} label="Hunian" value={`${occupied}/${KOS.totalRooms}`} hint={`${KOS.totalRooms - occupied} kamar kosong`} />
        <StatCard icon={Wallet} label="Diterima Desember" value={formatRupiah(received)} hint={`${pct}% dari ${formatRupiah(expected)}`} />
        <StatCard icon={AlertTriangle} label="Terlambat" value={String(overdue.length)} hint={formatRupiah(overdueTotal)} tone="danger" />
        <StatCard icon={Wrench} label="Keluhan aktif" value={String(openTickets.length)} hint={`${tickets.filter((t) => t.status === 'baru').length} baru`} tone="accent" />
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Pembayaran Desember terkumpul">
        <div className="h-full rounded-full bg-primary transition-all motion-reduce:transition-none" style={{ width: `${pct}%` }} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-xl border bg-card shadow-xs">
          <header className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-sans text-base font-semibold">Perlu ditagih</h2>
            <Link to="/admin/tagihan" className="flex items-center gap-1 text-sm text-primary hover:underline">
              Semua tagihan <ArrowRight className="size-3.5" />
            </Link>
          </header>
          {overdue.length + dueSoon.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">Semua tagihan aman. 🎉</p>
          ) : (
            <ul className="divide-y">
              {[...overdue, ...dueSoon].map((b) => (
                <BillRow key={b.id} bill={b} showPeriod />
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border bg-card shadow-xs">
            <header className="flex items-center justify-between border-b px-4 py-3">
              <h2 className="font-sans text-base font-semibold">Keluhan penghuni</h2>
              <Link to="/admin/komunikasi" className="flex items-center gap-1 text-sm text-primary hover:underline">
                Kelola <ArrowRight className="size-3.5" />
              </Link>
            </header>
            <ul className="divide-y">
              {openTickets.map((t) => {
                const res = residentOf(t.residentId)
                return (
                  <li key={t.id} className="flex gap-3 p-4">
                    <Avatar name={res.name} className="size-8 text-xs" />
                    <div className="min-w-0 text-sm">
                      <p>
                        <span className="font-medium">{t.category}</span>{' '}
                        <span className="text-muted-foreground">· Kamar {res.roomId}</span>
                      </p>
                      <p className="text-muted-foreground">{t.message}</p>
                    </div>
                    <span className={`ml-auto h-fit shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${t.status === 'baru' ? 'bg-accent text-accent-foreground' : 'bg-secondary'}`}>
                      {t.status === 'baru' ? 'Baru' : 'Diproses'}
                    </span>
                  </li>
                )
              })}
              {openTickets.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">Tidak ada keluhan aktif.</li>}
            </ul>
          </section>

          <section className="rounded-xl border bg-card shadow-xs">
            <header className="flex items-center gap-2 border-b px-4 py-3">
              <ClipboardList className="size-4 text-primary" />
              <h2 className="font-sans text-base font-semibold">Daftar tunggu</h2>
              <span className="ml-auto text-xs text-muted-foreground">{waitlist.length} calon penghuni</span>
            </header>
            <ul className="divide-y text-sm">
              {waitlist.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="font-medium">{w.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {roomTypeOf(w.wants).name} · masuk {formatDate(w.moveIn, { month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{formatDate(w.createdAt, { day: 'numeric', month: 'short' })}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  )
}
