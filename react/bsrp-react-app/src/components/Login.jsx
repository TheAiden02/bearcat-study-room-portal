import { useState } from 'react';
import { ADMIN_CREDENTIALS, STUDENT_PASSWORD, students } from '../data/DummyData';

// Set at build time (see deploy-web.yml and docker-compose.yml); falls back to a local API
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

{/* Sign-in page with hard-coded credentials */}
function Login({ onLogin, onSignup }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  {/* Validate credentials against dummy data */}
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    const enteredName = username.trim().toLowerCase();

    {/* Bearcat/Admin signs in as the first student so reservations have an owner */}
    {/*Checks admin credentials */}
    const isAdmin =
      enteredName === ADMIN_CREDENTIALS.username.toLowerCase() && 
      password === ADMIN_CREDENTIALS.password;

    {/* Student login name is firstName + "Admin" (e.g. ElijahAdmin); the ER Username also works */}
    {/*Finds the student or assigns the first student to admin */}
    const student = isAdmin
      ? students[0]
      : students.find(
          (item) =>
            enteredName === `${item.FirstName}Admin`.toLowerCase() || 
            enteredName === item.Username.toLowerCase()
        );

    {/* Validate student credentials */}
    if (!student || (!isAdmin && password !== STUDENT_PASSWORD)) {
      setError('Username or password is incorrect.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', 
        },
        body: JSON.stringify({ 
          user_email: student.UCEmail,
        }),
    });

      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || 'Login failed.');
        return;
      }

      onLogin(student);

    } catch (error) {
      setError('An error occurred during login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Bearcat Study Portal</h1>
        <p className="muted">Sign in to reserve a study room.</p>

        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          value={username}
          autoComplete="username"
          onChange={(event) => setUsername(event.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          autoComplete="current-password"
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        {error && <p className="form-error" role="alert">{error}</p>}

        {/* Button is disabled when loading to prevent multiple submissions */}
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <div className="signup-link">
          <p className="muted">Don't have an account?</p>
           <button
            type="button"
            className="btn btn-outline"
            onClick={onSignup}
          >
            Sign Up
          </button>
        </div>
      </form>
    </main>
  );
}

export default Login;