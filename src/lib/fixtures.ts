/**
 * Stubbed data for Milestone 1.
 *
 * Every screen reads from this module only. A later milestone replaces these
 * exports with Netlify Database queries (see PLAN.md); the shapes below are the
 * intended data model.
 */

export const KOS = {
  name: 'Kent Derol-Udana Guest Room',
  shortName: 'Kent Derol-Udana',
  owner: 'Burken F Sihotang',
  // TODO: ganti dengan nomor WhatsApp asli pengelola (format internasional tanpa +)
  whatsapp: '6280000000000',
  area: 'Dekat kampus UNAI, Parongpong, Bandung Barat',
  totalRooms: 18,
  floors: 3,
  since: 2023,
} as const

/** "Today" for the stub data, so the demo always looks the same. */
export const TODAY = new Date('2026-12-07T09:00:00+07:00')

export type RoomTypeId = 'standar' | 'km-dalam' | 'water-heater' | 'deluxe'

export interface RoomType {
  id: RoomTypeId
  name: string
  tagline: string
  priceFrom: number
  priceTo?: number
  image: string
  features: string[]
  note?: string
}

export const ROOM_TYPES: RoomType[] = [
  {
    id: 'standar',
    name: 'Standar',
    tagline: 'Kamar mandi luar, bersih dan hemat',
    priceFrom: 800_000,
    priceTo: 1_000_000,
    image: '/img/room-standard.png',
    features: [
      'Kasur & bantal',
      'Lemari pakaian',
      'Gantungan pakaian',
      '4 kamar mandi/toilet bersama',
    ],
    note: 'Harga tergantung ukuran & letak kamar',
  },
  {
    id: 'km-dalam',
    name: 'Kamar Mandi Dalam',
    tagline: 'Privasi lebih, tanpa antre',
    priceFrom: 1_000_000,
    image: '/img/room-ensuite.png',
    features: [
      'Semua fasilitas Standar',
      'Kamar mandi pribadi di dalam',
    ],
  },
  {
    id: 'water-heater',
    name: 'KM Dalam + Water Heater',
    tagline: 'Paling dicari — air hangat setiap pagi',
    priceFrom: 1_250_000,
    image: '/img/room-ensuite.png',
    features: [
      'Semua fasilitas KM Dalam',
      'Pemanas air (water heater)',
    ],
    note: 'Hanya 5 kamar, sering penuh',
  },
  {
    id: 'deluxe',
    name: 'Deluxe Lantai 3',
    tagline: 'Lebih luas, dekat dapur & jemuran',
    priceFrom: 1_500_000,
    image: '/img/room-deluxe.png',
    features: [
      'Kamar lebih luas',
      'KM dalam + water heater',
      'Dapur bersama dengan kompor & gas disediakan',
      'Area jemuran khusus lantai 3',
    ],
  },
]

export const INCLUDED = [
  { label: 'Listrik', detail: 'Gratis, tanpa token' },
  { label: 'Wi‑Fi', detail: 'Gratis untuk semua kamar' },
  { label: 'Air', detail: 'Gratis' },
  { label: 'Perabot', detail: 'Kasur, bantal, lemari, gantungan' },
  { label: 'Keamanan', detail: 'Security & gerbang dikunci malam' },
  { label: 'Kebersihan', detail: 'Cleaning service rutin' },
]

export const HOUSE_RULES = [
  {
    title: 'Kunci gerbang setelah 21.00',
    body: 'Siapa pun yang keluar atau masuk di atas jam 9 malam wajib mengunci gerbang kembali.',
  },
  {
    title: 'Di dalam kamar pukul 22.00',
    body: 'Setelah jam 10 malam diharapkan sudah di kamar dan menjaga ketenangan.',
  },
  {
    title: 'Jangan ganggu teman',
    body: 'Hormati jam istirahat penghuni lain, terutama larut malam.',
  },
  {
    title: 'Kita semua bersaudara',
    body: 'Tidak ada geng-gengan antar lantai. Lantai 1, 2, dan 3 satu keluarga.',
  },
]

export type RoomStatus = 'terisi' | 'kosong' | 'segera-kosong'

export interface Room {
  id: string
  number: string
  floor: 1 | 2 | 3
  type: RoomTypeId
  price: number
  status: RoomStatus
  availableFrom?: string
}

const r = (
  number: string,
  type: RoomTypeId,
  price: number,
  status: RoomStatus = 'terisi',
  availableFrom?: string,
): Room => ({
  id: number,
  number,
  floor: Number(number[0]) as 1 | 2 | 3,
  type,
  price,
  status,
  availableFrom,
})

export const ROOMS: Room[] = [
  r('101', 'standar', 800_000),
  r('102', 'standar', 800_000),
  r('103', 'standar', 850_000),
  r('104', 'km-dalam', 1_000_000),
  r('105', 'water-heater', 1_250_000),
  r('106', 'water-heater', 1_250_000),
  r('201', 'standar', 900_000),
  r('202', 'standar', 900_000),
  r('203', 'standar', 900_000, 'segera-kosong', '2027-01-05'),
  r('204', 'km-dalam', 1_000_000),
  r('205', 'km-dalam', 1_000_000),
  r('206', 'water-heater', 1_250_000),
  r('301', 'standar', 1_000_000),
  r('302', 'standar', 1_000_000),
  r('303', 'km-dalam', 1_050_000, 'kosong'),
  r('304', 'standar', 1_000_000),
  r('305', 'deluxe', 1_500_000),
  r('306', 'deluxe', 1_500_000),
]

export interface Resident {
  id: string
  name: string
  roomId: string
  phone: string
  study: string
  checkIn: string // ISO date; the day of month is the billing day
  plannedOut?: string
  guardian?: string
  note?: string
}

export const RESIDENTS: Resident[] = [
  { id: 'p01', name: 'Daniel Simanjuntak', roomId: '101', phone: '6281200000101', study: 'Teknologi Informasi', checkIn: '2025-08-04' },
  { id: 'p02', name: 'Yosua Manurung', roomId: '102', phone: '6281200000102', study: 'Teologi', checkIn: '2026-02-14' },
  { id: 'p03', name: 'Kevin Lumbantobing', roomId: '103', phone: '6281200000103', study: 'Akuntansi', checkIn: '2024-08-20', note: 'Penghuni terlama — sudah 2 tahun' },
  { id: 'p04', name: 'Ricky Tambunan', roomId: '104', phone: '6281200000104', study: 'Keperawatan', checkIn: '2026-08-10' },
  { id: 'p05', name: 'Samuel Pardede', roomId: '105', phone: '6281200000105', study: 'Teknologi Informasi', checkIn: '2026-01-08' },
  { id: 'p06', name: 'Jonathan Wenas', roomId: '106', phone: '6281200000106', study: 'Manajemen', checkIn: '2025-08-02' },
  { id: 'p07', name: 'Andreas Siregar', roomId: '201', phone: '6281200000201', study: 'Pendidikan Bahasa Inggris', checkIn: '2026-08-15' },
  { id: 'p08', name: 'Michael Rumondor', roomId: '202', phone: '6281200000202', study: 'Farmasi', checkIn: '2026-09-01', note: 'Orang tua sedang kesulitan usaha — sepakat bayar bertahap', guardian: 'Bpk. Rumondor' },
  { id: 'p09', name: 'Bryan Hutapea', roomId: '203', phone: '6281200000203', study: 'Teknologi Informasi', checkIn: '2026-08-05', plannedOut: '2027-01-05' },
  { id: 'p10', name: 'Gilbert Nainggolan', roomId: '204', phone: '6281200000204', study: 'Keperawatan', checkIn: '2025-01-12' },
  { id: 'p11', name: 'Timothy Sembiring', roomId: '205', phone: '6281200000205', study: 'Biologi', checkIn: '2026-08-22' },
  { id: 'p12', name: 'Christian Lasut', roomId: '206', phone: '6281200000206', study: 'Teologi', checkIn: '2025-08-09' },
  { id: 'p13', name: 'Frans Silalahi', roomId: '301', phone: '6281200000301', study: 'Akuntansi', checkIn: '2026-08-18' },
  { id: 'p14', name: 'Hendra Purba', roomId: '302', phone: '6281200000302', study: 'Manajemen', checkIn: '2026-01-25' },
  { id: 'p15', name: 'Nathanael Sitompul', roomId: '304', phone: '6281200000304', study: 'Teknologi Informasi', checkIn: '2026-09-03' },
  { id: 'p16', name: 'Ezra Sinaga', roomId: '305', phone: '6281200000305', study: 'Farmasi', checkIn: '2025-08-11' },
  { id: 'p17', name: 'Ivan Damanik', roomId: '306', phone: '6281200000306', study: 'Kedokteran Gigi', checkIn: '2026-08-07' },
]

export type BillStatus = 'lunas' | 'belum'

export interface Bill {
  id: string
  residentId: string
  period: string // YYYY-MM
  dueDate: string // ISO date
  amount: number
  status: BillStatus
  paidAt?: string
  method?: string
  proof?: boolean // resident sent a transfer receipt
}

function buildBills(): Bill[] {
  const bills: Bill[] = []
  const periods = ['2026-09', '2026-10', '2026-11', '2026-12']
  // Residents still owing by period (everything else is paid).
  const unpaid: Record<string, string[]> = {
    '2026-10': ['p08'],
    '2026-11': ['p08'],
    '2026-12': ['p08', 'p02', 'p05', 'p01', 'p06', 'p10', 'p14', 'p16', 'p09', 'p12', 'p04', 'p07'],
  }
  for (const res of RESIDENTS) {
    const room = ROOMS.find((x) => x.id === res.roomId)!
    const day = Number(res.checkIn.slice(8, 10))
    for (const period of periods) {
      const due = `${period}-${String(Math.min(day, 28)).padStart(2, '0')}`
      if (due < res.checkIn) continue
      const isUnpaid = unpaid[period]?.includes(res.id) ?? false
      // December bills for residents whose due day has passed are mostly paid already.
      const paidEarly = period === '2026-12' && day <= 6 && !['p08', 'p01', 'p06'].includes(res.id)
      const paid = !isUnpaid || paidEarly
      const paidDay = Math.max(1, Math.min(day + (res.id.charCodeAt(2) % 3), 28))
      bills.push({
        id: `${res.id}-${period}`,
        residentId: res.id,
        period,
        dueDate: due,
        amount: room.price,
        status: paid ? 'lunas' : 'belum',
        paidAt: paid ? `${period}-${String(paidDay).padStart(2, '0')}` : undefined,
        method: paid ? (res.id.charCodeAt(2) % 2 ? 'Transfer BRI' : 'Transfer BCA') : undefined,
        proof: paid,
      })
    }
  }
  return bills
}

export const BILLS: Bill[] = buildBills()

export interface Announcement {
  id: string
  title: string
  body: string
  date: string
  pinned?: boolean
}

export const ANNOUNCEMENT_TEMPLATES: Omit<Announcement, 'id' | 'date'>[] = [
  {
    title: 'Kunci gerbang setelah jam 21.00',
    body: 'Selamat malam teman-teman. Mengingatkan kembali: siapa pun yang keluar/masuk di atas jam 21.00 WAJIB mengunci gerbang kembali. Terima kasih atas kerja samanya 🙏',
  },
  {
    title: 'Jam tenang 22.00',
    body: 'Mulai jam 22.00 diharapkan semua sudah di dalam kamar dan menjaga ketenangan supaya tidak mengganggu teman yang istirahat.',
  },
  {
    title: 'Kita semua bersaudara',
    body: 'Mari tetap rukun. Di sini tidak ada geng-gengan antar lantai — lantai 1, 2, dan 3 satu keluarga. Kalau ada yang kurang nyaman, langsung sampaikan ke saya.',
  },
  {
    title: 'Pengingat pembayaran',
    body: 'Mengingatkan bagi yang tagihannya sudah jatuh tempo, mohon segera transfer dan kirimkan bukti pembayaran. Kalau ada kendala, silakan bicara langsung dengan saya.',
  },
]

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'a3',
    title: 'Pompa air lantai 3 sedang diperbaiki',
    body: 'Mesin pompa sedang diservis. Air di lantai 3 mungkin kecil sampai sore. Sementara bisa pakai kamar mandi lantai 2.',
    date: '2026-12-05',
    pinned: true,
  },
  {
    id: 'a2',
    title: 'Kunci gerbang setelah jam 21.00',
    body: ANNOUNCEMENT_TEMPLATES[0].body,
    date: '2026-11-28',
  },
  {
    id: 'a1',
    title: 'Selamat datang penghuni baru semester ini',
    body: 'Selamat bergabung! Silakan baca peraturan kos di grup. Kita semua bersaudara di sini.',
    date: '2026-08-25',
  },
]

export type TicketStatus = 'baru' | 'diproses' | 'selesai'
export type TicketCategory = 'Air' | 'Listrik' | 'Kebersihan' | 'Keamanan' | 'Lainnya'

export interface Ticket {
  id: string
  residentId: string
  category: TicketCategory
  message: string
  createdAt: string
  status: TicketStatus
}

export const TICKETS: Ticket[] = [
  { id: 't5', residentId: 'p16', category: 'Air', message: 'Air di lantai 3 tidak keluar sejak pagi, sepertinya mesin pompa mati.', createdAt: '2026-12-07T06:40:00+07:00', status: 'baru' },
  { id: 't4', residentId: 'p07', category: 'Listrik', message: 'Bohlam kamar 201 putus.', createdAt: '2026-12-06T19:12:00+07:00', status: 'diproses' },
  { id: 't3', residentId: 'p13', category: 'Keamanan', message: 'Semalam gerbang terbuka sampai pagi.', createdAt: '2026-12-04T07:05:00+07:00', status: 'selesai' },
  { id: 't2', residentId: 'p05', category: 'Air', message: 'Water heater kamar 105 airnya kurang panas.', createdAt: '2026-11-30T08:20:00+07:00', status: 'selesai' },
  { id: 't1', residentId: 'p11', category: 'Kebersihan', message: 'Toilet luar lantai 2 perlu dibersihkan.', createdAt: '2026-11-27T12:00:00+07:00', status: 'selesai' },
]

export interface WaitlistEntry {
  id: string
  name: string
  phone: string
  wants: RoomTypeId
  people: number
  moveIn: string
  createdAt: string
}

export const WAITLIST: WaitlistEntry[] = [
  { id: 'w1', name: 'Rafael Tobing', phone: '6281300000001', wants: 'water-heater', people: 1, moveIn: '2027-01', createdAt: '2026-11-20' },
  { id: 'w2', name: 'Imanuel Sitorus', phone: '6281300000002', wants: 'standar', people: 1, moveIn: '2027-01', createdAt: '2026-11-26' },
  { id: 'w3', name: 'Josua Hasibuan', phone: '6281300000003', wants: 'km-dalam', people: 1, moveIn: '2027-02', createdAt: '2026-12-02' },
]

export const PAYMENT_INFO = {
  bankName: 'Bank Mandiri',
  accountNumber: '1234567890',
  accountHolder: 'Burken F Sihotang',
  eWallet: 'DANA / GoPay / QRIS: 0812-3456-7890',
} as const
