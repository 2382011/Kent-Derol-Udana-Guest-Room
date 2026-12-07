import { useState } from 'react'
import { BedDouble, Bath, Flame, Crown } from 'lucide-react'
import { ROOMS, ROOM_TYPES, type Room, type RoomTypeId } from '@/lib/fixtures'
import { formatDate, formatShortRupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

export const TYPE_ICON: Record<RoomTypeId, typeof BedDouble> = {
  standar: BedDouble,
  'km-dalam': Bath,
  'water-heater': Flame,
  deluxe: Crown,
}

const STATUS_STYLE: Record<Room['status'], string> = {
  terisi: 'bg-muted text-muted-foreground border-border',
  kosong: 'bg-success/15 text-foreground border-success ring-2 ring-success/30',
  'segera-kosong': 'bg-warning/20 text-foreground border-warning',
}

const STATUS_LABEL: Record<Room['status'], string> = {
  terisi: 'Terisi',
  kosong: 'Tersedia',
  'segera-kosong': 'Segera kosong',
}

export function RoomMap({
  rooms = ROOMS,
  onSelect,
  renderMeta,
}: {
  rooms?: Room[]
  onSelect?: (room: Room) => void
  renderMeta?: (room: Room) => React.ReactNode
}) {

  const [filter, setFilter] = useState<RoomTypeId | 'all'>('all')

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter tipe kamar">
        <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
          Semua
        </FilterChip>
        {ROOM_TYPES.map((t) => {
          const Icon = TYPE_ICON[t.id]
          return (
            <FilterChip key={t.id} active={filter === t.id} onClick={() => setFilter(t.id)}>
              <Icon className="size-3.5" />
              {t.name}
            </FilterChip>
          )
        })}
      </div>

      <div className="space-y-3">
        {([3, 2, 1] as const).map((floor) => (
          <div key={floor} className="flex items-stretch gap-3">
            <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="text-[10px] uppercase tracking-wider opacity-70">Lantai</span>
              <span className="font-display text-xl font-semibold">{floor}</span>
            </div>
            <div className="grid flex-1 grid-cols-3 gap-2 sm:grid-cols-6">
              {rooms.filter((r) => r.floor === floor).map((room) => {
                const Icon = TYPE_ICON[room.type]
                const dim = filter !== 'all' && filter !== room.type
                const className = cn(
                  'relative flex flex-col items-start gap-0.5 rounded-lg border p-2 text-left transition-all motion-reduce:transition-none',
                  STATUS_STYLE[room.status],
                  dim && 'opacity-25',
                  onSelect && 'outline-none hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50',
                )
                const label = `Kamar ${room.number}, ${STATUS_LABEL[room.status]}`
                const body = (
                  <>
                    <span className="flex w-full items-center justify-between">
                      <span className="font-semibold tabular-nums">{room.number}</span>
                      <Icon className="size-3.5 opacity-70" aria-hidden />
                    </span>
                    <span className="text-[11px] leading-tight">
                      {renderMeta ? renderMeta(room) : formatShortRupiah(room.price)}
                    </span>
                    {room.status !== 'terisi' && (
                      <span className="text-[10px] font-semibold leading-tight">
                        {room.status === 'kosong'
                          ? 'Tersedia'
                          : `Mulai ${formatDate(room.availableFrom!, { day: 'numeric', month: 'short' })}`}
                      </span>
                    )}
                  </>
                )
                return onSelect ? (
                  <button key={room.id} type="button" onClick={() => onSelect(room)} className={className} aria-label={label}>
                    {body}
                  </button>
                ) : (
                  <div key={room.id} className={className} title={label}>
                    {body}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        <Legend className="bg-success/30 border-success">Tersedia</Legend>
        <Legend className="bg-warning/30 border-warning">Segera kosong</Legend>
        <Legend className="bg-muted border-border">Terisi</Legend>
      </div>
    </div>
  )
}

function FilterChip({
  active,
  children,
  onClick,
}: {
  active: boolean
  children: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors motion-reduce:transition-none',
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border bg-card hover:bg-secondary',
      )}
    >
      {children}
    </button>
  )
}

function Legend({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn('size-3 rounded border', className)} />
      {children}
    </span>
  )
}
