import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ANNOUNCEMENTS,
  BILLS,
  RESIDENTS,
  TICKETS,
  TODAY,
  WAITLIST,
  type Announcement,
  type Bill,
  type Resident,
  type Ticket,
  type TicketStatus,
} from './fixtures'
import { getBills, getResidents, markBillPaid } from './queries'

interface AdminStore {
  bills: Bill[]
  residents: Resident[]
  tickets: Ticket[]
  announcements: Announcement[]
  waitlist: typeof WAITLIST
  markPaid: (billId: string, method: string) => Promise<void>
  setTicketStatus: (id: string, status: TicketStatus) => void
  addAnnouncement: (a: Pick<Announcement, 'title' | 'body'>) => void
}

const Ctx = createContext<AdminStore | null>(null)

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [bills, setBills] = useState<Bill[]>(BILLS)
  const [residents, setResidents] = useState<Resident[]>(RESIDENTS)
  const [tickets, setTickets] = useState(TICKETS)
  const [announcements, setAnnouncements] = useState(ANNOUNCEMENTS)

  useEffect(() => {
    Promise.all([getBills(), getResidents()])
      .then(([dbBills, dbResidents]) => {
        if (dbBills.length) setBills(dbBills)
        if (dbResidents.length) setResidents(dbResidents)
      })
      .catch(() => {
        // Gunakan data fallback jika gagal memuat
      })
  }, [])

  const value = useMemo<AdminStore>(
    () => ({
      bills,
      residents,
      tickets,
      announcements,
      waitlist: WAITLIST,
      markPaid: async (billId, method) => {
        const paidAt = new Date().toISOString().slice(0, 10)
        await markBillPaid({ data: { billId, method, paidAt } })
        setBills((bs) =>
          bs.map((b) =>
            b.id === billId
              ? { ...b, status: 'lunas' as const, paidAt, method, proof: true }
              : b,
          ),
        )
      },
      setTicketStatus: (id, status) =>
        setTickets((ts) => ts.map((t) => (t.id === id ? { ...t, status } : t))),
      addAnnouncement: (a) =>
        setAnnouncements((as) => [
          { ...a, id: `a${Date.now()}`, date: TODAY.toISOString().slice(0, 10) },
          ...as,
        ]),
    }),
    [bills, residents, tickets, announcements],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAdmin() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAdmin must be used inside AdminStoreProvider')
  return v
}
