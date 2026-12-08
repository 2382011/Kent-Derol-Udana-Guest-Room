import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'
import { createBooking, getRooms } from '@/lib/queries'

import {
  ArrowRight,
  Check,
  Clock,
  DoorOpen,
  HeartHandshake,
  KeyRound,
  Lightbulb,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  ShieldCheck,
  Sparkles,
  Wifi,
  Droplets,
  Sofa,
  Users,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { RoomMap, TYPE_ICON } from '@/components/room-map'
import { HOUSE_RULES, INCLUDED, KOS, PAYMENT_INFO, ROOM_TYPES, type Room, type RoomTypeId } from '@/lib/fixtures'
import { cdn, formatDate, formatRupiah, ownerWaLink, roomTypeOf } from '@/lib/format'

export const Route = createFileRoute('/')({
  loader: async () => {
    const rooms = await getRooms()
    return { rooms }
  },
  component: Home,
})


const NAV = [
  { href: '#kamar', label: 'Tipe Kamar' },
  { href: '#ketersediaan', label: 'Ketersediaan' },
  { href: '#fasilitas', label: 'Fasilitas' },
  { href: '#peraturan', label: 'Peraturan' },
  { href: '#daftar', label: 'Daftar Tunggu' },
]

const INCLUDED_ICONS = [Lightbulb, Wifi, Droplets, Sofa, ShieldCheck, Sparkles]
const RULE_ICONS = [KeyRound, Moon, Users, HeartHandshake]

function Home() {
  const { rooms } = Route.useLoaderData()
  const available = rooms.filter((r) => r.status === 'kosong')
  const soon = rooms.filter((r) => r.status === 'segera-kosong')
  const router = useRouter()
const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)



  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <img
          src={cdn('/img/hero.png', 1600)}
          srcSet={`${cdn('/img/hero.png', 800)} 800w, ${cdn('/img/hero.png', 1600)} 1600w`}
          sizes="100vw"
          alt="Gedung tiga lantai Kent Derol-Udana Guest Room dengan atap genteng dan taman depan"
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[oklch(0.2_0.03_160/0.92)] via-[oklch(0.2_0.03_160/0.55)] to-[oklch(0.2_0.03_160/0.15)]" />
        <div className="mx-auto flex min-h-[88svh] max-w-content flex-col justify-end px-4 pb-10 pt-28 text-white sm:px-6 sm:pb-16">
          <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
            <MapPin className="size-3.5" /> {KOS.area}
          </span>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] sm:text-6xl">
            Rumah kedua untuk mahasiswa, <em className="text-[oklch(0.82_0.12_60)]">serasa bersaudara.</em>
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/85 sm:text-lg">
            18 kamar siap huni di {KOS.name}. Listrik, Wi‑Fi, dan air sudah termasuk — tinggal bawa barang.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
              <a href="#ketersediaan">
                Cek kamar kosong <ArrowRight />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/40 bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white">
              <a href={ownerWaLink(`Halo Pak, saya ingin bertanya tentang kamar di ${KOS.name}.`)} target="_blank" rel="noreferrer">
                <MessageCircle /> Tanya via WhatsApp
              </a>
            </Button>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-3 border-t border-white/20 pt-6 sm:max-w-lg">
            <HeroStat label="Kamar" value={String(KOS.totalRooms)} />
            <HeroStat label="Tersedia sekarang" value={String(available.length)} />
            <HeroStat label="Mulai / bulan" value="800 rb" />
          </dl>
        </div>
      </section>

      {/* Availability banner */}
      <div className="border-b bg-secondary">
        <div className="mx-auto flex max-w-content flex-col gap-2 px-4 py-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="flex items-center gap-2">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2.5 rounded-full bg-success" />
            </span>
            <strong>{available.length} kamar tersedia</strong>
            {soon.length > 0 && (
              <span className="text-muted-foreground">
                · {soon.length} segera kosong mulai {formatDate(soon[0].availableFrom!, { day: 'numeric', month: 'long' })}
              </span>
            )}
          </p>
          <p className="text-muted-foreground">Kamar cepat penuh — biasanya terisi tiap awal semester.</p>
        </div>
      </div>

      {/* Room types */}
      <section id="kamar" className="mx-auto max-w-content scroll-mt-20 px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Tipe kamar" title="Pilih kamar sesuai kebutuhanmu">
          Semua kamar sudah lengkap dengan kasur, bantal, lemari, dan gantungan pakaian. Perbedaan harga tidak jauh — yang membedakan kamar mandi dan pemanas air.
        </SectionHeading>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ROOM_TYPES.map((t) => {
            const filtered = rooms.filter((r) => r.type === t.id)
            const free = filtered.filter((r) => r.status !== 'terisi').length
            const Icon = TYPE_ICON[t.id]
            return (
              <article key={t.id} className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={cdn(t.image, 600)}
                    alt={`Contoh kamar ${t.name}`}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-xs font-medium backdrop-blur">
                    <Icon className="size-3.5" /> {filtered.length} kamar
                  </span>
                  <span
                    className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${free ? 'bg-success text-white' : 'bg-foreground/80 text-background'}`}
                  >
                    {free ? `${free} tersedia` : 'Penuh'}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-xl font-semibold">{t.name}</h3>
                  <p className="text-sm text-muted-foreground">{t.tagline}</p>
                  <p className="mt-3">
                    <span className="font-display text-2xl font-semibold text-primary">
                      {formatRupiah(t.priceFrom)}
                    </span>
                    {t.priceTo && <span className="text-sm text-muted-foreground"> – {formatRupiah(t.priceTo)}</span>}
                    <span className="text-sm text-muted-foreground"> /bulan</span>
                  </p>
                  <ul className="mt-4 space-y-1.5 text-sm">
                    {t.features.map((f) => (
                      <li key={f} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" /> {f}
                      </li>
                    ))}
                  </ul>
                  {t.note && <p className="mt-4 text-xs italic text-muted-foreground">{t.note}</p>}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Availability map */}
      <section id="ketersediaan" className="grain scroll-mt-20 border-y bg-secondary/60">
        <div className="mx-auto max-w-content px-4 py-16 sm:px-6">
          <SectionHeading eyebrow="Ketersediaan" title="Denah kamar, diperbarui oleh pengelola">
            Lihat kamar mana yang kosong atau akan kosong. Kalau semua penuh, daftar tunggu saja — kami kabari begitu ada kamar.
          </SectionHeading>
          <div className="mt-8 rounded-xl border bg-card p-4 shadow-sm sm:p-6">
            <RoomMap
  rooms={rooms}
  onSelect={(room) => setSelectedRoom(room)}
/>

<BookingSheet
  room={selectedRoom}
  onClose={() => setSelectedRoom(null)}
  onBooked={async () => {
    setSelectedRoom(null)
    await router.invalidate()
  }}
/>


          </div>
        </div>
      </section>

      {/* Included */}
      <section id="fasilitas" className="mx-auto max-w-content scroll-mt-20 px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div>
            <SectionHeading eyebrow="Sudah termasuk" title="Tanpa biaya tambahan">
              Harga sewa sudah mencakup semuanya. Penghuni Deluxe lantai 3 juga mendapat dapur bersama dengan kompor dan gas yang kami siapkan, plus area jemuran.
            </SectionHeading>
            <div className="mt-6 overflow-hidden rounded-xl">
              <img src={cdn('/img/room-deluxe.png', 800)} alt="Kamar Deluxe lantai 3 yang luas" loading="lazy" className="aspect-[16/10] w-full object-cover" />
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {INCLUDED.map((it, i) => {
              const Icon = INCLUDED_ICONS[i]
              return (
                <li key={it.label} className="rounded-xl border bg-card p-4">
                  <span className="mb-3 inline-flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <p className="font-semibold">{it.label}</p>
                  <p className="text-sm text-muted-foreground">{it.detail}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* Rules */}
      <section id="peraturan" className="scroll-mt-20 bg-sidebar text-sidebar-foreground">
        <div className="mx-auto max-w-content px-4 py-16 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sidebar-primary">Peraturan rumah</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-semibold sm:text-4xl">Tinggal nyaman karena saling menjaga</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOUSE_RULES.map((rule, i) => {
              const Icon = RULE_ICONS[i]
              return (
                <div key={rule.title} className="rounded-xl border border-sidebar-border bg-sidebar-accent p-5">
                  <Icon className="mb-4 size-6 text-sidebar-primary" />
                  <h3 className="text-lg font-semibold">{rule.title}</h3>
                  <p className="mt-1 text-sm opacity-80">{rule.body}</p>
                </div>
              )
            })}
          </div>
          <figure className="mt-12 max-w-3xl border-l-2 border-sidebar-primary pl-5">
            <blockquote className="font-display text-xl leading-relaxed sm:text-2xl">
              “Saya ingin yang tinggal di sini merasa seperti saudara. Kalau ada yang kurang nyaman, langsung sampaikan ke saya.”
            </blockquote>
            <figcaption className="mt-3 text-sm opacity-75">— {KOS.owner}, pengelola</figcaption>
          </figure>
        </div>
      </section>

      <WaitlistSection />

      <footer className="border-t">
        <div className="mx-auto flex max-w-content flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-display text-base font-semibold text-foreground">{KOS.name}</p>
            <p>Dikelola oleh {KOS.owner} sejak {KOS.since}</p>
          </div>
          <div className="flex gap-4">
            <a className="hover:text-foreground" href={ownerWaLink('Halo Pak, saya ingin bertanya tentang kos.')} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            <Link to="/admin" className="hover:text-foreground">
              Masuk pengelola
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[oklch(0.2_0.03_160/0.55)] text-white backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-content items-center justify-between px-4 sm:px-6">
        <a href="#" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-lg bg-accent font-display text-lg font-bold">K</span>
          <span className="leading-tight">
            <span className="block font-display text-base font-semibold">Kent Derol-Udana</span>
            <span className="block text-[11px] uppercase tracking-[0.18em] opacity-75">Guest Room</span>
          </span>
        </a>
        <nav className="hidden items-center gap-6 text-sm md:flex" aria-label="Navigasi utama">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="opacity-85 hover:opacity-100">
              {n.label}
            </a>
          ))}
          <Button asChild size="sm" variant="secondary">
            <Link to="/admin">
              <DoorOpen /> Pengelola
            </Link>
          </Button>
        </nav>
        <Sheet>
          <SheetTrigger asChild>
            <Button size="icon" variant="ghost" className="text-white hover:bg-white/10 hover:text-white md:hidden" aria-label="Buka menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetTitle className="px-4 pt-4">Menu</SheetTitle>
            <SheetDescription className="sr-only">Navigasi halaman</SheetDescription>
            <nav className="flex flex-col gap-1 px-2">
              {NAV.map((n) => (
                <a key={n.href} href={n.href} className="rounded-md px-3 py-2.5 hover:bg-secondary">
                  {n.label}
                </a>
              ))}
              <Link to="/admin" className="mt-2 rounded-md bg-primary px-3 py-2.5 text-primary-foreground">
                Masuk pengelola
              </Link>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

function WaitlistSection() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [type, setType] = useState<RoomTypeId>('standar')
  const [people, setPeople] = useState('1')
  const [moveIn, setMoveIn] = useState('2027-01')
  const [done, setDone] = useState(false)

  const typeName = ROOM_TYPES.find((t) => t.id === type)!.name
  const waText = `Halo Pak Burken, saya ${name || '...'} ingin masuk daftar tunggu kamar ${typeName} untuk ${people} orang, rencana masuk ${formatDate(moveIn, { month: 'long', year: 'numeric' })}.`

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || phone.replace(/\D/g, '').length < 9) {
      toast.error('Isi nama dan nomor WhatsApp yang valid dulu ya.')
      return
    }
    setDone(true)
    toast.success('Kamu sudah masuk daftar tunggu!', {
      description: 'Pengelola akan menghubungi lewat WhatsApp saat kamar tersedia.',
    })
  }

  return (
    <section id="daftar" className="mx-auto max-w-content scroll-mt-20 px-4 py-16 sm:px-6">
      <div className="grid gap-10 rounded-2xl border bg-card p-6 shadow-sm sm:p-10 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Daftar tunggu" title="Belum ada kamar? Amankan antrean dulu.">
            Kamar di sini hampir selalu penuh. Isi data singkat ini, dan kamu akan dihubungi lebih dulu saat ada kamar yang kosong — biasanya menjelang semester baru.
          </SectionHeading>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex gap-3"><Clock className="size-5 shrink-0 text-accent" /> Pembayaran bulanan dihitung dari tanggal kamu masuk.</li>
            <li className="flex gap-3"><Users className="size-5 shrink-0 text-accent" /> Rata-rata penghuni tinggal 4–5 bulan, banyak juga yang sampai 2 tahun.</li>
            <li className="flex gap-3"><MessageCircle className="size-5 shrink-0 text-accent" /> Tagihan & pengumuman dikirim lewat WhatsApp.</li>
          </ul>
        </div>

        {done ? (
          <div className="flex flex-col items-start justify-center gap-4 rounded-xl bg-secondary p-6">
            <span className="flex size-12 items-center justify-center rounded-full bg-success text-white">
              <Check />
            </span>
            <h3 className="text-2xl font-semibold">Terima kasih, {name.split(' ')[0]}!</h3>
            <p className="text-muted-foreground">
              Kamu masuk daftar tunggu kamar <strong className="text-foreground">{typeName}</strong>. Mau langsung menyapa pengelola juga?
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <a href={ownerWaLink(waText)} target="_blank" rel="noreferrer">
                  <MessageCircle /> Kirim ke WhatsApp
                </a>
              </Button>
              <Button variant="ghost" onClick={() => setDone(false)}>
                Ubah data
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="wl-name">Nama lengkap</Label>
              <Input id="wl-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="cth. Rafael Tobing" autoComplete="name" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="wl-phone">Nomor WhatsApp</Label>
              <Input id="wl-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xx xxxx xxxx" inputMode="tel" autoComplete="tel" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="wl-type">Tipe kamar</Label>
                <Select value={type} onValueChange={(v) => setType(v as RoomTypeId)}>
                  <SelectTrigger id="wl-type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROOM_TYPES.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="wl-people">Jumlah orang</Label>
                <Select value={people} onValueChange={setPeople}>
                  <SelectTrigger id="wl-people" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 orang</SelectItem>
                    <SelectItem value="2">2 orang</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="wl-move">Rencana masuk</Label>
              <Input id="wl-move" type="month" value={moveIn} onChange={(e) => setMoveIn(e.target.value)} min="2026-12" />
            </div>
            <Button type="submit" size="lg" className="mt-2">
              Masuk daftar tunggu
            </Button>
            <p className="text-xs text-muted-foreground">Data hanya dipakai pengelola untuk menghubungi kamu.</p>
          </form>
        )}
      </div>
    </section>
  )
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-white/70">{label}</dt>
      <dd className="font-display text-2xl font-semibold sm:text-3xl">{value}</dd>
    </div>
  )
}

function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{title}</h2>
      {children && <p className="mt-3 text-muted-foreground">{children}</p>}
    </div>
  )
}

function BookingSheet({
  room,
  onClose,
  onBooked,
}: {
  room: Room | null
  onClose: () => void
  onBooked: () => Promise<void>
}) {
  const [guestName, setGuestName] = useState('')
  const [phone, setPhone] = useState('')
  const [study, setStudy] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank')
  const [proofImage, setProofImage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!room) return null
  const type = roomTypeOf(room.type)
  const isAvailable = room.status === 'kosong'

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const maxWidth = 800
        const scale = Math.min(1, maxWidth / img.width)
        canvas.width = img.width * scale
        canvas.height = img.height * scale
        const ctx = canvas.getContext('2d')
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height)
        setProofImage(canvas.toDataURL('image/jpeg', 0.75))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  }

  async function handleBooking(e: React.FormEvent) {
    e.preventDefault()
    if (!room) return
    try {
      setSubmitting(true)
      await createBooking({
        data: {
          roomId: room.id,
          guestName,
          phone,
          study,
          checkIn,
          paymentMethod,
          amount: room.price,
          proofImage: proofImage || undefined,
        },
      })
      toast.success(`Kamar ${room.number} berhasil dipesan!`)
      const msg = `Halo Pak, saya baru saja memesan Kamar ${room.number} (${type.name}) di ${KOS.name}.\n\nNama: ${guestName}\nKampus/Jurusan: ${study}\nRencana Masuk: ${checkIn}\nMetode Bayar: ${paymentMethod} (${formatRupiah(room.price)})\n\nBukti pembayaran sudah saya unggah di website (dan saya lampirkan juga di chat ini).`
      window.open(ownerWaLink(msg), '_blank', 'noreferrer')
      setProofImage('')
      await onBooked()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal memesan kamar')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Sheet open={!!room} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <div className="flex items-center gap-2">
            <SheetTitle className="font-display text-2xl">Kamar {room.number}</SheetTitle>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                room.status === 'kosong'
                  ? 'bg-success text-white'
                  : room.status === 'segera-kosong'
                    ? 'bg-warning text-foreground'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              {room.status === 'kosong'
                ? 'Tersedia'
                : room.status === 'segera-kosong'
                  ? `Kosong ${formatDate(room.availableFrom!, { day: 'numeric', month: 'short' })}`
                  : 'Terisi'}
            </span>
          </div>
          <SheetDescription>
            Lantai {room.floor} · {type.name} · <strong>{formatRupiah(room.price)}</strong>/bulan
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-5 px-4 pb-8">
          <div className="overflow-hidden rounded-xl border bg-card">
            <img
              src={cdn(type.image, 600)}
              alt={`Foto ${type.name}`}
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="space-y-2.5 p-3.5 text-sm">
              <p className="font-medium text-foreground">{type.tagline}</p>
              {type.note && (
                <p className="rounded-lg bg-secondary/80 px-2.5 py-1.5 text-xs italic text-muted-foreground">
                  Catatan: {type.note}
                </p>
              )}
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Fasilitas Kamar & Kos
                </p>
                <ul className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                  {type.features.map((f) => (
                    <li key={f} className="flex items-start gap-1.5">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
                      <span>{f}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-1.5">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
                    <span>Listrik, Air & Wi-Fi Gratis</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {!isAvailable ? (
            <div className="rounded-xl border bg-muted p-4 text-sm text-muted-foreground">
              Kamar ini sedang <strong>{room.status === 'terisi' ? 'Terisi' : `Segera Kosong mulai ${formatDate(room.availableFrom!, { day: 'numeric', month: 'long' })}`}</strong>. Silakan pilih kamar berwarna hijau untuk pemesanan langsung atau isi formulir Daftar Tunggu di bawah.
            </div>
          ) : (
            <form onSubmit={handleBooking} className="space-y-4">
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-sm">
                <p className="font-semibold text-primary">Instruksi Pembayaran Sewa Bulan Pertama</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Transfer sebesar <strong>{formatRupiah(room.price)}</strong> ke:
                </p>
                <p className="mt-1 font-mono text-xs font-semibold">
                  {PAYMENT_INFO.bankName} {PAYMENT_INFO.accountNumber} a.n. {PAYMENT_INFO.accountHolder}
                </p>
                <p className="text-xs text-muted-foreground">{PAYMENT_INFO.eWallet}</p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bk-name">Nama Lengkap</Label>
                <Input id="bk-name" required value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Contoh: Rina Sihombing" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bk-phone">Nomor WhatsApp</Label>
                <Input id="bk-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0812xxxxxxxx" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bk-study">Kampus / Jurusan</Label>
                <Input id="bk-study" required value={study} onChange={(e) => setStudy(e.target.value)} placeholder="Contoh: UNAI · Teknik Informatika" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bk-date">Tanggal Rencana Masuk</Label>
                <Input id="bk-date" type="date" required value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label>Metode Pembayaran</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Transfer Bank">Transfer Bank ({PAYMENT_INFO.bankName})</SelectItem>
                    <SelectItem value="QRIS / E-Wallet">QRIS / DANA / GoPay</SelectItem>
                    <SelectItem value="Bayar di Tempat (DP)">Bayar di Tempat saat Survei</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bk-proof">Upload Bukti Transfer (Opsional jika bayar di tempat)</Label>
                <Input
                  id="bk-proof"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                {proofImage && (
                  <img
                    src={proofImage}
                    alt="Pratinjau bukti transfer"
                    className="mt-2 max-h-48 w-full rounded-lg border bg-muted/30 object-contain p-1"
                  />
                )}
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? 'Memproses Pesanan...' : 'Pesan Kamar & Konfirmasi ke WA'}
              </Button>
            </form>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
