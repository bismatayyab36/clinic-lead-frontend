// src/App.jsx
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  BarChart3, 
  FileText, 
  Settings, 
  LogOut
} from 'lucide-react';
import DashboardHome from './DashboardHome';
import LeadsTable from './LeadsTable';
import AnalyticsPage from './AnalyticsPage';
import ReportsPage from './ReportsPage';
import SettingsPage from './SettingsPage';  // <-- ADD THIS IMPORT

const NavItem = ({ to, icon: Icon, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  const linkStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 16px',
    borderRadius: '8px',
    transition: 'all 0.2s',
    fontSize: '14px',
    color: isActive ? '#ffffff' : '#d1d5db',
    backgroundColor: isActive ? '#2563eb' : 'transparent',
    textDecoration: 'none'
  };

  const handleMouseEnter = (e) => {
    if (!isActive) {
      e.currentTarget.style.backgroundColor = '#374151';
      e.currentTarget.style.color = '#ffffff';
    }
  };

  const handleMouseLeave = (e) => {
    if (!isActive) {
      e.currentTarget.style.backgroundColor = 'transparent';
      e.currentTarget.style.color = '#d1d5db';
    }
  };

  return (
    <Link 
      to={to} 
      style={linkStyle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Icon size={18} />
      <span>{children}</span>
    </Link>
  );
};

function App() {
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      alert('Logged out successfully!');
    }
  };

  return (
    <Router>
      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: '#f9fafb' }}>
        {/* Sidebar - Dark Background */}
        <aside style={{ 
          width: '256px', 
          backgroundColor: '#111827', 
          borderRight: '1px solid #1f2937',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          height: '100vh'
        }}>
          {/* Logo Section */}
          <div style={{ 
            padding: '24px 24px 24px 24px', 
            borderBottom: '1px solid #1f2937'
          }}>
            <h1 style={{ 
              fontSize: '24px', 
              fontWeight: 'bold', 
              color: '#ffffff', 
              margin: 0 
            }}>
              ClinicLead
            </h1>
            <p style={{ 
              fontSize: '12px', 
              color: '#9ca3af', 
              marginTop: '4px',
              marginBottom: 0
            }}>
              Lead Generation System
            </p>
          </div>
          
          {/* Navigation Section */}
          <div style={{ 
            flex: 1, 
            padding: '24px 16px 16px 16px', 
            overflowY: 'auto' 
          }}>
            <p style={{ 
              fontSize: '12px', 
              fontWeight: '600', 
              color: '#6b7280', 
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              paddingLeft: '16px',
              marginBottom: '12px'
            }}>
              NAVIGATION
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <NavItem to="/" icon={LayoutDashboard}>Dashboard</NavItem>
              <NavItem to="/leads" icon={Users}>Leads</NavItem>
              <NavItem to="/analytics" icon={BarChart3}>Analytics</NavItem>
              <NavItem to="/reports" icon={FileText}>Reports</NavItem>
              <NavItem to="/settings" icon={Settings}>Settings</NavItem>
            </div>
          </div>
          
          {/* Log Out Section */}
          <div style={{ 
            padding: '16px 16px 24px 16px', 
            borderTop: '1px solid #1f2937' 
          }}>
            <button 
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                color: '#d1d5db',
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#dc2626';
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#d1d5db';
              }}
            >
              <LogOut size={18} />
              <span>Log Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main style={{ flex: 1, overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route path="/leads" element={<LeadsTable />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;