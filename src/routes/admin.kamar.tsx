import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { Avatar, PageTitle, StatCard } from '@/components/admin'
import { RoomMap, TYPE_ICON } from '@/components/room-map'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useAdmin } from '@/lib/admin-store'
import { RESIDENTS, ROOMS, ROOM_TYPES, type Room } from '@/lib/fixtures'
import { formatDate, formatRupiah, roomTypeOf, stayLength, waLink } from '@/lib/format'

export const Route = createFileRoute('/admin/kamar')({
  component: Rooms,
})

function Rooms() {
  const [room, setRoom] = useState<Room | null>(null)
  const occupantOf = (id: string) => RESIDENTS.find((r) => r.roomId === id)

  return (
    <>
      <PageTitle title="Kamar" subtitle="Ketuk kamar untuk melihat penghuni. Status ini juga tampil di halaman publik." />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ROOM_TYPES.map((t) => {
          const rooms = ROOMS.filter((r) => r.type === t.id)
          return (
            <StatCard
              key={t.id}
              icon={TYPE_ICON[t.id]}
              label={t.name}
              value={`${rooms.filter((r) => r.status !== 'kosong').length}/${rooms.length}`}
              hint={`mulai ${formatRupiah(t.priceFrom)}`}
            />
          )
        })}
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-xs sm:p-6">
        <RoomMap
          onSelect={setRoom}
          renderMeta={(r) => occupantOf(r.id)?.name.split(' ')[0] ?? '—'}
        />
      </div>

      <Sheet open={!!room} onOpenChange={(o) => !o && setRoom(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {room && <RoomDetail room={room} />}
        </SheetContent>
      </Sheet>
    </>
  )
}

function RoomDetail({ room }: { room: Room }) {
  const { waitlist } = useAdmin()
  const occupant = RESIDENTS.find((r) => r.roomId === room.id)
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

        {occupant ? (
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
