// src/utils/socket.js
import io from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: {
    token: localStorage.getItem('token'),
  },
  autoConnect: true,
  reconnection: true, // Enable automatic reconnection
  reconnectionAttempts: Infinity, // Unlimited attempts
  reconnectionDelay: 100, // Start with 1 second delay
  reconnectionDelayMax: 5000, // Max 5 seconds delay
});

socket.on('connect_error', (err) => {
  console.error('Socket connection error:', err.message);
});

socket.on('reconnect', (attemptNumber) => {
  console.log('Socket reconnected after', attemptNumber, 'attempts');
});

export default socket;