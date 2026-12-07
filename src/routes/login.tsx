import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { ArrowLeft, KeyRound, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { checkAdminAuth, loginAdmin } from '@/lib/auth'
import { KOS } from '@/lib/fixtures'

export const Route = createFileRoute('/login')({
  beforeLoad: async () => {
    const isAuth = await checkAdminAuth()
    if (isAuth) throw redirect({ to: '/admin' })
  },
  head: () => ({ meta: [{ title: `Masuk Pengelola · ${KOS.name}` }] }),
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!password) return

    setLoading(true)
    try {
      const res = await loginAdmin({ data: { password } })
      if (!res.ok) {
        toast.error(res.error || 'Gagal masuk')
        return
      }
      toast.success('Berhasil masuk ke Panel Pengelola')
      await navigate({ to: '/admin' })
    } catch {
      toast.error('Terjadi kesalahan saat masuk')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 px-4">
      <div className="w-full max-w-sm rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <KeyRound className="size-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold">Panel Pengelola</h1>
          <p className="mt-1 text-sm text-muted-foreground">{KOS.name}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Password Pengelola</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="Masukkan password..."
                className="pl-9"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                required
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Memeriksa...' : 'Masuk ke Dashboard'}
          </Button>
        </form>

        <div className="mt-6 border-t pt-4 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" /> Kembali ke halaman utama
          </Link>
        </div>
      </div>
    </div>
  )
}
