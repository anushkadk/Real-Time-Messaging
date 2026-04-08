import React, { useState } from 'react';
import { signupUser } from '../api';

function Signup({ setToken, onSwitchLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await signupUser({ name, email, password });
      setToken(response.data.token);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-panel">
      <h2>Create Account</h2>
      <form onSubmit={handleSubmit} className="auth-form">
        <div>
          <label>Full Name</label>
          <input 
            type="text"
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            required 
            placeholder="Enter your full name"
            disabled={loading}
          />
        </div>
        <div>
          <label>Email Address</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            placeholder="Enter your email"
            disabled={loading}
          />
        </div>
        <div>
          <label>Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            placeholder="Create a password"
            disabled={loading}
          />
        </div>
        {error && <p className="error-text">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
      <p className="small-text">
        Already have an account? <button type="button" className="link-button" onClick={onSwitchLogin}>Login here</button>
      </p>
    </div>
  );
}

export default Signup;
