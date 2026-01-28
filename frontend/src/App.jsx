import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import DownloadForm from './components/DownloadForm';
import AdminLeads from './components/AdminLeads';
import LinkGenerator from './components/LinkGenerator';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';
import { isAuthenticated, logout } from './utils/auth';
import './App.css';

// Home Page Component
const HomePage = () => {
  const authenticated = isAuthenticated();

  const handleLogout = () => {
    logout();
    window.location.reload();
  };

  return (
    <div style={{
      padding: '20px',
      textAlign: 'center',
      minHeight: '100vh',
      background: 'var(--bg-gradient)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative'
    }}>
      <div style={{
        background: 'var(--glass-bg)',
        backdropFilter: 'var(--glass-blur)',
        WebkitBackdropFilter: 'var(--glass-blur)',
        padding: '40px',
        borderRadius: '24px',
        boxShadow: 'var(--glass-shadow)',
        border: 'var(--glass-border)',
        maxWidth: '500px',
        width: '100%',
        position: 'relative',
        zIndex: 1
      }}>
        <h1 style={{
          margin: '0 0 10px 0',
          color: 'var(--text-primary)',
          fontSize: '2.5rem',
          fontWeight: '800',
          letterSpacing: '-0.5px'
        }}>
          EDM System
        </h1>
        <p style={{
          color: 'var(--text-secondary)',
          marginBottom: '40px',
          fontSize: '1.1rem'
        }}>
          Secure Enterprise Download Management
        </p>

        {authenticated && (
          <div style={{
            background: 'rgba(52, 152, 219, 0.1)',
            padding: '12px',
            borderRadius: '12px',
            color: '#3498db',
            marginBottom: '30px',
            fontSize: '0.95rem',
            fontWeight: '600',
            border: '1px solid rgba(52, 152, 219, 0.2)'
          }}>
            ✓ Admin Session Active
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {authenticated ? (
            <>
              <Link to="/admin/upload" style={{
                padding: '16px 24px',
                background: 'var(--btn-gradient)',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '12px',
                fontWeight: '700',
                fontSize: '1.1rem',
                boxShadow: '0 8px 25px rgba(52, 152, 219, 0.4)',
                transition: 'all 0.3s ease'
              }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                Generate Link
              </Link>
              <Link to="/admin/leads" style={{
                padding: '16px 24px',
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '12px',
                fontWeight: '600',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                transition: 'all 0.3s ease'
              }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                View Analytics
              </Link>
              <button
                onClick={handleLogout}
                style={{
                  padding: '12px 24px',
                  background: 'transparent',
                  color: '#ff6b6b',
                  border: '1px solid rgba(231, 76, 60, 0.3)',
                  borderRadius: '12px',
                  fontWeight: '600',
                  marginTop: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(231, 76, 60, 0.1)'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" style={{
              padding: '18px 24px',
              background: 'var(--btn-gradient)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '14px',
              fontWeight: '700',
              fontSize: '1.1rem',
              boxShadow: '0 8px 30px rgba(52, 152, 219, 0.4)',
              transition: 'all 0.3s ease'
            }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              🔐 Authenticate Admin
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};


function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/login" element={<Login />} />

        {/* Download form - public (requires form submission) */}
        <Route path="/download/:fileId" element={<DownloadForm />} />

        {/* Protected admin routes - Fixes Finding #4 */}
        <Route path="/admin/upload" element={
          <ProtectedRoute>
            <LinkGenerator />
          </ProtectedRoute>
        } />
        <Route path="/generate-link" element={<Navigate to="/admin/upload" replace />} />
        <Route path="/admin/leads" element={
          <ProtectedRoute>
            <AdminLeads />
          </ProtectedRoute>
        } />

        {/* Legacy admin route redirect */}
        <Route path="/admin" element={<Navigate to="/admin/upload" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
