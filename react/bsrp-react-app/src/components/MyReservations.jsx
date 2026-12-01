import { formatDate, formatTime } from '../utils/ReservationUtils';

// Retrieve the signed-in student's reservations from the API
// TODO: Connect to authentication token once API login is implemented
async function fetchMyReservations(token) {
  const response = await fetch(
    "http://127.0.0.1:8000/get_my_reservations",
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch reservations: ${response.status} ${response.statusText}`);
  }

  return await response.json();
}

// Lists the signed-in student's upcoming and previous reservations
function MyReservations({ reservations, rooms, onEdit, onCancel }) {
  const now = new Date();
  const isUpcoming = (item) => item.ReservationStatus === 'Active' && item.EndTime > now;

  const upcoming = reservations.filter(isUpcoming).sort((a, b) => a.StartTime - b.StartTime);
  const previous = reservations.filter((item) => !isUpcoming(item)).sort((a, b) => b.StartTime - a.StartTime);

  const getRoomNumber = (roomId) => rooms.find((room) => room.RoomID === roomId)?.RoomNumber ?? 'Unknown';

  // Single reservation card
  const renderCard = (item, showActions) => (
    <li key={item.ReservationID} className="reservation-card">
      <div>
        <strong>Room {getRoomNumber(item.RoomID)}</strong>
        <p>{formatDate(item.StartTime)}</p>
        <p>{formatTime(item.StartTime)} – {formatTime(item.EndTime)}</p>
        <p className="muted">{item.NoisePreference}{item.ReservationStatus === 'Cancelled' ? ' (Cancelled)' : ''}</p>
      </div>
      {showActions && (
        <div className="card-actions">
          <button type="button" className="btn btn-outline" onClick={() => onEdit(item)}>Edit</button>
          <button type="button" className="btn btn-primary" onClick={() => onCancel(item.ReservationID)}>Cancel</button>
        </div>
      )}
    </li>
  );

  return (
    <section className="panel">
      <h2>My reservations</h2>

      <h3>Upcoming</h3>
      {upcoming.length ? (
        <ul className="reservation-list">{upcoming.map((item) => renderCard(item, true))}</ul>
      ) : (
        <p className="muted">No upcoming reservations.</p>
      )}

      <h3>Previous</h3>
      {previous.length ? (
        <ul className="reservation-list">{previous.map((item) => renderCard(item, false))}</ul>
      ) : (
        <p className="muted">No previous reservations.</p>
      )}
    </section>
  );
}

export default MyReservations;
