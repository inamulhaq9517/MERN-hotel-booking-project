// src/components/Layout.tsx
import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // <-- Import our custom hook

const Layout: React.FC = () => {
  // 1. Get 'user' and 'logout' function from our global context
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    
  };

  return (
    <div>
      <header style={{ padding: '20px', backgroundColor: '#f0f0f0' }}>
        <nav>
          <Link to="/" style={{ marginRight: '15px' }}>
            Home
          </Link>

          {user ? (
            <>
              <Link to="/profile" style={{ marginRight: '15px' }}>
                My Profile
              </Link>
              
              {/* === NEW ADMIN CHECK HERE === */}
              {user.role === 'admin' && (
                <Link to="/admin" style={{ marginRight: '15px', color: 'red' }}>
                  Admin Dashboard
                </Link>
              )}
              {/* ============================== */}

              <span style={{ marginRight: '15px' }}>
                Wel come, {user.username}!
              </span>
              <button onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              {/* ... (Keep Login/Register links as is) ... */}
              <Link to="/login" style={{ marginRight: '15px' }}>Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>

      {/* ... (Keep main and footer as is) ... */}
      <main style={{ padding: '20px' }}>
        <Outlet />
      </main>
      <hr />
      <footer style={{ padding: '20px', backgroundColor: '#f0f0f0' }}>
        <p>&copy; 2024 Hotel Booking App</p>
      </footer>
    </div>
  );
};

export default Layout;