// frontend/src/App.jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';

import Home from './screens/Home.jsx';
import PostTask from './screens/PostTask.jsx';
import TaskList from './screens/TaskList.jsx';
import OfferList from './screens/OfferList.jsx';
import MySentOffers from './screens/MySentOffers.jsx'; // NEW
import Profile from './screens/Profile.jsx';
import Login from './screens/Login.jsx';
import Signup from './screens/Signup.jsx';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/post-task" element={<PostTask />} />
          <Route path="/tasks" element={<TaskList />} />
          <Route path="/offers" element={<OfferList />} />
          <Route path="/my-sent-offers" element={<MySentOffers />} /> {/* NEW */}
          <Route path="/profile/:id" element={<Profile />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;