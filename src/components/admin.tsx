import { useState } from 'react'
import { toast } from 'sonner'
import { CheckCircle2, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useAdmin } from '@/lib/admin-store'
import type { Bill } from '@/lib/fixtures'
import {
  billState,
  formatDate,
  formatPeriod,
  formatRupiah,
  initials,
  reminderText,
  residentOf,
  waLink,
  type BillState,
} from '@/lib/format'
import { cn } from '@/lib/utils'

const STATE_STYLE: Record<BillState, string> = {
  lunas: 'bg-success/15 text-[oklch(0.4_0.1_150)]',
  terlambat: 'bg-destructive/12 text-destructive',
  'jatuh-tempo': 'bg-warning/25 text-[oklch(0.45_0.1_70)]',
  mendatang: 'bg-secondary text-secondary-foreground',
}

export function BillBadge({ bill }: { bill: Bill }) {
  const { state, days } = billState(bill)
  const label =
    state === 'lunas'
      ? 'Lunas'
      : state === 'terlambat'
        ? `Telat ${days} hari`
        : days === 0
          ? 'Jatuh tempo hari ini'
          : `${days} hari lagi`
  return (
    <span className={cn('inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold', STATE_STYLE[state])}>
      {label}
    </span>
  )
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary',
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  )
}

export function BillRow({ bill, showPeriod }: { bill: Bill; showPeriod?: boolean }) {
  const { residents } = useAdmin()
  const res = residents.find((r) => r.id === bill.residentId) ?? residentOf(bill.residentId)
  const { state } = billState(bill)
  const [open, setOpen] = useState(false)

  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={res.name} />
        <div className="min-w-0">
          <p className="truncate font-medium">{res.name}</p>
          <p className="text-xs text-muted-foreground">
            Kamar {res.roomId} · {showPeriod ? formatPeriod(bill.period) : `jatuh tempo ${formatDate(bill.dueDate, { day: 'numeric', month: 'short' })}`}
            {bill.paidAt && ` · dibayar ${formatDate(bill.paidAt, { day: 'numeric', month: 'short' })} (${bill.method})`}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <div className="text-right">
          <p className="font-semibold tabular-nums">{formatRupiah(bill.amount)}</p>
          <BillBadge bill={bill} />
        </div>
        {state !== 'lunas' && (
          <div className="flex gap-1.5">
            <Button asChild size="icon-sm" variant="outline" aria-label={`Kirim pengingat WhatsApp ke ${res.name}`}>
              <a href={waLink(res.phone, reminderText(res, bill))} target="_blank" rel="noreferrer">
                <MessageCircle />
              </a>
            </Button>
            <Button size="sm" onClick={() => setOpen(true)}>
              <CheckCircle2 /> Lunas
            </Button>
          </div>
        )}
      </div>
      <MarkPaidDialog bill={bill} open={open} onOpenChange={setOpen} />
    </li>
  )
}

function MarkPaidDialog({
  bill,
  open,
  onOpenChange,
}: {
  bill: Bill
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { markPaid, residents } = useAdmin()
  const res = residents.find((r) => r.id === bill.residentId) ?? residentOf(bill.residentId)
  const [method, setMethod] = useState('Transfer BCA')
  const [saving, setSaving] = useState(false)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tandai lunas</DialogTitle>
          <DialogDescription>
            {res.name} · Kamar {res.roomId} · {formatPeriod(bill.period)} · {formatRupiah(bill.amount)}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <Label>Metode pembayaran</Label>
          <RadioGroup value={method} onValueChange={setMethod} className="grid gap-2">
            {['Transfer BCA', 'Transfer BRI', 'Tunai'].map((m) => (
              <Label key={m} className="flex items-center gap-3 rounded-lg border p-3 font-normal has-[[data-state=checked]]:border-primary">
                <RadioGroupItem value={m} /> {m}
              </Label>
            ))}
          </RadioGroup>
          <p className="text-xs text-muted-foreground">
            Cocokkan dulu dengan mutasi rekening atau bukti transfer yang dikirim penghuni.
          </p>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>
            Batal
          </Button>
          <Button
            disabled={saving}
            onClick={async () => {
              try {
                setSaving(true)
                await markPaid(bill.id, method)
                onOpenChange(false)
                toast.success(`Pembayaran ${res.name.split(' ')[0]} tercatat`, {
                  description: `${formatPeriod(bill.period)} · ${formatRupiah(bill.amount)}`,
                })
              } catch {
                toast.error('Gagal menyimpan pembayaran ke database')
              } finally {
                setSaving(false)
              }
            }}
          >
            {saving ? 'Menyimpan...' : 'Simpan pembayaran'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
}: {
  label: string
  value: string
  hint?: string
  icon: React.ComponentType<{ className?: string }>
  tone?: 'default' | 'danger' | 'accent'
}) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-xs">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <span
          className={cn(
            'flex size-8 items-center justify-center rounded-lg',
            tone === 'danger' ? 'bg-destructive/10 text-destructive' : tone === 'accent' ? 'bg-accent/15 text-accent' : 'bg-primary/10 text-primary',
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-2 font-display text-2xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
