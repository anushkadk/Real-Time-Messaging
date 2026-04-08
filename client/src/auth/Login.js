import React, { useState } from 'react';
import { loginUser } from '../api';

function Login({ setToken, onSwitchSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await loginUser({ email, password });
      setToken(response.data.token);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to login');
    }
  };

  return (
    <div className="auth-panel">
      <h2>Welcome Back</h2>
      <form onSubmit={handleSubmit} className="auth-form">
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Login</button>
        {error && <p className="error-text">{error}</p>}
      </form>
      <p className="small-text">
        New to the module? <button className="link-button" onClick={onSwitchSignup}>Create account</button>
      </p>
    </div>
  );
}

export default Login;
