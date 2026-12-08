import { createFileRoute, Link, Outlet, redirect, useNavigate } from '@tanstack/react-router'
import { BedDouble, CalendarCheck, ExternalLink, LayoutDashboard, LogOut, Megaphone, Receipt, Users } from 'lucide-react'
import { toast } from 'sonner'
import { AdminStoreProvider, useAdmin } from '@/lib/admin-store'
import { checkAdminAuth, logoutAdmin } from '@/lib/auth'
import { KOS } from '@/lib/fixtures'
import { billState } from '@/lib/format'

export const Route = createFileRoute('/admin')({
  beforeLoad: async () => {
    const isAuth = await checkAdminAuth()
    if (!isAuth) throw redirect({ to: '/login' })
  },
  head: () => ({ meta: [{ title: `Pengelola · ${KOS.name}` }] }),
  component: AdminLayout,
})

const NAV = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutDashboard, exact: true },
  { to: '/admin/pesanan', label: 'Pesanan', icon: CalendarCheck },
  { to: '/admin/tagihan', label: 'Tagihan', icon: Receipt },
  { to: '/admin/penghuni', label: 'Penghuni', icon: Users },
  { to: '/admin/kamar', label: 'Kamar', icon: BedDouble },
  { to: '/admin/komunikasi', label: 'Komunikasi', icon: Megaphone },
] as const

function AdminLayout() {
  const navigate = useNavigate()

  async function handleLogout() {
    await logoutAdmin()
    toast.success('Anda telah keluar')
    await navigate({ to: '/login' })
  }

  return (
    <AdminStoreProvider>
      <div className="min-h-screen bg-muted/40 md:flex">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar p-4 text-sidebar-foreground md:flex">
          <Brand />
          <nav className="mt-8 flex flex-col gap-1" aria-label="Menu pengelola">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: 'exact' in n }}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm opacity-80 transition-colors hover:bg-sidebar-accent hover:opacity-100 data-[status=active]:bg-sidebar-accent data-[status=active]:font-semibold data-[status=active]:opacity-100 motion-reduce:transition-none"
              >
                <n.icon className="size-4" />
                {n.label}
                {n.to === '/admin/tagihan' && <OverdueDot />}
              </Link>
            ))}
          </nav>
          <div className="mt-auto space-y-3">
            <Link to="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm opacity-70 hover:opacity-100">
              <ExternalLink className="size-4" /> Lihat halaman publik
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm opacity-75 transition-colors hover:bg-sidebar-accent hover:opacity-100"
            >
              <LogOut className="size-4" /> Keluar
            </button>
            <div className="flex items-center gap-3 rounded-lg bg-sidebar-accent p-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold">BS</span>
              <div className="text-sm leading-tight">
                <p className="font-medium">{KOS.owner}</p>
                <p className="text-xs opacity-70">Pemilik</p>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-sidebar px-4 text-sidebar-foreground md:hidden">
            <Brand compact />
            <div className="flex items-center gap-3">
              <Link to="/" className="text-xs opacity-75">
                Halaman publik
              </Link>
              <button type="button" onClick={handleLogout} className="text-xs opacity-75 hover:opacity-100">
                Keluar
              </button>
            </div>
          </header>
          <main className="mx-auto w-full max-w-content flex-1 px-4 pb-28 pt-6 sm:px-6 md:pb-10">
            <Outlet />
          </main>
        </div>

        <nav
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
          aria-label="Menu pengelola"
        >
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: 'exact' in n }}
              className="relative flex flex-col items-center gap-1 py-2.5 text-[11px] text-muted-foreground data-[status=active]:font-semibold data-[status=active]:text-primary"
            >
              <n.icon className="size-5" />
              {n.label}
              {n.to === '/admin/tagihan' && <OverdueDot className="absolute right-[calc(50%-16px)] top-1.5" />}
            </Link>
          ))}
        </nav>
      </div>
    </AdminStoreProvider>
  )
}

function OverdueDot({ className = 'ml-auto' }: { className?: string }) {
  const { bills } = useAdmin()
  const n = bills.filter((b) => billState(b).state === 'terlambat').length
  if (!n) return null
  return (
    <span className={`${className} flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-4 text-white`}>
      {n}
    </span>
  )
}

function Brand({ compact }: { compact?: boolean }) {
  return (
    <Link to="/admin" className="flex items-center gap-2">
      <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary font-display font-bold">K</span>
      <span className="leading-tight">
        <span className="block font-display text-sm font-semibold">Kent Derol-Udana</span>
        {!compact && <span className="block text-[10px] uppercase tracking-[0.18em] opacity-70">Panel Pengelola</span>}
      </span>
    </Link>
  )
}
