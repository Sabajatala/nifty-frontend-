import React, { useReducer, useEffect, useRef } from 'react';
import axios from 'axios';
import socket from '../utils/socket';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';

// Reducer for efficient state management
const chatReducer = (state, action) => {
  switch (action.type) {
    case 'SET_MESSAGES':
      // Merge new messages, avoid duplicates
      const newMessages = action.payload.filter(
        (newMsg) => !state.messages.some((msg) => msg._id === newMsg._id)
      );
      return { ...state, messages: [...state.messages, ...newMessages], error: null };
    case 'ADD_MESSAGE':
      if (!state.messages.some((msg) => msg._id === action.payload._id)) {
        return { ...state, messages: [...state.messages, action.payload] };
      }
      return state;
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_NEW_MESSAGE':
      return { ...state, newMessage: action.payload };
    default:
      return state;
  }
};

const Chat = ({ offerId, onClose }) => {
  const { user } = useContext(AuthContext);
  const [state, dispatch] = useReducer(chatReducer, {
    messages: [],
    newMessage: '',
    error: null,
  });
  const messagesEndRef = useRef(null);

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages]);

  // Fetch messages
  const fetchMessages = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      dispatch({ type: 'SET_ERROR', payload: 'Please log in to view chat.' });
      return;
    }
    try {
      const res = await axios.get(`http://localhost:5000/api/chat/offer/${offerId}`, {
        headers: { 'x-auth-token': token },
      });
      console.log('Fetched messages:', JSON.stringify(res.data, null, 2));
      dispatch({ type: 'SET_MESSAGES', payload: res.data });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.msg || 'Failed to fetch chat history' });
      console.error('Chat fetch error:', err);
    }
  };

  // Socket.io setup
  useEffect(() => {
    console.log('Setting up socket for offerId:', offerId);

    if (!socket.connected) {
      socket.connect();
    }

    fetchMessages();

    socket.emit('joinOfferChat', offerId);
    console.log('Emitted joinOfferChat for offerId:', offerId);

    socket.on('receiveMessage', (message) => {
      console.log('Received message:', JSON.stringify(message, null, 2));
      dispatch({ type: 'ADD_MESSAGE', payload: message });
    });

    socket.on('error', (errMsg) => {
      console.error('Socket error:', errMsg);
      dispatch({ type: 'SET_ERROR', payload: errMsg });
    });

    socket.on('reconnect', () => {
      console.log('Socket reconnected, rejoining room:', offerId);
      socket.emit('joinOfferChat', offerId);
      fetchMessages();
    });

    socket.on('connect', () => {
      console.log('Socket connected in Chat.jsx, joining room:', offerId);
      socket.emit('joinOfferChat', offerId);
    });

    return () => {
      socket.off('receiveMessage');
      socket.off('error');
      socket.off('reconnect');
      socket.off('connect');
      console.log('Cleaned up socket listeners for offerId:', offerId);
    };
  }, [offerId]);

  const sendMessage = () => {
    if (state.newMessage.trim()) {
      console.log('Sending message:', state.newMessage, 'for offerId:', offerId);
      socket.emit('sendMessage', { offerId, message: state.newMessage });
      dispatch({ type: 'SET_NEW_MESSAGE', payload: '' });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="funky-card p-4">
      <h2 className="funky-title mb-4">Private Chat</h2>
      {state.error && <div className="error mb-4">{state.error}</div>}
      <div className="chat-container" style={{ background: 'white' }}>
        {state.messages.map((msg, index) => (
          <div
            key={msg._id || index}
            className={`chat-message py-2 border-b ${msg.sender?._id === user?.id ? 'text-right' : 'text-left'}`}
          >
            <div className="sender-name" style={{ fontSize: '0.8rem', color: 'gray' }}>
              {msg.sender?.name || 'Unknown'}
            </div>
            <div
              className="message-text"
              style={{
                background: msg.sender?._id === user?.id ? '#e0f7fa' : '#f1f1f1',
                padding: '10px',
                borderRadius: '10px',
                display: 'inline-block',
                maxWidth: '70%',
              }}
            >
              {msg.message}
            </div>
            <small style={{ display: 'block', color: 'gray', fontSize: '0.7rem' }}>
              ({new Date(msg.createdAt).toLocaleString()})
            </small>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-4 flex">
        <input
          type="text"
          value={state.newMessage}
          onChange={(e) => dispatch({ type: 'SET_NEW_MESSAGE', payload: e.target.value })}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          className="funky-input flex-1 mr-2"
        />
        <button onClick={sendMessage} className="funky-button">Send</button>
      </div>
      <button onClick={onClose} className="funky-button mt-4 w-full">Close Chat</button>
    </div>
  );
};

export default Chat;