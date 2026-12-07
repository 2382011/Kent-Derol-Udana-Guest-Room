import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'
import { Copy, MessageCircle, Pin, Send } from 'lucide-react'
import { Avatar, PageTitle } from '@/components/admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useAdmin } from '@/lib/admin-store'
import { ANNOUNCEMENT_TEMPLATES, KOS, type TicketStatus } from '@/lib/fixtures'
import { formatDate, residentOf, waLink } from '@/lib/format'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/admin/komunikasi')({
  component: Communication,
})

function Communication() {
  const { tickets } = useAdmin()
  const open = tickets.filter((t) => t.status !== 'selesai').length
  return (
    <>
      <PageTitle title="Komunikasi" subtitle="Pengumuman untuk WA Group dan keluhan dari penghuni, di satu tempat." />
      <Tabs defaultValue="pengumuman">
        <TabsList className="mb-4">
          <TabsTrigger value="pengumuman">Pengumuman</TabsTrigger>
          <TabsTrigger value="keluhan">Keluhan {open > 0 && `(${open})`}</TabsTrigger>
        </TabsList>
        <TabsContent value="pengumuman">
          <Announcements />
        </TabsContent>
        <TabsContent value="keluhan">
          <Tickets />
        </TabsContent>
      </Tabs>
    </>
  )
}

const groupText = (title: string, body: string) => `📢 *${title}*\n\n${body}\n\n— ${KOS.owner}, ${KOS.shortName}`

function Announcements() {
  const { announcements, addAnnouncement } = useAdmin()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  function publish() {
    if (!title.trim() || !body.trim()) {
      toast.error('Isi judul dan isi pengumuman dulu.')
      return
    }
    addAnnouncement({ title, body })
    const text = groupText(title, body)
    navigator.clipboard?.writeText(text).catch(() => {})
    window.open(waLink('', text), '_blank', 'noopener')
    toast.success('Pengumuman disimpan', { description: 'Teks sudah disalin — pilih WA Group penghuni untuk mengirim.' })
    setTitle('')
    setBody('')
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <section className="h-fit rounded-xl border bg-card p-4 shadow-xs sm:p-5">
        <h2 className="font-sans text-base font-semibold">Tulis pengumuman</h2>
        <p className="mb-4 text-xs text-muted-foreground">Mulai dari template untuk pengingat yang sering diulang.</p>
        <div className="mb-4 flex flex-wrap gap-2">
          {ANNOUNCEMENT_TEMPLATES.map((t) => (
            <button
              key={t.title}
              type="button"
              onClick={() => {
                setTitle(t.title)
                setBody(t.body)
              }}
              className="rounded-full border bg-secondary px-3 py-1.5 text-xs hover:border-primary"
            >
              {t.title}
            </button>
          ))}
        </div>
        <div className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="an-title">Judul</Label>
            <Input id="an-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="cth. Pemadaman listrik Sabtu" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="an-body">Isi</Label>
            <Textarea id="an-body" value={body} onChange={(e) => setBody(e.target.value)} rows={6} placeholder="Tulis pesan untuk semua penghuni…" />
          </div>
          <Button onClick={publish}>
            <Send /> Simpan & kirim ke WA Group
          </Button>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-sans text-base font-semibold">Riwayat pengumuman</h2>
        <ul className="space-y-3">
          {announcements.map((a) => (
            <li key={a.id} className="rounded-xl border bg-card p-4 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 font-medium">
                    {a.pinned && <Pin className="size-3.5 text-accent" aria-label="Disematkan" />}
                    {a.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatDate(a.date, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Salin teks pengumuman"
                  onClick={() => {
                    navigator.clipboard?.writeText(groupText(a.title, a.body)).then(
                      () => toast.success('Teks disalin'),
                      () => toast.error('Gagal menyalin'),
                    )
                  }}
                >
                  <Copy />
                </Button>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{a.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

const STATUSES: { id: TicketStatus; label: string }[] = [
  { id: 'baru', label: 'Baru' },
  { id: 'diproses', label: 'Diproses' },
  { id: 'selesai', label: 'Selesai' },
]

function Tickets() {
  const { tickets, setTicketStatus } = useAdmin()
  const [filter, setFilter] = useState<'aktif' | 'selesai'>('aktif')
  const list = tickets.filter((t) => (filter === 'aktif' ? t.status !== 'selesai' : t.status === 'selesai'))

  return (
    <div>
      <div className="mb-3 flex gap-2">
        {(['aktif', 'selesai'] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-medium capitalize',
              filter === f ? 'border-primary bg-primary text-primary-foreground' : 'bg-card',
            )}
          >
            {f}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground">
          {filter === 'aktif' ? 'Tidak ada keluhan aktif. 👍' : 'Belum ada keluhan yang selesai.'}
        </p>
      ) : (
        <ul className="space-y-3">
          {list.map((t) => {
            const res = residentOf(t.residentId)
            return (
              <li key={t.id} className="rounded-xl border bg-card p-4 shadow-xs">
                <div className="flex items-start gap-3">
                  <Avatar name={res.name} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{res.name}</span>{' '}
                      <span className="text-muted-foreground">· Kamar {res.roomId}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <span className="mr-1.5 rounded bg-secondary px-1.5 py-0.5 font-medium text-secondary-foreground">{t.category}</span>
                      {formatDate(t.createdAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="mt-2 text-sm">{t.message}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                  <div className="flex rounded-lg border p-0.5" role="radiogroup" aria-label="Status keluhan">
                    {STATUSES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        role="radio"
                        aria-checked={t.status === s.id}
                        onClick={() => {
                          setTicketStatus(t.id, s.id)
                          if (s.id === 'selesai') toast.success('Keluhan ditandai selesai')
                        }}
                        className={cn(
                          'rounded-md px-2.5 py-1 text-xs',
                          t.status === s.id ? 'bg-primary font-semibold text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <a
                      href={waLink(res.phone, `Halo ${res.name.split(' ')[0]}, terima kasih laporannya soal "${t.message}". `)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle /> Balas
                    </a>
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
