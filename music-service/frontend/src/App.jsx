import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [musicData, setMusicData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState('');
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const API_BASE = 'http://localhost:3003';

  useEffect(() => {
    fetchProfileAndContent();
  }, []);

  const fetchProfileAndContent = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/me`, { credentials: 'include' });
      const data = await res.json();

      if (!res.ok) {
        if (data.loginUrl) {
          window.location.href = data.loginUrl;
          return;
        }
        throw new Error(data.message || 'Failed to authenticate');
      }

      setUser(data);
      
      // Attempt to load music content
      const contentRes = await fetch(`${API_BASE}/api/music-content`, { credentials: 'include' });
      const contentData = await contentRes.json();

      if (contentRes.status === 403) {
        setForbidden(true);
      } else if (!contentRes.ok) {
        throw new Error(contentData.message || 'Failed to fetch music content');
      } else {
        setMusicData(contentData);
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();
      if (data.logoutUrl) {
        window.location.href = data.logoutUrl;
      }
    } catch (err) {
      console.error('Logout error:', err);
      setLoading(false);
    }
  };

  const playTrack = (track) => {
    if (track.premiumOnly && user?.subscription !== 'premium') {
      alert('This is a Premium track! Upgrade your subscription to unlock.');
      return;
    }
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="spinner"></div>
        <p className="loading-text">Verifying security credentials...</p>
      </div>
    );
  }

  // 1. Forbidden state: Account status suspended, show lock screen
  if (forbidden) {
    return (
      <div className="app-container gate-bg">
        <nav className="navbar">
          <div className="nav-brand">🎵 HARMONY MUSIC</div>
          <div className="nav-user">
            {user && (
              <>
                <span className="user-email">{user.email}</span>
                <span className="user-role-badge status-suspended">SUSPENDED</span>
                <button className="logout-btn" onClick={handleLogout}>Logout</button>
              </>
            )}
          </div>
        </nav>

        <main className="gate-main">
          <div className="gate-card">
            <div className="lock-icon">⚠️</div>
            <h1>Account Suspended</h1>
            <p className="gate-subtitle">Your access to the Harmony Music library is currently restricted.</p>
            
            <div className="account-details">
              <p>Logged in as: <strong>{user?.email}</strong></p>
              <p>Account Status: <span className="text-suspended">SUSPENDED</span></p>
              <p>Subscription Tier: <strong>{user?.subscription}</strong></p>
              <p>Country: <strong>{user?.country}</strong></p>
            </div>

            <div className="paywall-pitch">
              <h3>Why is my account restricted?</h3>
              <p className="text-secondary" style={{ fontSize: '0.85rem' }}>
                Your account status has been marked as suspended by the system administrator. Please resolve any pending billing issues or contact support to reactivate your access.
              </p>
            </div>

            <button className="support-btn" onClick={() => alert('Support flow placeholder')}>
              Contact Support
            </button>
          </div>
        </main>
        
        <footer className="footer">
          <p>Unified Auth Demo • Music Service (Port 3003)</p>
        </footer>
      </div>
    );
  }

  // 2. Allowed state: Active user player dashboard
  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-brand">🎵 HARMONY MUSIC</div>
        <div className="nav-user">
          {user && (
            <>
              <span className="user-email">{user.email}</span>
              <span className={`user-role-badge ${user.subscription === 'premium' ? 'role-premium' : 'role-free'}`}>
                {user.subscription === 'premium' ? '★ PREMIUM' : 'FREE'}
              </span>
              <button className="logout-btn" onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
      </nav>

      <main className="main-content">
        <header className="page-header">
          <div className="welcome-banner">Welcome to Harmony Music</div>
          <h1>{musicData?.title || 'Music Dashboard'}</h1>
          <p className="description">
            Your account status is active, granting you entry to the audio catalog. Local ABAC policies restrict specific premium tracks to premium members.
          </p>
        </header>

        <div className="player-grid">
          {/* Tracks List */}
          <section className="music-section">
            <h2>Audio Library</h2>
            <div className="tracks-list">
              {musicData?.tracks?.map(track => {
                const isLocked = track.premiumOnly && user?.subscription !== 'premium';
                return (
                  <div 
                    key={track.id} 
                    className={`track-card ${currentTrack?.id === track.id ? 'active' : ''} ${isLocked ? 'locked' : ''}`}
                    onClick={() => playTrack(track)}
                  >
                    <div className="track-icon">{isLocked ? '🔒' : '▶'}</div>
                    <div className="track-details">
                      <h3>{track.title}</h3>
                      <p>{track.artist}</p>
                    </div>
                    <div className="track-meta">
                      {track.premiumOnly && <span className="premium-badge">PREMIUM</span>}
                      <span>{track.duration}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Playing Controller */}
          <section className="music-section">
            <h2>Now Playing</h2>
            <div className="player-controller">
              {currentTrack ? (
                <div className="controller-card">
                  <div className="album-art-placeholder">🎛️</div>
                  <h3>{currentTrack.title}</h3>
                  <p className="artist-text">{currentTrack.artist}</p>
                  
                  <div className="playback-controls">
                    <button className="control-btn" onClick={() => setIsPlaying(!isPlaying)}>
                      {isPlaying ? '⏸ PAUSE' : '▶ PLAY'}
                    </button>
                  </div>
                  
                  {isPlaying && (
                    <div className="now-playing-indicator">
                      <div className="bar"></div>
                      <div className="bar"></div>
                      <div className="bar"></div>
                      <div className="bar"></div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="empty-player">
                  <p>Select a track from the library to start listening.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="footer">
        <p>Unified Auth Demo • Music Service (Port 3003)</p>
      </footer>
    </div>
  );
}

export default App;
