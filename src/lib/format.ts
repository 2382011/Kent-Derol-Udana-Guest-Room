import { KOS, ROOMS, RESIDENTS, ROOM_TYPES, TODAY, type Bill, type Resident } from './fixtures'

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export const formatRupiah = (n: number) => rupiah.format(n)

/** "1,25 jt" style short price for compact cards. */
export function formatShortRupiah(n: number) {
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt`
  }
  return `${Math.round(n / 1000)} rb`
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Date(iso.length === 7 ? `${iso}-01T12:00:00+07:00` : iso.length === 10 ? `${iso}T12:00:00+07:00` : iso).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', ...opts })
}

export const formatPeriod = (period: string) =>
  formatDate(period, { month: 'long', year: 'numeric' })

/** Image CDN URL for a file in /public. */
export const cdn = (src: string, w: number) =>
  `/.netlify/images?url=${encodeURIComponent(src)}&w=${w}&fm=webp&q=75`

export const waLink = (phone: string, text: string) =>
  `https://wa.me/${phone}?text=${encodeURIComponent(text)}`

export const ownerWaLink = (text: string) => waLink(KOS.whatsapp, text)

export const roomOf = (roomId: string) => ROOMS.find((r) => r.id === roomId)!
export const residentOf = (id: string) => RESIDENTS.find((r) => r.id === id)!
export const roomTypeOf = (id: string) => ROOM_TYPES.find((t) => t.id === id)!

const DAY = 86_400_000
export const daysBetween = (fromIso: string, to: Date = TODAY) =>
  Math.floor((to.getTime() - new Date(`${fromIso}T00:00:00+07:00`).getTime()) / DAY)

export type BillState = 'lunas' | 'terlambat' | 'jatuh-tempo' | 'mendatang'

export function billState(b: Bill): { state: BillState; days: number } {
  if (b.status === 'lunas') return { state: 'lunas', days: 0 }
  const d = daysBetween(b.dueDate)
  if (d > 0) return { state: 'terlambat', days: d }
  if (d >= -3) return { state: 'jatuh-tempo', days: -d }
  return { state: 'mendatang', days: -d }
}

export function stayLength(r: Resident) {
  const days = daysBetween(r.checkIn)
  const months = Math.floor(days / 30.4)
  if (months < 1) return `${days} hari`
  if (months < 12) return `${months} bulan`
  const y = Math.floor(months / 12)
  const m = months % 12
  return m ? `${y} th ${m} bln` : `${y} tahun`
}

export function reminderText(r: Resident, b: Bill) {
  const first = r.name.split(' ')[0]
  const { state, days } = billState(b)
  const when =
    state === 'terlambat'
      ? `sudah lewat ${days} hari dari jatuh tempo ${formatDate(b.dueDate)}`
      : `jatuh tempo pada ${formatDate(b.dueDate)}`
  return `Halo ${first}, ini tagihan kos ${KOS.shortName} kamar ${r.roomId} untuk periode ${formatPeriod(b.period)} sebesar ${formatRupiah(b.amount)}, ${when}. Mohon transfer dan kirimkan bukti pembayarannya ya. Kalau ada kendala, silakan bicara langsung dengan saya. Terima kasih 🙏\n\n— ${KOS.owner}`
}

export const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
