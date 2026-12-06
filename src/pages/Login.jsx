import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';

export default function Login() {
  const [email, setEmail] = useState('khouloud@polytecsousse.tn');
  const [password, setPassword] = useState('mern2026');
  const [erreur, setErreur] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setErreur('');
      const res = await api.post('/auth/login', { email, password });
      dispatch(loginSuccess({ token: res.data.token, user: res.data.user }));
      navigate('/articles');
    } catch (error) {
      setErreur(error.response?.data?.message || 'Invalid credentials.');
    }
  };

  return <section className="auth-card">
    <h2>Sign in</h2>
    {erreur && <p role="alert" className="error-message">{erreur}</p>}
    <form onSubmit={handleSubmit}>
      <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
      <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
      <button type="submit">Login</button>
    </form>
    <p>No account? <Link to="/register">Register</Link></p>
  </section>;
}
