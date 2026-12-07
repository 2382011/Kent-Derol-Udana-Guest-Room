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
