// frontend/src/screens/MySentOffers.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';
import Chat from '../components/Chat';

const MySentOffers = () => {
  const { user, logout } = useContext(AuthContext);
  const [offers, setOffers] = useState([]);
  const [error, setError] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [chatOfferId, setChatOfferId] = useState(null);

  useEffect(() => {
    const fetchOffers = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in.');
        return;
      }

      try {
        const res = await axios.get('http://localhost:5000/api/offers/my-sent', {
          headers: { 'x-auth-token': token },
        });
        console.log('Fetched offers:', JSON.stringify(res.data, null, 2)); // Detailed debug log
        setOffers(res.data);
      } catch (err) {
        setError(`Failed to fetch sent offers: ${err.response?.data?.msg || err.message}`);
        console.error('Sent offers fetch error:', err);
      }
    };
    fetchOffers();
  }, []);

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
           <img src="/img/download.png" alt="Nifty QuickTask Logo" className="logo" />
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

      {/* Hero Section with Sent Offer List */}
      <div className="hero">
        {error && <div className="error">{error}</div>}
        <div className="funky-card">
          <h2 className="funky-title">My Sent Offers! 🎉</h2>
          {offers.length > 0 ? (
            offers.map((offer) => (
              <div key={offer._id} className="offer-block">
                <h3 className="text-xl font-bold text-caput-mortuum">
                  {offer.task?.title || 'Task Not Found'} - ${offer.task?.budget || 'N/A'}
                </h3>
                <p className="text-coffee">{offer.task?.description || 'No description available'}</p>
                <p className="text-sm text-slate-gray">Location: {offer.task?.location || 'N/A'}</p>
                <p className="text-sm text-slate-gray">
                  Posted by: {offer.task?.poster?.name || 'Unknown'} {offer.task?.poster?.rating ? `(Rating: ${offer.task.poster.rating})` : ''}
                </p>
                <p className="text-sm text-slate-gray">Status: {offer.status || 'N/A'}</p>
                <button
                  onClick={() => setChatOfferId(offer._id)}
                  className="funky-button mt-2 w-full"
                  disabled={!offer.task || !offer.task.poster} // Disable chat if task/poster missing
                >
                  Open Private Chat
                </button>
              </div>
            ))
          ) : (
            <p className="text-slate-gray">No sent offers yet.</p>
          )}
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

      {/* Chat Modal */}
      {chatOfferId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Chat offerId={chatOfferId} onClose={() => setChatOfferId(null)} />
        </div>
      )}
    </div>
  );
};

export default MySentOffers;