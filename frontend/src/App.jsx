import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { FaPlay, FaPause, FaFire, FaSmile, FaRegSadCry, FaBed, FaExclamationCircle, FaCalendarAlt, FaTimes, FaSignOutAlt } from 'react-icons/fa';
import './index.css';

const MOODS = [
  { id: 'happy', label: 'Happy', icon: <FaSmile />, color: '#fbc531', audio: 'https://cdn.pixabay.com/download/audio/2022/02/10/audio_fc48af67b2.mp3' },
  { id: 'sad', label: 'Sad', icon: <FaRegSadCry />, color: '#00a8ff', audio: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3' },
  { id: 'tired', label: 'Tired', icon: <FaBed />, color: '#718093', audio: 'https://cdn.pixabay.com/download/audio/2022/03/24/audio_3d1da6ae15.mp3' },
  { id: 'anxious', label: 'Anxious', icon: <FaExclamationCircle />, color: '#44bd32', audio: 'https://cdn.pixabay.com/download/audio/2021/08/04/audio_0625c1539c.mp3' },
];

const getCurrentPeriod = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  return 'night';
};

const RegistrationView = ({ onRegister }) => {
  const [mode, setMode] = useState('signup'); // 'signup' or 'login'
  const [username, setUsername] = useState('');
  const [isAvailable, setIsAvailable] = useState(null);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (username.length < 3) {
      setIsAvailable(null);
      return;
    }
    setIsChecking(true);
    const timer = setTimeout(() => {
      axios.get(`http://localhost:5000/api/check-username?username=${username}`)
        .then(res => {
          setIsAvailable(res.data.available);
          setIsChecking(false);
        })
        .catch(() => {
          // Fallback logic
          setIsAvailable(mode === 'signup' ? true : false);
          setIsChecking(false);
        });
    }, 500);
    return () => clearTimeout(timer);
  }, [username, mode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'signup' && isAvailable === true && username.length >= 3) {
      axios.post('http://localhost:5000/api/register', { username })
        .then(res => onRegister(res.data.username))
        .catch(err => alert(err.response?.data?.error || 'Registration failed'));
    } else if (mode === 'login' && isAvailable === false && username.length >= 3) {
      axios.post('http://localhost:5000/api/login', { username })
        .then(res => onRegister(res.data.username))
        .catch(err => alert(err.response?.data?.error || 'Login failed'));
    }
  };

  const isBtnDisabled = mode === 'signup' ? (isAvailable === false || isAvailable === null) : (isAvailable === true || isAvailable === null);

  return (
    <div className="app-container theme-default">
      <motion.div className="glass-card login-card" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center', gap: '20px' }}>
          <button
            type="button"
            style={{ background: 'transparent', border: 'none', color: mode === 'signup' ? '#fff' : '#aaa', cursor: 'pointer', fontSize: '1.4rem', fontWeight: mode === 'signup' ? 600 : 400, textDecoration: mode === 'signup' ? 'underline' : 'none' }}
            onClick={() => setMode('signup')}
          >Sign Up</button>
          <button
            type="button"
            style={{ background: 'transparent', border: 'none', color: mode === 'login' ? '#fff' : '#aaa', cursor: 'pointer', fontSize: '1.4rem', fontWeight: mode === 'login' ? 600 : 400, textDecoration: mode === 'login' ? 'underline' : 'none' }}
            onClick={() => setMode('login')}
          >Login</button>
        </div>
        <p style={{ marginBottom: '20px', opacity: 0.8 }}>
          {mode === 'signup' ? 'Create a unique username to start.' : 'Enter your unique username to login.'}
        </p>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Username (min 3 chars)"
              maxLength={15}
            />
            <span className="availability-icon">
              {isChecking && <span className="loader-dot">...</span>}
              {!isChecking && mode === 'signup' && isAvailable === true && '✅'}
              {!isChecking && mode === 'signup' && isAvailable === false && '❌'}
              {!isChecking && mode === 'login' && isAvailable === false && '✅'}
              {!isChecking && mode === 'login' && isAvailable === true && '❌'}
            </span>
          </div>
          <button type="submit" disabled={isBtnDisabled || username.length < 3} className="submit-btn mood-btn" style={{ marginTop: '20px', width: '100%' }}>
            {mode === 'signup' ? 'Join Now' : 'Welcome Back'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const CalendarView = ({ moodHistory, onClose }) => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const days = Array.from({ length: 42 }, (_, i) => {
    const dayNumber = i - firstDay + 1;
    if (dayNumber > 0 && dayNumber <= daysInMonth) {
      return {
        day: dayNumber,
        dateStr: `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNumber).padStart(2, '0')}`
      };
    }
    return null;
  });

  const getMoodIcon = (m) => {
    const moodObj = MOODS.find(mood => mood.id === m);
    return moodObj ? moodObj.icon : null;
  };

  const getMoodColor = (m) => {
    const moodObj = MOODS.find(mood => mood.id === m);
    return moodObj ? moodObj.color : 'inherit';
  };

  const PeriodBadge = ({ label, mood }) => {
    if (!mood) return null;
    return (
      <div className="mood-period" style={{ color: getMoodColor(mood) }}>
        <span className="period-label">{label}</span>
        {getMoodIcon(mood)}
      </div>
    );
  };

  return (
    <motion.div
      className="calendar-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="calendar-content">
        <button className="close-btn" onClick={onClose} aria-label="Close Calendar">
          <FaTimes />
        </button>
        <h2>Your Mood Journey</h2>
        <div className="calendar-grid">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="calendar-header-day">{d}</div>
          ))}
          {days.map((d, i) => {
            if (!d) return <div key={`empty-${i}`} className="calendar-cell empty"></div>;
            const history = moodHistory[d.dateStr] || { morning: null, afternoon: null, night: null };

            return (
              <div key={d.dateStr} className="calendar-cell">
                <span className="day-number">{d.day}</span>
                <div className="mood-dots">
                  <PeriodBadge label="Morn" mood={history.morning} />
                  <PeriodBadge label="Aft" mood={history.afternoon} />
                  <PeriodBadge label="Night" mood={history.night} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

function MainApp({ username, onLogout }) {
  const [mood, setMood] = useState(null);
  const [message, setMessage] = useState('');
  const [streak, setStreak] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [moodHistory, setMoodHistory] = useState({});
  const audioRef = useRef(new Audio());

  const storageKey = (key) => `${username}_${key}`;

  useEffect(() => {
    audioRef.current.loop = true;
    audioRef.current.volume = 0.5;

    const history = JSON.parse(localStorage.getItem(storageKey('moodHistory')) || '{}');
    setMoodHistory(history);

    const todayStrFull = new Date().toDateString();
    const lastVisit = localStorage.getItem(storageKey('lastVisit'));
    const storedStreak = parseInt(localStorage.getItem(storageKey('streak')) || '0', 10);

    if (lastVisit === todayStrFull) {
      setStreak(storedStreak);
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      if (lastVisit === yesterday.toDateString()) {
        const newStreak = storedStreak + 1;
        setStreak(newStreak);
        localStorage.setItem(storageKey('streak'), newStreak);
      } else {
        setStreak(1);
        localStorage.setItem(storageKey('streak'), 1);
      }
      localStorage.setItem(storageKey('lastVisit'), todayStrFull);
    }
  }, [username]);

  const handleMoodSelect = async (selectedMood) => {
    setMood(selectedMood);

    const moodObj = MOODS.find(m => m.id === selectedMood);
    if (moodObj && moodObj.audio) {
      if (isPlaying) {
        audioRef.current.pause();
      }
      audioRef.current.src = moodObj.audio;
      audioRef.current.play().catch(e => console.log('Audio auto-play blocked:', e));
      setIsPlaying(true);
    }

    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    const period = getCurrentPeriod();

    setMoodHistory(prev => {
      const updated = { ...prev };
      if (!updated[todayStr]) {
        updated[todayStr] = { morning: null, afternoon: null, night: null };
      }
      updated[todayStr][period] = selectedMood;
      localStorage.setItem(storageKey('moodHistory'), JSON.stringify(updated));
      return updated;
    });

    try {
      const res = await axios.get(`http://localhost:5000/api/message?mood=${selectedMood}`);
      setMessage(res.data.message);
    } catch (error) {
      console.error('Failed to fetch message from backend', error);
      setMessage("You're doing great. Keep taking it one step at a time.");
    }
  };

  const toggleMusic = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.log('Audio auto-play blocked', e));
    }
    setIsPlaying(!isPlaying);
  };

  const containerClass = `app-container theme-${mood || 'default'}`;
  const isLight = mood === 'happy' || mood === 'anxious';

  const curDate = new Date();
  const yStr = curDate.getFullYear();
  const mStr = String(curDate.getMonth() + 1).padStart(2, '0');
  const dStr = String(curDate.getDate()).padStart(2, '0');
  const curPeriod = getCurrentPeriod();
  const isLocked = moodHistory[`${yStr}-${mStr}-${dStr}`]?.[curPeriod];

  return (
    <div className={containerClass}>

      <button className="calendar-trigger" onClick={() => setShowCalendar(true)}>
        <FaCalendarAlt /> Calendar
      </button>

      <button className="logout-trigger" onClick={onLogout} aria-label="Log Out" title="Log Out">
        <FaSignOutAlt />
      </button>

      <div className="streak-badge">
        <FaFire color="#ff4757" />
        Day {streak} Streak
      </div>

      <button className="music-toggle" onClick={toggleMusic} aria-label="Toggle Music">
        {isPlaying ? <FaPause /> : <FaPlay />}
      </button>

      <AnimatePresence>
        {showCalendar && <CalendarView moodHistory={moodHistory} onClose={() => setShowCalendar(false)} />}
      </AnimatePresence>

      <motion.div
        className={`glass-card ${isLight ? 'light' : ''}`}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
      >
        <AnimatePresence mode="wait">
          {!mood ? (
            <motion.div
              key="select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <h1>Hi, {username}! How are you feeling?</h1>
              <div className="mood-grid">
                {MOODS.map(m => (
                  <motion.button
                    key={m.id}
                    className="mood-btn"
                    style={isLocked ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                    onClick={() => !isLocked && handleMoodSelect(m.id)}
                    whileHover={!isLocked ? { scale: 1.05 } : {}}
                    whileTap={!isLocked ? { scale: 0.95 } : {}}
                  >
                    {m.icon}
                    <span>{m.label}</span>
                  </motion.button>
                ))}
              </div>
              {isLocked && (
                <div style={{ marginTop: '20px', fontSize: '0.9rem', opacity: 0.8, fontStyle: 'italic' }}>
                  Mood already saved for this {curPeriod}!
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <h1>{MOODS.find(m => m.id === mood)?.label}</h1>
              <motion.div
                className="message-box"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 1 }}
              >
                "{message}"
              </motion.div>

              <button className="reset-btn" onClick={() => setMood(null)}>
                Go Back
              </button>

              <motion.div
                className="teaser"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
              >
                Come back tomorrow to keep your fire alive 🔥
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default function App() {
  const [username, setUsername] = useState(localStorage.getItem('username') || '');

  const handleRegister = (name) => {
    localStorage.setItem('username', name);
    setUsername(name);
  };

  const handleLogout = () => {
    // Only clear the identity, keep the scoped history intact so they can log back in
    localStorage.removeItem('username');
    setUsername('');
  };

  if (!username) {
    return <RegistrationView onRegister={handleRegister} />;
  }

  return <MainApp username={username} onLogout={handleLogout} />;
}
