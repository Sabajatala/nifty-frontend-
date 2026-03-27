// frontend/src/screens/TaskList.jsx (full updated file, with private chat)
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';
import Chat from '../components/Chat';

const TaskList = () => {
  const { user, logout } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [locationFilter, setLocationFilter] = useState('');
  const [error, setError] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [offers, setOffers] = useState([]);
  const [userOffers, setUserOffers] = useState([]); // Now includes full offer objects
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [chatOfferId, setChatOfferId] = useState(null); // Changed to chatOfferId

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/tasks?location=${locationFilter}`, {
          headers: { 'x-auth-token': localStorage.getItem('token') },
        });
        setTasks(res.data);
      } catch (err) {
        setError('Failed to fetch tasks. Please try again.');
        console.error('Task fetch error:', err);
      }
    };
    fetchTasks();
  }, [locationFilter]);

  useEffect(() => {
    const fetchUserOffers = async () => {
      const token = localStorage.getItem('token');
      if (!token || !user) return;
      try {
        const res = await axios.get('http://localhost:5000/api/offers/my-sent', {
          headers: { 'x-auth-token': token },
        });
        setUserOffers(res.data); // Full offers
      } catch (err) {
        console.error('User offers fetch error:', err);
      }
    };
    fetchUserOffers();
  }, [user]);

  const handleOffer = async (taskId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('No authentication token found. Please log in.');
      return;
    }
    try {
      const res = await axios.post(
        'http://localhost:5000/api/offers',
        { taskId },
        { headers: { 'x-auth-token': token } }
      );
      alert('Offer sent!');
      setUserOffers([...userOffers, res.data]); // Add new offer
    } catch (err) {
      setError(`Failed to send offer: ${err.response?.data?.message || err.message}`);
      console.error('Offer error:', err.response?.data || err);
    }
  };

  const handleViewOffers = async (taskId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Please log in for setting offer.');
      return;
    }
    try {
      const res = await axios.get(`http://localhost:5000/api/offers/task/${taskId}`, {
        headers: { 'x-auth-token': token },
      });
      const filteredOffers = res.data.filter(offer => offer.helper._id.toString() !== user.id);
      setOffers(filteredOffers);
      setSelectedTask(taskId);
    } catch (err) {
      setError(`Failed to fetch offers: ${err.response?.data?.message || err.message}`);
      console.error('Offers fetch error:', err);
    }
  };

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
      setSelectedTask(null);
      setOffers([]);
    } catch (err) {
      setError(`Failed to accept offer: ${err.response?.data?.message || err.message}`);
      console.error('Accept offer error:', err);
    }
  };

  const closeModal = () => {
    setSelectedTask(null);
    setOffers([]);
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

      {/* Hero Section with Task List */}
      <div className="hero">
        {error && <div className="error">{error}</div>}
        <div className="funky-card">
          <h2 className="funky-title">Available Tasks! 🎉</h2>
          <input
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Filter by Location"
            className="funky-input mb-4"
          />
          {tasks.length > 0 ? (
            tasks.map((task) => {
              const userOfferForTask = userOffers.find(o => o.task._id === task._id);
              return (
                <div key={task._id} className="task-block">
                  <h3 className="text-xl font-bold text-caput-mortuum">
                    {task.title} - ${task.budget}
                  </h3>
                  <p className="text-coffee">{task.description}</p>
                  <p className="text-sm text-slate-gray">Location: {task.location}</p>
                  <p className="text-sm text-slate-gray">Posted by: {task.poster.name}</p>
                  {user && user.id !== task.poster._id && !userOfferForTask && (
                    <button
                      onClick={() => handleOffer(task._id)}
                      className="funky-button mt-2 w-full"
                    >
                      Offer Help
                    </button>
                  )}
                  {user && user.id === task.poster._id && (
                    <button
                      onClick={() => handleViewOffers(task._id)}
                      className="funky-button mt-2 w-full"
                    >
                      View Offers
                    </button>
                  )}
                  {userOfferForTask && (
                    <button
                      onClick={() => setChatOfferId(userOfferForTask._id)}
                      className="funky-button mt-2 w-full"
                    >
                      Open Private Chat
                    </button>
                  )}
                </div>
              );
            })
          ) : (
            <p className="text-slate-gray">No tasks available.</p>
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

      {/* Modal for Offers */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="funky-card p-4">
            <h2 className="funky-title mb-4">Offers for {tasks.find(t => t._id === selectedTask)?.title}</h2>
            {error && <div className="error mb-4">{error}</div>}
            {offers.length > 0 ? (
              offers.map((offer) => (
                <div key={offer._id} className="border-b py-2">
                  <p className="text-slate-gray"><strong>Offered by:</strong> {offer.helper.name} {offer.helper.rating ? `(Rating: ${offer.helper.rating})` : ''}</p>
                  <button
                    onClick={() => handleAcceptOffer(offer._id)}
                    className="funky-button mt-2 w-full"
                  >
                    Accept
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
              <p className="text-slate-gray">No offers from other users yet.</p>
            )}
            <button onClick={closeModal} className="funky-button mt-4 w-full">Close</button>
          </div>
        </div>
      )}

      {/* Chat Modal */}
      {chatOfferId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Chat offerId={chatOfferId} onClose={() => setChatOfferId(null)} />
        </div>
      )}
    </div>
  );
};

export default TaskList;