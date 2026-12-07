import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { CalendarDays, LogOut, MessageCircle, Phone, Search, StickyNote } from 'lucide-react'
import { Avatar, BillBadge, PageTitle } from '@/components/admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useAdmin } from '@/lib/admin-store'
import { RESIDENTS, type Resident } from '@/lib/fixtures'
import {
  billState,
  formatDate,
  formatPeriod,
  formatRupiah,
  roomOf,
  roomTypeOf,
  stayLength,
  waLink,
} from '@/lib/format'

export const Route = createFileRoute('/admin/penghuni')({
  component: Residents,
})

function Residents() {
  const { bills } = useAdmin()
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<Resident | null>(null)

  const list = RESIDENTS.filter((r) => {
    const s = q.toLowerCase()
    return !s || r.name.toLowerCase().includes(s) || r.roomId.includes(s) || r.study.toLowerCase().includes(s)
  }).sort((a, b) => a.roomId.localeCompare(b.roomId))

  const owing = (r: Resident) => bills.filter((b) => b.residentId === r.id && billState(b).state === 'terlambat')

  return (
    <>
      <PageTitle title="Penghuni" subtitle={`${RESIDENTS.length} penghuni aktif`} />

      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, kamar, atau jurusan" className="bg-card pl-9" aria-label="Cari penghuni" />
      </div>

      {list.length === 0 ? (
        <p className="rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground">Tidak ada penghuni yang cocok.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((r) => {
            const late = owing(r)
            return (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => setSelected(r)}
                  className="flex w-full items-center gap-3 rounded-xl border bg-card p-4 text-left shadow-xs outline-none transition-shadow hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none"
                >
                  <Avatar name={r.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{r.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {r.study} · {stayLength(r)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg font-semibold leading-none">{r.roomId}</p>
                    {late.length > 0 ? (
                      <span className="text-[11px] font-semibold text-destructive">{late.length} bln telat</span>
                    ) : r.plannedOut ? (
                      <span className="text-[11px] font-semibold text-[oklch(0.5_0.1_70)]">Akan keluar</span>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">Tgl {Number(r.checkIn.slice(8))}</span>
                    )}
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {selected && <ResidentDetail r={selected} />}
        </SheetContent>
      </Sheet>
    </>
  )
}

function ResidentDetail({ r }: { r: Resident }) {
  const { bills } = useAdmin()
  const room = roomOf(r.roomId)
  const history = bills.filter((b) => b.residentId === r.id).sort((a, b) => b.period.localeCompare(a.period))
  const owed = history.filter((b) => b.status === 'belum').reduce((s, b) => s + b.amount, 0)

  return (
    <>
      <SheetHeader>
        <div className="flex items-center gap-3">
          <Avatar name={r.name} className="size-12" />
          <div>
            <SheetTitle className="font-display text-xl">{r.name}</SheetTitle>
            <SheetDescription>
              Kamar {room.number} · {roomTypeOf(room.type).name}
            </SheetDescription>
          </div>
        </div>
      </SheetHeader>

      <div className="space-y-6 px-4 pb-8">
        <div className="flex gap-2">
          <Button asChild className="flex-1">
            <a href={waLink(r.phone, `Halo ${r.name.split(' ')[0]}, `)} target="_blank" rel="noreferrer">
              <MessageCircle /> WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <a href={`tel:+${r.phone}`}>
              <Phone /> Telepon
            </a>
          </Button>
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <Info icon={CalendarDays} label="Tanggal masuk" value={formatDate(r.checkIn)} />
          <Info label="Lama tinggal" value={stayLength(r)} />
          <Info label="Tagihan tiap tanggal" value={String(Number(r.checkIn.slice(8)))} />
          <Info label="Sewa / bulan" value={formatRupiah(room.price)} />
          <Info label="Jurusan" value={r.study} />
          <Info label="Tunggakan" value={owed ? formatRupiah(owed) : '—'} danger={!!owed} />
        </dl>

        {r.plannedOut && (
          <div className="flex gap-3 rounded-lg border border-warning bg-warning/15 p-3 text-sm">
            <LogOut className="size-4 shrink-0" />
            Rencana keluar {formatDate(r.plannedOut, { day: 'numeric', month: 'long', year: 'numeric' })}. Kamar bisa ditawarkan ke daftar tunggu.
          </div>
        )}
        {r.note && (
          <div className="flex gap-3 rounded-lg bg-secondary p-3 text-sm">
            <StickyNote className="size-4 shrink-0 text-accent" />
            {r.note}
          </div>
        )}

        <div>
          <h3 className="mb-2 font-sans text-sm font-semibold">Riwayat pembayaran</h3>
          <ul className="divide-y rounded-lg border">
            {history.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                <div>
                  <p className="font-medium">{formatPeriod(b.period)}</p>
                  <p className="text-xs text-muted-foreground">
                    {b.paidAt ? `${formatDate(b.paidAt, { day: 'numeric', month: 'short' })} · ${b.method}` : `Jatuh tempo ${formatDate(b.dueDate, { day: 'numeric', month: 'short' })}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="tabular-nums">{formatRupiah(b.amount)}</p>
                  <BillBadge bill={b} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}

function Info({
  label,
  value,
  danger,
}: {
  icon?: React.ComponentType<{ className?: string }>
  label: string
  value: string
  danger?: boolean
}) {
  return (
    <div className="rounded-lg border p-3">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className={`mt-0.5 font-medium ${danger ? 'text-destructive' : ''}`}>{value}</dd>
    </div>
  )
}
