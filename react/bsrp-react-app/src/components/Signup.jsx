import { useState } from "react";

function Signup({ onSignup, onBackToLogin }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) { 
        setError("All fields are required.");
        return;
    }

    if (!email.trim().toLowerCase().endsWith('@mail.uc.edu')) {
        setError('Please enter a valid UC email address.');
        return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    {/* Sends student registration information to the backend */}
    {/* Doesn't send password due to backend currentlynot storing passwords */}

    try {
        const response = await fetch('http://localhost:8000/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                first_name: firstName.trim(),
                last_name: lastName.trim(),
                user_email: email.trim().toLowerCase(),
            }),
        });
        
        const data = await response.json().catch(() => null);
        
        {/* Displays error message if the signup request fails */}
        if (!response.ok) {
            setError(typeof data.detail === 'string' ? data.detail : 'Signup failed.');
            return;
        }

        {/* Returns to login page after successful signup */}
        onBackToLogin();
        
        } catch (error) {
            setError('An error occured during signup. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="login-page">
            <form className="login-card" onSubmit={handleSubmit}>
                <h1>Bearcat Study Portal</h1>
                <p className="muted">Sign up to reserve a study room.</p>

                <label htmlFor="firstName">First Name</label>
                <input
                    id="firstName"
                    type="text"
                    value={firstName}
                    autoComplete="given-name"
                    onChange={(event) => setFirstName(event.target.value)}
                    required
                />

                <label htmlFor="lastName">Last Name</label>
                <input
                    id="lastName"
                    type="text"
                    value={lastName}
                    autoComplete="family-name"
                    onChange={(event) => setLastName(event.target.value)}
                    required
                />

                <label htmlFor="email">UC Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    autoComplete="email"
                    onChange={(event) => setEmail(event.target.value)}
                    required
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    autoComplete="new-password"
                    onChange={(event) => setPassword(event.target.value)}
                    required
                />

                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    autoComplete="new-password"
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                />

                {error && <p className="form-error" role="alert">{error}</p>}

                {/* Button is disabled when loading to prevent multiple submissions */}
                <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={loading}
                >
                    {loading ? 'Signing up...' : 'Sign Up'}
                </button>

                <button
                    type="button"
                    className="btn btn-outline"
                    onClick={onBackToLogin}
                >
                    Back to Sign In
                </button>
            </form>
        </main>
    );
}
       
export default Signup;


