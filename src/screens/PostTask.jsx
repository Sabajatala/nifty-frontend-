// frontend/src/screens/PostTask.jsx
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

const PostTask = () => {
  const { user, logout } = useContext(AuthContext);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(user?.location || '');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    await axios.post('http://localhost:5000/api/tasks', { title, description, location, budget: Number(budget), deadline }, {
      headers: { 'x-auth-token': token }
    });
    navigate('/tasks');
  };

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

      {/* Hero Section with PostTask Form */}
      <div className="hero">
        <div className="funky-card">
          <h2 className="funky-title">Create a Task! 🎉</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="form-row">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task Title "
                className="funky-input"
                required
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your task"
                className="funky-input funky-textarea"
                required
              />
            </div>
            <div className="form-row">
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location (e.g., Town,Street..)"
                className="funky-input"
                required
              />
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="Budget (PKR)"
                className="funky-input"
                required
              />
            </div>
            <div className="form-row">
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="funky-input"
              />
              <div></div> {/* Placeholder for alignment */}
            </div>
            <button type="submit" className="funky-button w-full">
              Launch Task  🚀
            </button>
          </form>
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

export default PostTask;