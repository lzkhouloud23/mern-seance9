import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';

export default function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const navClass = ({ isActive }) => isActive ? 'nav-link active' : 'nav-link';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return <header style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '14px 20px' }}>
    <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <h1 style={{ fontSize: '1.2rem' }}>Polytech Portal -- MERN S9</h1>
      <nav style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <NavLink to="/" end className={navClass}>Home</NavLink>
        <NavLink to="/articles" className={navClass}>Articles (API)</NavLink>
        {user ? <>
          <NavLink to="/nouveau" className={navClass}>+ Publish</NavLink>
          <span>{user.name}</span>
          <button type="button" onClick={handleLogout}>Logout</button>
        </> : <>
          <NavLink to="/login" className={navClass}>Login</NavLink>
          <NavLink to="/register" className={navClass}>Register</NavLink>
        </>}
      </nav>
    </div>
  </header>;
}
