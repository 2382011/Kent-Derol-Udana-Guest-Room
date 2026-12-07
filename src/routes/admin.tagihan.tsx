import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { BillRow, PageTitle } from '@/components/admin'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAdmin } from '@/lib/admin-store'
import { billState, formatPeriod, formatRupiah, residentOf } from '@/lib/format'
import type { Bill } from '@/lib/fixtures'

export const Route = createFileRoute('/admin/tagihan')({
  component: Billing,
})

const order = { terlambat: 0, 'jatuh-tempo': 1, mendatang: 2, lunas: 3 }

function Billing() {
  const { bills } = useAdmin()
  const [q, setQ] = useState('')
  const periods = useMemo(() => [...new Set(bills.map((b) => b.period))].sort().reverse(), [bills])
  const [period, setPeriod] = useState(periods[0])

  const match = (b: Bill) => {
    const r = residentOf(b.residentId)
    const s = q.toLowerCase()
    return !s || r.name.toLowerCase().includes(s) || r.roomId.includes(s)
  }
  const sort = (a: Bill, b: Bill) =>
    order[billState(a).state] - order[billState(b).state] || a.dueDate.localeCompare(b.dueDate)

  const unpaidAll = bills.filter((b) => b.status === 'belum').filter(match).sort(sort)
  const inPeriod = bills.filter((b) => b.period === period)
  const paid = inPeriod.filter((b) => b.status === 'lunas').filter(match).sort((a, b) => (b.paidAt ?? '').localeCompare(a.paidAt ?? ''))
  const all = inPeriod.filter(match).sort(sort)
  const sum = (bs: Bill[]) => bs.reduce((s, b) => s + b.amount, 0)

  return (
    <>
      <PageTitle
        title="Tagihan"
        subtitle="Tagihan dibuat otomatis setiap bulan sesuai tanggal masuk penghuni."
      />

      <div className="mb-4 grid grid-cols-3 gap-3">
        <Summary label="Belum dibayar" value={formatRupiah(sum(bills.filter((b) => b.status === 'belum')))} tone="text-destructive" />
        <Summary label={`Lunas ${formatPeriod(period).split(' ')[0]}`} value={formatRupiah(sum(inPeriod.filter((b) => b.status === 'lunas')))} tone="text-primary" />
        <Summary label="Target bulan ini" value={formatRupiah(sum(inPeriod))} />
      </div>

      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau nomor kamar" className="bg-card pl-9" aria-label="Cari tagihan" />
      </div>

      <Tabs defaultValue="belum">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="belum">Perlu ditagih ({unpaidAll.length})</TabsTrigger>
            <TabsTrigger value="lunas">Lunas</TabsTrigger>
            <TabsTrigger value="semua">Semua</TabsTrigger>
          </TabsList>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Periode
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="h-9 rounded-md border bg-card px-2 text-foreground"
            >
              {periods.map((p) => (
                <option key={p} value={p}>
                  {formatPeriod(p)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <TabsContent value="belum">
          <p className="mb-2 mt-1 text-xs text-muted-foreground">Semua periode. Tombol WhatsApp membuka pesan pengingat yang sudah terisi.</p>
          <List bills={unpaidAll} showPeriod empty="Tidak ada tunggakan. Semua penghuni sudah bayar." />
        </TabsContent>
        <TabsContent value="lunas">
          <List bills={paid} empty="Belum ada pembayaran di periode ini." />
        </TabsContent>
        <TabsContent value="semua">
          <List bills={all} empty="Tidak ada tagihan." />
        </TabsContent>
      </Tabs>
    </>
  )
}

function List({ bills, empty, showPeriod }: { bills: Bill[]; empty: string; showPeriod?: boolean }) {
  if (!bills.length) {
    return <p className="rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground">{empty}</p>
  }
  return (
    <ul className="divide-y rounded-xl border bg-card shadow-xs">
      {bills.map((b) => (
        <BillRow key={b.id} bill={b} showPeriod={showPeriod} />
      ))}
    </ul>
  )
}

function Summary({ label, value, tone = '' }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className={`mt-1 text-sm font-semibold tabular-nums sm:text-lg ${tone}`}>{value}</p>
    </div>
  )
}
