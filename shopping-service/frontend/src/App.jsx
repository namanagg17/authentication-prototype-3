import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [indiaDeals, setIndiaDeals] = useState([]);
  const [premiumDeals, setPremiumDeals] = useState([]);
  
  const [indiaLocked, setIndiaLocked] = useState(false);
  const [premiumLocked, setPremiumLocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_BASE = 'http://localhost:3001';

  useEffect(() => {
    fetchProfileAndData();
  }, []);

  const fetchProfileAndData = async () => {
    try {
      // 1. Fetch Profile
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

      // 2. Fetch General Products
      const productsRes = await fetch(`${API_BASE}/api/products`, { credentials: 'include' });
      if (productsRes.ok) {
        const productsData = await productsRes.json();
        setProducts(productsData);
      }

      // 3. Fetch India Deals
      const indiaRes = await fetch(`${API_BASE}/api/shopping/india-deals`, { credentials: 'include' });
      if (indiaRes.status === 403) {
        setIndiaLocked(true);
      } else if (indiaRes.ok) {
        const indiaData = await indiaRes.json();
        setIndiaDeals(indiaData);
      } else {
        console.error('Failed to fetch India Deals');
      }

      // 4. Fetch Premium India Deals
      const premiumRes = await fetch(`${API_BASE}/api/shopping/premium-india-deals`, { credentials: 'include' });
      if (premiumRes.status === 403) {
        setPremiumLocked(true);
      } else if (premiumRes.ok) {
        const premiumData = await premiumRes.json();
        setPremiumDeals(premiumData);
      } else {
        console.error('Failed to fetch Premium India Deals');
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

  if (loading) {
    return (
      <div className="container">
        <div className="spinner"></div>
        <p className="loading-text">Verifying security credentials...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-brand">🛍️ SHOPPING SERVICE</div>
        <div className="nav-user">
          {user && (
            <>
              <span className="user-email">{user.email}</span>
              <span className={`user-role-badge ${user.subscription === 'premium' ? 'role-premium' : 'role-free'}`}>
                {user.subscription === 'premium' ? '★ PREMIUM' : 'FREE'}
              </span>
              <span className="user-role-badge country-badge">{user.country}</span>
              <button className="logout-btn" onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
      </nav>

      <main className="main-content">
        <header className="page-header">
          <div className="welcome-banner">Secure Shopping Center</div>
          <h1>Shopping & Deals Portal</h1>
          <p className="description">
            Distributed local ABAC evaluation. This page uses three distinct policies to authorize products based on your user attributes.
          </p>
        </header>

        {/* User Attributes Debugger Panel */}
        <section className="attributes-panel">
          <h3>Your Verified Security Claims:</h3>
          <div className="attributes-grid">
            <div className="attr-box">
              <span className="attr-label">subscription</span>
              <span className="attr-value font-highlight">{user?.subscription}</span>
            </div>
            <div className="attr-box">
              <span className="attr-label">country</span>
              <span className="attr-value font-highlight">{user?.country}</span>
            </div>
            <div className="attr-box">
              <span className="attr-label">account_status</span>
              <span className={`attr-value status-${user?.account_status}`}>{user?.account_status}</span>
            </div>
            <div className="attr-box">
              <span className="attr-label">department</span>
              <span className="attr-value font-highlight">{user?.department}</span>
            </div>
          </div>
        </section>

        <div className="shopping-grid">
          {/* Section 1: General Products */}
          <section className="shopping-section">
            <div className="section-title-wrapper">
              <h2>General Products</h2>
              <span className="status-badge allowed">Open Access</span>
            </div>
            <p className="section-desc">Accessible to all active verified users</p>
            <div className="products-list">
              {products.map(p => (
                <div key={p.id} className="product-card">
                  <div className="product-thumb">📦</div>
                  <div className="product-details">
                    <h3>{p.name}</h3>
                    <span className="prod-cat">{p.category}</span>
                  </div>
                  <div className="product-price">${p.price}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 2: India-Only Deals */}
          <section className="shopping-section">
            <div className="section-title-wrapper">
              <h2>India-Only Special Deals</h2>
              {indiaLocked ? (
                <span className="status-badge blocked">Locked</span>
              ) : (
                <span className="status-badge allowed">Unlocked</span>
              )}
            </div>
            <p className="section-desc">ABAC policy: <code>country == 'IN'</code></p>
            
            {indiaLocked ? (
              <div className="lock-placeholder">
                <div className="lock-icon-small">🔒</div>
                <h4>Geographic Lock Active</h4>
                <p>Residency attribute must match <code>IN</code>. Your verified country: <strong>{user?.country}</strong></p>
              </div>
            ) : (
              <div className="products-list">
                {indiaDeals.map(d => (
                  <div key={d.id} className="product-card discount-card">
                    <div className="product-thumb">🇮🇳</div>
                    <div className="product-details">
                      <h3>{d.name}</h3>
                      <span className="deal-discount">{d.discount}</span>
                    </div>
                    <div className="product-price">${d.price}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section 3: Premium India Deals */}
          <section className="shopping-section full-width">
            <div className="section-title-wrapper">
              <h2>Premium Indian Loyalty Deals (Multi-Attribute)</h2>
              {premiumLocked ? (
                <span className="status-badge blocked">Locked</span>
              ) : (
                <span className="status-badge allowed">Unlocked</span>
              )}
            </div>
            <p className="section-desc">ABAC policy: <code>subscription == 'premium' AND country == 'IN' AND account_status == 'active'</code></p>
            
            {premiumLocked ? (
              <div className="lock-placeholder">
                <div className="lock-icon-small">🔒</div>
                <h4>Multi-Attribute Policy Evaluation Failed</h4>
                <p>This exclusive deal requires a Premium subscription, residency in India, and an Active account status.</p>
                <div className="auth-compare-table">
                  <div className="compare-row">
                    <span>Subscription == premium</span>
                    <span className={user?.subscription === 'premium' ? 'match' : 'mismatch'}>
                      {user?.subscription === 'premium' ? '✅ MATCH' : `❌ MISMATCH (Actual: ${user?.subscription})`}
                    </span>
                  </div>
                  <div className="compare-row">
                    <span>Country == IN</span>
                    <span className={user?.country === 'IN' ? 'match' : 'mismatch'}>
                      {user?.country === 'IN' ? '✅ MATCH' : `❌ MISMATCH (Actual: ${user?.country})`}
                    </span>
                  </div>
                  <div className="compare-row">
                    <span>Account Status == active</span>
                    <span className={user?.account_status === 'active' ? 'match' : 'mismatch'}>
                      {user?.account_status === 'active' ? '✅ MATCH' : `❌ MISMATCH (Actual: ${user?.account_status})`}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="deals-grid-horizontal">
                {premiumDeals.map(d => (
                  <div key={d.id} className="premium-deal-card">
                    <div className="star-icon">★</div>
                    <h3>{d.name}</h3>
                    <div className="promo-pill">{d.discount}</div>
                    <p className="points">Reward Points: <strong>+{d.loyaltyPoints}</strong></p>
                    <div className="price-tag">${d.price}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="footer">
        <p>Unified Auth Demo • Shopping Service (Port 3001)</p>
      </footer>
    </div>
  );
}

export default App;
