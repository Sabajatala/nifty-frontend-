// frontend/src/screens/OfferList.jsx (full updated file)
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';
import Chat from '../components/Chat';

const OfferList = () => {
  const { user, logout } = useContext(AuthContext);
  const [offers, setOffers] = useState([]);
  const [error, setError] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [chatOfferId, setChatOfferId] = useState(null); // Changed to chatOfferId

  useEffect(() => {
    const fetchOffers = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in.');
        return;
      }

      try {
        const res = await axios.get('http://localhost:5000/api/offers/user', {
          headers: { 'x-auth-token': token },
        });
        setOffers(res.data);
      } catch (err) {
        setError(`Failed to fetch offers: ${err.response?.data?.message || err.message}`);
        console.error('Offers fetch error:', err);
      }
    };
    fetchOffers();
  }, []);

  const handleAcceptOffer = async (offerId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('No authentication token found. Please log in.');
      return;
    }

    try {
      const res = await axios.put(
        `http://localhost:5000/api/offers/${offerId}/accept`,
        {},
        { headers: { 'x-auth-token': token } }
      );
      alert('Offer accepted!');
      const offer = offers.find(o => o._id.toString() === offerId);
      if (offer && offer.helper.whatsapp) {
        window.open(`https://wa.me/${offer.helper.whatsapp}`, '_blank');
      } else {
        setError('WhatsApp number not available.');
      }
      setOffers(offers.filter(o => o._id !== offerId));
    } catch (err) {
      setError(`Failed to accept offer: ${err.response?.data?.message || err.message}`);
      console.error('Accept offer error:', err);
    }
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
            <img src="/img/download.png" alt="Nifty QuickTask Logo" className="logo" />
            <nav className="nav-links">
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/tasks" className="nav-link">View Tasks</Link>
              <Link to="/post-task" className="nav-link">Post Tasks</Link>
              <Link to="/offers" className="nav-link">Received Offers</Link>
              <Link to="/my-sent-offers" className="nav-link">My Sent Offers</Link> {/* NEW */}
            </nav>
            <div className={`dropdown ${isDropdownOpen ? 'active' : ''}`}>
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/tasks" className="nav-link">View Tasks</Link>
              <Link to="/post-task" className="nav-link">Post Tasks</Link>
              <Link to="/offers" className="nav-link">Received Offers</Link>
              <Link to="/my-sent-offers" className="nav-link">My Sent Offers</Link> {/* NEW */}
            </div>
            <div className="menu-toggle" onClick={toggleDropdown}>
              <i className="fas fa-bars"></i>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section with Offer List */}
      <div className="hero">
        {error && <div className="error">{error}</div>}
        <div className="funky-card">
          <h2 className="funky-title">Received Offers! 🎉</h2>
          {offers.length > 0 ? (
            offers.map((offer) => (
              <div key={offer._id} className="offer-block">
                <h3 className="text-xl font-bold text-caput-mortuum">
                  Offer for: {offer.task.title} - ${offer.task.budget}
                </h3>
                <p className="text-coffee">{offer.task.description}</p>
                <p className="text-sm text-slate-gray">Location: {offer.task.location}</p>
                <p className="text-sm text-slate-gray">
                  Offered by: {offer.helper.name} {offer.helper.rating ? `(Rating: ${offer.helper.rating})` : ''}
                </p>
                <button
                  onClick={() => handleAcceptOffer(offer._id)}
                  className="funky-button mt-2 w-full"
                >
                  Accept Offer
                </button>
                <button
                  onClick={() => setChatOfferId(offer._id)}
                  className="funky-button mt-2 w-full"
                >
                  Open Private Chat
                </button>
              </div>
            ))
          ) : (
            <p className="text-slate-gray">No offers for your tasks yet.</p>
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

export default OfferList;