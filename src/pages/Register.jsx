import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setErreur('');
      const res = await api.post('/auth/register', { name, email, password });
      dispatch(loginSuccess({ token: res.data.token, user: res.data.user }));
      navigate('/articles');
    } catch (error) {
      setErreur(error.response?.data?.message || 'Unable to create account.');
    }
  };

  return <section className="auth-card">
    <h2>Register an author</h2>
    {erreur && <p role="alert" className="error-message">{erreur}</p>}
    <form onSubmit={handleSubmit}>
      <label>Name<input value={name} onChange={(event) => setName(event.target.value)} required /></label>
      <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
      <label>Password<input type="password" minLength="6" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
      <button type="submit">Create account</button>
    </form>
    <p>Already registered? <Link to="/login">Login</Link></p>
  </section>;
}
