import React, { useEffect, useState } from 'react';
import { AuthProvider } from './auth/AuthContext';
import Home from './pages/Home';
import Login from './auth/Login';
import Signup from './auth/Signup';
import './App.css';

function App() {
  const [view, setView] = useState('login');
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      setView('home');
    } else {
      localStorage.removeItem('token');
      setView('login');
    }
  }, [token]);

  // Setup Firebase notifications (non-blocking)
  useEffect(() => {
    async function setupNotifications() {
      if (!token) return;
      
      try {
        const { initFirebaseMessaging, subscribeToForegroundMessages } = await import('./firebase');
        const { registerFcmToken } = await import('./api');
        
        if (!navigator.serviceWorker) {
          console.log('Service Workers not supported');
          return;
        }

        const registration = await navigator.serviceWorker.register(new URL('./firebase-messaging-sw.js', import.meta.url));
        const fcmToken = await initFirebaseMessaging(registration);
        if (fcmToken) {
          await registerFcmToken(fcmToken).catch(err => console.log('FCM registration error:', err));
        }

        subscribeToForegroundMessages((payload) => {
          if (Notification.permission === 'granted') {
            new Notification(payload.notification?.title || 'New message', {
              body: payload.notification?.body || 'You have a new message',
              icon: '/favicon.ico',
            });
          }
        });
      } catch (error) {
        console.warn('Notification setup failed (non-blocking):', error.message);
      }
    }

    setupNotifications();
  }, [token]);

  return (
    <AuthProvider value={{ token, setToken }}>
      <div className="app-shell">
        {token ? (
          <Home onLogout={() => setToken(null)} />
        ) : view === 'signup' ? (
          <Signup onSwitchLogin={() => setView('login')} setToken={setToken} />
        ) : (
          <Login onSwitchSignup={() => setView('signup')} setToken={setToken} />
        )}
      </div>
    </AuthProvider>
  );
}

export default App;
