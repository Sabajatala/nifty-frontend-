// frontend/src/screens/Profile.jsx
import React, { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';

// Error Boundary Component
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="main-content">
          <div className="funky-card">
            <h2 className="funky-title text-center">Something went wrong</h2>
            <p className="text-slate-gray text-center">Error: {this.state.error.message}</p>
            <button
              className="funky-button w-full mt-4"
              onClick={() => this.setState({ hasError: false })}
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No authentication token found');

        const userId = id || (user?.id ? user.id : null);
        if (!userId) {
          throw new Error('No user ID available to fetch profile');
        }

        const response = await axios.get(`http://localhost:5000/api/users/${userId}`, {
          headers: { 'x-auth-token': token },
        });
        setProfileUser(response.data);
      } catch (err) {
        setError(err.message || 'Failed to load profile');
        if (!id && user) navigate(`/profile/${user.id}`);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id, user, navigate]);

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

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{ color: 'red' }}>{error}</div>;
  if (!profileUser) return <div>Login for profile</div>;

  return (
    <ErrorBoundary>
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
                <Link to="/offers" className="nav-link">Offers</Link>
              </nav>
              <div className={`dropdown ${isDropdownOpen ? 'active' : ''}`}>
                <Link to="/" className="nav-link">Home</Link>
                <Link to="/tasks" className="nav-link">View Tasks</Link>
                <Link to="/post-task" className="nav-link">Post Tasks</Link>
                <Link to="/offers" className="nav-link">Offers</Link>
              </div>
              <div className="menu-toggle" onClick={toggleDropdown}>
                <i className="fas fa-bars"></i>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section with Profile Card */}
        <div className="hero">
          <div className="funky-card profile-card"> {/* Added profile-card class */}
            {profileUser && (
              <>
                {/* Small GIF at the top center */}
                <div className="avatar-container">
                  <img
                    src="https://i.pinimg.com/originals/0b/f2/ba/0bf2baebc370e83b26b1e5ef6a558f07.gif"
                    alt="User Avatar"
                    className="avatar"
                  />
                </div>
                <h2 className="funky-title text-center">Profile: {profileUser.name}</h2>
                <div className="space-y-6">
                  <div className="form-row">
                    <input
                      value={profileUser.email}
                      readOnly
                      placeholder="Email"
                      className="funky-input"
                    />
                    <div></div>
                  </div>
                  <div className="form-row">
                    <input
                      value={profileUser.location || ''}
                      readOnly
                      placeholder="Location"
                      className="funky-input"
                    />
                    <div></div>
                  </div>
                  {user?.id === profileUser._id && (
                    <button
                      className="funky-button w-full"
                      onClick={() => navigate('/edit-profile')}
                    >
                      Edit Profile 🚀
                    </button>
                  )}
                </div>
              </>
            )}
            {loading && <div>Loading...</div>}
            {error && <div className="error">{error}</div>}
            {!profileUser && !loading && <div>No profile found</div>}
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
    </ErrorBoundary>
  );
};

export default Profile;