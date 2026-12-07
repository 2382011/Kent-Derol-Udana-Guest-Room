import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { CheckCircle2, DoorOpen, MessageCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, PageTitle, StatCard } from '@/components/admin'
import { RoomMap, TYPE_ICON } from '@/components/room-map'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useAdmin } from '@/lib/admin-store'
import { ROOM_TYPES, type Resident, type Room, type RoomStatus } from '@/lib/fixtures'
import { formatDate, formatRupiah, roomTypeOf, stayLength, waLink } from '@/lib/format'
import { getResidents, getRooms, updateRoomStatus } from '@/lib/queries'

export const Route = createFileRoute('/admin/kamar')({
  loader: async () => {
    const [rooms, residents] = await Promise.all([getRooms(), getResidents()])
    return { rooms, residents }
  },
  component: Rooms,
})

function Rooms() {
  const { rooms, residents } = Route.useLoaderData()
  const router = useRouter()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const selectedRoom = rooms.find((r) => r.id === selectedId) ?? null
  const occupantOf = (id: string) => residents.find((r) => r.roomId === id)

  async function handleChangeStatus(roomId: string, nextStatus: RoomStatus) {
    try {
      setSaving(true)
      await updateRoomStatus({ data: { roomId, status: nextStatus } })
      await router.invalidate()
      toast.success(
        nextStatus === 'terisi'
          ? 'Status kamar diubah menjadi Terisi'
          : 'Status kamar diubah menjadi Tersedia',
      )
    } catch {
      toast.error('Gagal mengubah status kamar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageTitle title="Kamar" subtitle="Ketuk kamar untuk melihat penghuni atau mengubah status. Status ini juga tampil di halaman publik." />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ROOM_TYPES.map((t) => {
          const filtered = rooms.filter((r) => r.type === t.id)
          return (
            <StatCard
              key={t.id}
              icon={TYPE_ICON[t.id]}
              label={t.name}
              value={`${filtered.filter((r) => r.status !== 'kosong').length}/${filtered.length}`}
              hint={`mulai ${formatRupiah(t.priceFrom)}`}
            />
          )
        })}
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-xs sm:p-6">
        <RoomMap
          rooms={rooms}
          onSelect={(r) => setSelectedId(r.id)}
          renderMeta={(r) => occupantOf(r.id)?.name.split(' ')[0] ?? '—'}
        />
      </div>

      <Sheet open={!!selectedRoom} onOpenChange={(o) => !o && setSelectedId(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selectedRoom && (
            <RoomDetail
              room={selectedRoom}
              occupant={occupantOf(selectedRoom.id)}
              saving={saving}
              onChangeStatus={(next) => handleChangeStatus(selectedRoom.id, next)}
            />
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}

function RoomDetail({
  room,
  occupant,
  saving,
  onChangeStatus,
}: {
  room: Room
  occupant?: Resident
  saving: boolean
  onChangeStatus: (next: RoomStatus) => void
}) {
  const { waitlist } = useAdmin()
  const type = roomTypeOf(room.type)
  const candidates = waitlist.filter((w) => w.wants === room.type)

  return (
    <>
      <SheetHeader>
        <SheetTitle className="font-display text-2xl">Kamar {room.number}</SheetTitle>
        <SheetDescription>
          Lantai {room.floor} · {type.name} · {formatRupiah(room.price)}/bulan
        </SheetDescription>
      </SheetHeader>
      <div className="space-y-5 px-4">
        <ul className="flex flex-wrap gap-2 text-xs">
          {type.features.map((f) => (
            <li key={f} className="rounded-full bg-secondary px-2.5 py-1">
              {f}
            </li>
          ))}
        </ul>

        {/* Tombol Ubah Status Kamar */}
        <div className="rounded-xl border bg-muted/40 p-4">
          <p className="mb-2 text-xs font-medium text-muted-foreground">Status Kamar Saat Ini</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            {room.status !== 'terisi' ? (
              <Button
                className="w-full"
                disabled={saving}
                onClick={() => onChangeStatus('terisi')}
              >
                <CheckCircle2 className="mr-2 size-4" />
                {saving ? 'Menyimpan...' : 'Tandai Terisi'}
              </Button>
            ) : (
              <Button
                variant="outline"
                className="w-full"
                disabled={saving}
                onClick={() => onChangeStatus('kosong')}
              >
                <DoorOpen className="mr-2 size-4" />
                {saving ? 'Menyimpan...' : 'Tandai Tersedia (Kosong)'}
              </Button>
            )}
          </div>
        </div>

        {room.status === 'terisi' ? (
          occupant ? (
            <div className="rounded-xl border p-4">
              <p className="mb-3 text-xs font-medium text-muted-foreground">Penghuni</p>
              <div className="flex items-center gap-3">
                <Avatar name={occupant.name} />
                <div>
                  <p className="font-medium">{occupant.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Sejak {formatDate(occupant.checkIn)} · {stayLength(occupant)}
                  </p>
                </div>
              </div>
              {occupant.plannedOut && (
                <p className="mt-3 rounded-lg bg-warning/15 p-2 text-sm">
                  Akan keluar {formatDate(occupant.plannedOut, { day: 'numeric', month: 'long' })}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border p-4 text-sm text-muted-foreground">
              Kamar berstatus <strong>Terisi</strong> (belum ada data penghuni tertaut).
            </div>
          )
        ) : (
          <div className="rounded-xl border border-success bg-success/10 p-4 text-sm">
            Kamar ini <strong>kosong</strong> dan tampil sebagai tersedia di halaman publik.
          </div>
        )}

        {room.status !== 'terisi' && (
          <div>
            <p className="mb-2 text-sm font-semibold">Daftar tunggu untuk tipe ini</p>
            {candidates.length ? (
              <ul className="divide-y rounded-xl border">
                {candidates.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-muted-foreground">Rencana masuk {formatDate(c.moveIn, { month: 'long', year: 'numeric' })}</p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <a
                        href={waLink(c.phone, `Halo ${c.name.split(' ')[0]}, kamar ${room.number} (${type.name}) di Kent Derol-Udana Guest Room tersedia${room.availableFrom ? ` mulai ${formatDate(room.availableFrom, { day: 'numeric', month: 'long' })}` : ''}. Apakah masih berminat?`)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle /> Tawarkan
                      </a>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Belum ada calon penghuni untuk tipe ini.</p>
            )}
          </div>
        )}
      </div>
    </>
  )
}
