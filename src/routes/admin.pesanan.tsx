import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { Check, Eye, MessageCircle, X } from 'lucide-react'
import { toast } from 'sonner'
import { PageTitle } from '@/components/admin'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { formatDate, formatRupiah, waLink } from '@/lib/format'
import { approveBooking, getBookings, rejectBooking, type Booking } from '@/lib/queries'

export const Route = createFileRoute('/admin/pesanan')({
  loader: async () => {
    const bookings = await getBookings()
    return { bookings }
  },
  component: BookingsPage,
})

function BookingsPage() {
  const { bookings } = Route.useLoaderData()
  const router = useRouter()
  const [previewImg, setPreviewImg] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function handleApprove(bk: Booking) {
    try {
      setBusyId(bk.id)
      await approveBooking({ data: { bookingId: bk.id } })
      toast.success(`Pesanan ${bk.guestName} diterima & masuk daftar penghuni`)
      await router.invalidate()
    } catch {
      toast.error('Gagal menyetujui pesanan')
    } finally {
      setBusyId(null)
    }
  }

  async function handleReject(bk: Booking) {
    try {
      setBusyId(bk.id)
      await rejectBooking({ data: { bookingId: bk.id } })
      toast.info(`Pesanan ditolak & Kamar ${bk.roomId} kembali tersedia`)
      await router.invalidate()
    } catch {
      toast.error('Gagal menolak pesanan')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <PageTitle
        title="Pesanan Masuk"
        subtitle="Verifikasi bukti transfer penyewa baru. Menyetujui pesanan akan otomatis mencatatnya sebagai penghuni."
      />

      {!bookings.length ? (
        <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
          Belum ada pesanan kamar yang masuk.
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((bk) => (
            <div key={bk.id} className="flex flex-col justify-between gap-4 rounded-xl border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:p-5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-primary px-2 py-0.5 font-display text-sm font-semibold text-primary-foreground">
                    Kamar {bk.roomId}
                  </span>
                  <h3 className="font-semibold">{bk.guestName}</h3>
                  <StatusBadge status={bk.status} />
                </div>
                <p className="text-sm text-muted-foreground">
                  {bk.study} · Rencana masuk {formatDate(bk.checkIn)}
                </p>
                <p className="text-sm">
                  <strong>{formatRupiah(bk.amount)}</strong> · <span className="text-muted-foreground">{bk.paymentMethod}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {bk.proofImage && (
                  <Button size="sm" variant="outline" onClick={() => setPreviewImg(bk.proofImage!)}>
                    <Eye className="mr-1.5 size-4" /> Bukti Transfer
                  </Button>
                )}

                <Button asChild size="sm" variant="outline">
                  <a
                    href={waLink(bk.phone, `Halo ${bk.guestName.split(' ')[0]}, kami dari pengelola Kent Derol-Udana Guest Room terkait pemesanan Kamar ${bk.roomId}.`)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle className="mr-1.5 size-4" /> WhatsApp
                  </a>
                </Button>

                {bk.status === 'menunggu' && (
                  <>
                    <Button size="sm" disabled={busyId === bk.id} onClick={() => handleApprove(bk)}>
                      <Check className="mr-1.5 size-4" /> Terima
                    </Button>
                    <Button size="sm" variant="destructive" disabled={busyId === bk.id} onClick={() => handleReject(bk)}>
                      <X className="mr-1.5 size-4" /> Tolak
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Sheet open={!!previewImg} onOpenChange={(o) => !o && setPreviewImg(null)}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Bukti Transfer</SheetTitle>
            <SheetDescription>Periksa kesesuaian nominal & rekening tujuan sebelum menyetujui.</SheetDescription>
          </SheetHeader>
          {previewImg && (
            <div className="mt-4 px-4">
              <img src={previewImg} alt="Bukti transfer penyewa" className="w-full rounded-xl border object-contain" />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}

function StatusBadge({ status }: { status: Booking['status'] }) {
  const styles = {
    menunggu: 'bg-warning/20 text-foreground border-warning',
    diterima: 'bg-success/15 text-success border-success',
    ditolak: 'bg-destructive/15 text-destructive border-destructive',
  }
  const labels = {
    menunggu: 'Menunggu Verifikasi',
    diterima: 'Diterima',
    ditolak: 'Ditolak',
  }
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  )
}
