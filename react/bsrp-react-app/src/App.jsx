import { useState } from 'react';
import './App.css';
import Login from './components/Login';
import Signup from './components/Signup';
import MyReservations from './components/MyReservations';
import ReservationNewEdit from './components/ReservationNewEdit.jsx';
import ErrorModal from './components/ErrorModal';
import { cancelReservation, createReservation, loadData, updateReservation } from './api';
import Map from './components/Map';
import {
  SLOT_MINUTES,
  ceilToSlot,
  formatTime,
  getRoomStatus,
  toInputValue,
} from './utils/ReservationUtils';

// Homepage: availability filter, room selector and occupied/empty controls
function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showSignup, setShowSignup] = useState(false);
  const [view, setView] = useState('home'); // 'home' | 'reservations'
  const [token, setToken] = useState(null);
  const [studyRooms, setStudyRooms] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [busy, setBusy] = useState(false); // true while a change is being saved
  const [roomIndex, setRoomIndex] = useState(0);
  const [filterValue, setFilterValue] = useState(() => toInputValue(ceilToSlot(new Date())));
  const [modal, setModal] = useState(null); // { type: 'reserve' | 'edit' | 'error', ... }

  const selectedRoom = studyRooms[roomIndex];
  const selectedTime = new Date(filterValue);
  const hasValidTime = !Number.isNaN(selectedTime.getTime());
  const roomStatus = hasValidTime && selectedRoom ? getRoomStatus(reservations, selectedRoom.RoomID, selectedTime) : null;

  /* ---------- Session ---------- */

  const handleLogout = () => {
    setCurrentUser(null);
    setToken(null);
    setStudyRooms([]);
    setReservations([]);
    setModal(null);
  };

  /* ---------- Modal helpers ---------- */

  const closeModal = () => setModal(null);
  const showError = (message) => setModal({ type: 'error', message });

  /* ---------- Server data ---------- */

  const handleApiError = (error) => {
    if (error.status === 401) return handleLogout(); // token expired: back to sign in
    return showError(error.message);
  };

  const refresh = async (authToken = token) => {
    try {
      const data = await loadData(authToken);
      setStudyRooms(data.rooms);
      setReservations(data.reservations);
    } catch (error) {
      handleApiError(error);
    }
  };

  // Save a change, then reload so the screen matches the database
  const save = async (change) => {
    setBusy(true);
    try {
      await change();
      closeModal();
      await refresh();
    } catch (error) {
      await refresh(); // someone else may have taken the slot
      handleApiError(error);
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = (student, authToken) => {
    setCurrentUser(student);
    setToken(authToken);
    setView('home');
    refresh(authToken);
  };

  const showView = (nextView) => {
    setView(nextView);
    refresh();
  };

  /* ---------- Room selector (incremental counter) ---------- */

  const changeRoom = (step) =>
    setRoomIndex((index) => (index + step + studyRooms.length) % studyRooms.length);

  /* ---------- Reservation actions ---------- */

  // Mark occupied: validate, then open the details confirmation pop-up
  const handleMarkOccupied = () => {
    if (!hasValidTime) return showError('Choose a valid date and time.');
    if (roomStatus.label !== 'Empty') return showError(roomStatus.reason);
    return setModal({ type: 'reserve' });
  };

  // Mark empty: ends the student's reservation at the selected time (no pop-up)
  const handleMarkEmpty = () => {
    if (busy) return undefined;
    if (!hasValidTime) return showError('Choose a valid date and time.');
    if (roomStatus.label === 'Unavailable') return showError(roomStatus.reason);
    if (roomStatus.label === 'Empty') return showError('This room is already empty.');

    const { reservation } = roomStatus;
    if (!reservation.IsMine) {
      return showError('This room is reserved by another student.');
    }
    return save(() =>
      selectedTime <= reservation.StartTime
        ? cancelReservation(token, reservation.ReservationID)
        : updateReservation(token, reservation.ReservationID, reservation.StartTime, selectedTime)
    );
  };

  const handleCreateReservation = ({ StartTime, EndTime }) =>
    save(() => createReservation(token, selectedRoom.RoomID, StartTime, EndTime));

  const handleUpdateReservation = ({ StartTime, EndTime }) =>
    save(() => updateReservation(token, modal.reservation.ReservationID, StartTime, EndTime));

  const handleCancelReservation = (reservationId) => save(() => cancelReservation(token, reservationId));

  /* ---------- Render ---------- */

  if (!currentUser) {
    if (showSignup) {
      return <Signup onBackToLogin={() => setShowSignup(false)}  />;
    }
    return <Login onLogin={handleLogin} onSignup={() => setShowSignup(true)} />;
  }

  const myReservations = reservations.filter((item) => item.IsMine);
  const statusClass = roomStatus ? `status-${roomStatus.label.toLowerCase()}` : '';
  const occupiedByYou = Boolean(roomStatus?.reservation?.IsMine);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Bearcat Study Portal</h1>
        <nav>
          <button type="button" className={view === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => showView('home')}>
            Home
          </button>
          <button
            type="button"
            className={view === 'reservations' ? 'nav-link active' : 'nav-link'}
            onClick={() => showView('reservations')}
          >
            My Reservations
          </button>
        </nav>
        <div className="user-info">
          <span>{currentUser.FirstName} {currentUser.LastName}</span>
          <button type="button" className="btn btn-light" onClick={handleLogout}>Sign out</button>
        </div>
      </header>

      <main className="app-main">
        {!selectedRoom ? (
          <section className="panel">
            <p className="muted">Loading rooms…</p>
            <button type="button" className="btn btn-outline" onClick={() => refresh()}>Retry</button>
          </section>
        ) : view === 'home' ? (
          <section className="panel">
            <h2>Room availability</h2>

            {/* Date and time filter */}
            <div className="filter">
              <label htmlFor="availability">Availability</label>
              <input
                id="availability"
                type="datetime-local"
                step={SLOT_MINUTES * 60}
                value={filterValue}
                onChange={(event) => setFilterValue(event.target.value)}
              />
            </div>

            {/* Room number counter */}
            <div className="room-selector" aria-label="Room selector">
              <button type="button" className="btn btn-outline" onClick={() => changeRoom(-1)} aria-label="Previous room">−</button>
              <div className="room-number">
                <span>Room {selectedRoom.RoomNumber}</span>
                <small>{roomIndex + 1} of {studyRooms.length}</small>
              </div>
              <button type="button" className="btn btn-outline" onClick={() => changeRoom(1)} aria-label="Next room">+</button>
            </div>

            {/* Room details and status */}
            <div className={`room-status ${statusClass}`}>
              <strong>{roomStatus ? roomStatus.label : 'Choose a date and time'}</strong>
              {roomStatus?.label === 'Occupied' && (
                <span>
                  Until {formatTime(roomStatus.reservation.EndTime)}
                  {occupiedByYou ? ' (your reservation)' : ''}
                </span>
              )}
              {roomStatus?.label === 'Unavailable' && <span>{roomStatus.reason}</span>}
            </div>
            <p className="muted">
              Capacity {selectedRoom.Capacity} · {selectedRoom.HasWhiteboard ? 'Whiteboard' : 'No whiteboard'} ·{' '}
              {selectedRoom.HasTV ? 'TV' : 'No TV'}
            </p>

            <div className="actions">
              <button type="button" className="btn btn-primary" onClick={handleMarkOccupied}>Mark occupied</button>
              <button type="button" className="btn btn-outline" onClick={handleMarkEmpty}>Mark empty</button>
            </div>
          </section>
        ) : (
          <MyReservations
            reservations={myReservations}
            rooms={studyRooms}
            onEdit={(reservation) => setModal({ type: 'edit', reservation })}
            onCancel={handleCancelReservation}
          />
        )}
        {/* <Map /> */}
      </main>

      {/* Pop-ups */}
      {modal?.type === 'reserve' && (
        <ReservationNewEdit
          room={selectedRoom}
          initialStart={selectedTime}
          reservations={reservations}
          busy={busy}
          onConfirm={handleCreateReservation}
          onCancel={closeModal}
        />
      )}
      {modal?.type === 'edit' && (
        <ReservationNewEdit
          room={studyRooms.find((room) => room.RoomID === modal.reservation.RoomID)}
          reservation={modal.reservation}
          initialStart={modal.reservation.StartTime}
          reservations={reservations}
          busy={busy}
          onConfirm={handleUpdateReservation}
          onCancel={closeModal}
        />
      )}
      {modal?.type === 'error' && <ErrorModal message={modal.message} onClose={closeModal} />}
    </div>
  );
}

export default App;
