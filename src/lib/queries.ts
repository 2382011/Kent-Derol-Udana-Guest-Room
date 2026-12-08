import { createServerFn } from '@tanstack/react-start';
import { sql } from './db';
import type { Room, Resident, RoomStatus } from './fixtures';

export const getRooms = createServerFn({ method: 'GET' }).handler(async () => {
  const rows = await sql`
    SELECT 
      id,
      number,
      floor,
      type,
      price,
      status,
      available_from AS "availableFrom"
    FROM rooms
    ORDER BY number ASC
  `;
  return rows as Room[];
});

export const getResidents = createServerFn({ method: 'GET' }).handler(async () => {
  const rows = await sql`
    SELECT 
      id,
      name,
      room_id AS "roomId",
      phone,
      study,
      check_in AS "checkIn",
      planned_out AS "plannedOut",
      guardian,
      note
    FROM residents
    ORDER BY room_id ASC
  `;
  return rows as Resident[];
});

export const updateRoomStatus = createServerFn({ method: 'POST' })
  .validator((data: { roomId: string; status: RoomStatus }) => data)
  .handler(async ({ data }) => {
    await sql`
      UPDATE rooms
      SET 
        status = ${data.status},
        available_from = ${data.status === 'kosong' ? null : sql`available_from`}
      WHERE id = ${data.roomId}
    `;
    return { ok: true };
  });

export interface BookingInput {
  roomId: string;
  guestName: string;
  phone: string;
  study: string;
  checkIn: string;
  paymentMethod: string;
  amount: number;
  proofImage?: string;
}

export const createBooking = createServerFn({ method: 'POST' })
  .validator((data: BookingInput) => data)
  .handler(async ({ data }) => {
    const check = await sql`SELECT status FROM rooms WHERE id = ${data.roomId}`;
    if (!check.length || check[0].status !== 'kosong') {
      throw new Error('Maaf, kamar ini baru saja dipesan orang lain.');
    }

    const id = `bk-${Date.now()}`;
    await sql`
      INSERT INTO bookings (id, room_id, guest_name, phone, study, check_in, payment_method, amount, proof_image, status)
      VALUES (${id}, ${data.roomId}, ${data.guestName}, ${data.phone}, ${data.study}, ${data.checkIn}, ${data.paymentMethod}, ${data.amount}, ${data.proofImage ?? null}, 'menunggu')
    `;

    await sql`
      UPDATE rooms SET status = 'terisi' WHERE id = ${data.roomId}
    `;

    return { ok: true, bookingId: id };
  });

export interface Booking {
  id: string;
  roomId: string;
  guestName: string;
  phone: string;
  study: string;
  checkIn: string;
  paymentMethod: string;
  amount: number;
  proofImage?: string | null;
  status: 'menunggu' | 'diterima' | 'ditolak';
  createdAt: string;
}

export const getBookings = createServerFn({ method: 'GET' }).handler(async () => {
  const rows = await sql`
    SELECT
      id,
      room_id AS "roomId",
      guest_name AS "guestName",
      phone,
      study,
      check_in AS "checkIn",
      payment_method AS "paymentMethod",
      amount,
      proof_image AS "proofImage",
      status,
      created_at::text AS "createdAt"
    FROM bookings
    ORDER BY created_at DESC
  `;
  return rows as Booking[];
});

export const approveBooking = createServerFn({ method: 'POST' })
  .validator((data: { bookingId: string }) => data)
  .handler(async ({ data }) => {
    const rows = await sql`SELECT * FROM bookings WHERE id = ${data.bookingId}`;
    if (!rows.length) throw new Error('Pesanan tidak ditemukan.');
    const bk = rows[0];

    await sql`UPDATE bookings SET status = 'diterima' WHERE id = ${data.bookingId}`;
    await sql`UPDATE rooms SET status = 'terisi', available_from = NULL WHERE id = ${bk.room_id}`;

    const residentId = `p-${Date.now()}`;
    await sql`
      INSERT INTO residents (id, name, room_id, phone, study, check_in, note)
      VALUES (${residentId}, ${bk.guest_name}, ${bk.room_id}, ${bk.phone}, ${bk.study}, ${bk.check_in}, ${'Masuk via pemesanan online (' + bk.payment_method + ')'})
    `;

    return { ok: true };
  });

export const rejectBooking = createServerFn({ method: 'POST' })
  .validator((data: { bookingId: string }) => data)
  .handler(async ({ data }) => {
    const rows = await sql`SELECT room_id FROM bookings WHERE id = ${data.bookingId}`;
    if (!rows.length) throw new Error('Pesanan tidak ditemukan.');

    await sql`UPDATE bookings SET status = 'ditolak' WHERE id = ${data.bookingId}`;
    await sql`UPDATE rooms SET status = 'kosong', available_from = NULL WHERE id = ${rows[0].room_id}`;

    return { ok: true };
  });

  import type { Bill } from './fixtures';

export const getBills = createServerFn({ method: 'GET' }).handler(async () => {
  const rows = await sql`
    SELECT
      id,
      resident_id AS "residentId",
      period,
      due_date AS "dueDate",
      amount,
      status,
      paid_at AS "paidAt",
      method,
      proof
    FROM bills
    ORDER BY due_date ASC
  `;
  return rows as Bill[];
});

export const markBillPaid = createServerFn({ method: 'POST' })
  .validator((data: { billId: string; method: string; paidAt: string }) => data)
  .handler(async ({ data }) => {
    await sql`
      UPDATE bills
      SET
        status = 'lunas',
        method = ${data.method},
        paid_at = ${data.paidAt},
        proof = TRUE
      WHERE id = ${data.billId}
    `;
    return { ok: true };
  });
