// Calls to the FastAPI backend
import { toInputValue } from './utils/ReservationUtils';

// Set at build time (see deploy-web.yml and docker-compose.yml); falls back to a local API
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { token, body } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Could not reach the server. Please try again.', 0);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof data?.detail === 'string' ? data.detail : 'Something went wrong. Please try again.';
    throw new ApiError(message, response.status);
  }
  return data;
}

// The API stores campus wall-clock time, so send local time with no timezone
const toApiTime = (date) => `${toInputValue(date)}:00`;

const fromApi = (item) => ({
  ReservationID: item.ReservationID,
  RoomID: item.RoomID,
  ReservationStatus: item.ReservationStatus,
  StartTime: new Date(item.StartDateTime),
  EndTime: new Date(item.EndDateTime),
});

export const login = (email) => request('/login', { body: { user_email: email } });

// Rooms, every booked time, and the signed-in student's own reservations
export async function loadData(token) {
  const [rooms, booked, mine] = await Promise.all([
    request('/rooms', { token }),
    request('/get_reservations', { token }),
    request('/get_my_reservations', { token }),
  ]);
  const myIds = new Set(mine.map((item) => item.ReservationID));
  const others = booked.filter((item) => !myIds.has(item.ReservationID));
  return {
    rooms,
    reservations: [
      ...mine.map((item) => ({ ...fromApi(item), IsMine: true })),
      ...others.map((item) => ({ ...fromApi(item), IsMine: false })),
    ],
  };
}

export const createReservation = (token, roomId, start, end) =>
  request('/request_reservation', {
    token,
    body: { room_id: roomId, start_datetime: toApiTime(start), end_datetime: toApiTime(end) },
  });

export const updateReservation = (token, reservationId, start, end) =>
  request('/update_reservation', {
    token,
    body: { reservation_id: reservationId, new_start_datetime: toApiTime(start), new_end_datetime: toApiTime(end) },
  });

export const cancelReservation = (token, reservationId) =>
  request('/cancel_reservation', { token, body: { reservation_id: reservationId } });
