// frontend/src/screens/Home.jsx
import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';

const Home = () => {
  const { user, logout } = useContext(AuthContext);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsDropdownOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="main-content">
      {/* Navigation Bar */}
      <header className="header">
        <div className="header-container">
          <div className="header-left">
            <img src="/src/img/download.png" alt="Nifty QuickTask Logo" className="logo" />
            <nav className="nav-links">
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/tasks" className="nav-link">View Tasks</Link>
              <Link to="/post-task" className="nav-link">Post Tasks</Link>
              <Link to="/offers" className="nav-link">Received Offers</Link>
              <Link to="/my-sent-offers" className="nav-link">My Sent Offers</Link>
            </nav>
            <div className={`dropdown ${isDropdownOpen ? 'active' : ''}`}>
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/tasks" className="nav-link">View Tasks</Link>
              <Link to="/post-task" className="nav-link">Post Tasks</Link>
              <Link to="/offers" className="nav-link">Received Offers</Link>
              <Link to="/my-sent-offers" className="nav-link">My Sent Offers</Link>
            </div>
            <div className="menu-toggle" onClick={toggleDropdown}>
              <i className="fas fa-bars"></i>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="hero">
        <h1 className="hero-title">Welcome to Nifty QuickTask!</h1>
        <p className="hero-subtitle">Get tasks done quick! 🌟</p>
        <div className="button-group">
          <Link to="/post-task" className="button-primary">Post a Task</Link>
          <Link to="/tasks" className="button-primary">Browse Tasks</Link>
        </div>
      </div>

      {/* User Section */}
      <div className={`user-section ${user ? 'logged-in' : 'logged-out'}`}>
        {user ? (
          <>
            <Link to={`/profile/${user.id}`} className="button-primary">Profile</Link>
            <button onClick={logout} className="button-primary">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="button-primary">Login</Link>
            <Link to="/signup" className="button-primary">Sign Up</Link>
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="footer">
        <p className="footer-text">© 2025 Nifty QuickTask. All rights reserved.</p>
        <div className="footer-links">
          <a href="/terms" className="footer-link">Terms of Service</a>
          <a href="/privacy" className="footer-link">Privacy Policy</a>
          <a href="/contact" className="footer-link">Contact Us</a>
        </div>
      </footer>
    </div>
  );
};

export default Home;