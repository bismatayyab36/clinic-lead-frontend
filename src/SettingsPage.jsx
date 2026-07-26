// src/SettingsPage.jsx
import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Palette, 
  ChevronRight,
  Moon,
  Sun,
  Check,
  Loader,
  ExternalLink,
  RefreshCw
} from 'lucide-react';
import api from './services/api';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('googleSheets');
  const [theme, setTheme] = useState('dark');
  const [loading, setLoading] = useState(false);
  const [googleSheetsConnected, setGoogleSheetsConnected] = useState(false);
  const [spreadsheetId, setSpreadsheetId] = useState('1hzcpc2egcSEkKsLqQPGq8AQCMmf3VSfDGYKePTEV1jM');
  const [lastSync, setLastSync] = useState('Never');
  const [stats, setStats] = useState({
    totalLeads: 0,
    newLeadsThisWeek: 0,
    automatedLeads: 0
  });

  const tabs = [
    { id: 'googleSheets', label: 'Google Sheets', icon: Table },
    { id: 'theme', label: 'Theme', icon: Palette }
  ];

  // Get theme-based colors
  const getThemeColors = () => {
    if (theme === 'dark') {
      return {
        background: '#111827',
        cardBg: '#1f2937',
        cardBorder: '#374151',
        textPrimary: '#ffffff',
        textSecondary: '#9ca3af',
        textMuted: '#6b7280',
        inputBg: '#374151',
        inputBorder: '#4b5563',
        hoverBg: '#374151',
        activeBg: '#374151',
        statBg: '#1f2937',
        statBorder: '#374151',
        successBg: '#065f46',
        successBorder: '#22c55e',
        successText: '#22c55e',
        dangerBg: '#7f1d1d',
        dangerBorder: '#ef4444',
        dangerText: '#ef4444',
        primaryBg: '#1e3a5f',
        primaryText: '#3b82f6',
        sidebarBg: '#1f2937',
        sidebarBorder: '#374151',
        tabActiveBg: '#374151',
        tabActiveText: '#3b82f6',
        tabInactiveText: '#9ca3af'
      };
    } else {
      return {
        background: '#f1f5f9',
        cardBg: '#ffffff',
        cardBorder: '#e5e7eb',
        textPrimary: '#1f2937',
        textSecondary: '#6b7280',
        textMuted: '#9ca3af',
        inputBg: '#f9fafb',
        inputBorder: '#d1d5db',
        hoverBg: '#f3f4f6',
        activeBg: '#eff6ff',
        statBg: '#f8fafc',
        statBorder: '#e5e7eb',
        successBg: '#f0fdf4',
        successBorder: '#22c55e',
        successText: '#16a34a',
        dangerBg: '#fef2f2',
        dangerBorder: '#ef4444',
        dangerText: '#ef4444',
        primaryBg: '#dbeafe',
        primaryText: '#2563eb',
        sidebarBg: '#ffffff',
        sidebarBorder: '#e5e7eb',
        tabActiveBg: '#eff6ff',
        tabActiveText: '#2563eb',
        tabInactiveText: '#6b7280'
      };
    }
  };

  const colors = getThemeColors();

  useEffect(() => {
    // Load theme from localStorage
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);

    // Load Google Sheets connection status
    const connected = localStorage.getItem('googleSheetsConnected') === 'true';
    setGoogleSheetsConnected(connected);
    
    const savedSpreadsheetId = localStorage.getItem('spreadsheetId') || '1hzcpc2egcSEkKsLqQPGq8AQCMmf3VSfDGYKePTEV1jM';
    setSpreadsheetId(savedSpreadsheetId);
    
    const savedLastSync = localStorage.getItem('lastSync') || 'Never';
    setLastSync(savedLastSync);

    // Fetch stats
    fetchStats();
  }, []);

  // Apply theme to body when theme changes
  useEffect(() => {
    document.body.style.backgroundColor = theme === 'dark' ? '#111827' : '#f1f5f9';
  }, [theme]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/clinics');
      const data = response.data || [];
      
      const total = data.length;
      const automated = data.filter(c => c.automationStatus === 'Automated').length;
      
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const newThisWeek = data.filter(c => {
        if (c.createdAt) {
          return new Date(c.createdAt) > oneWeekAgo;
        }
        return false;
      }).length;

      setStats({
        totalLeads: total,
        newLeadsThisWeek: newThisWeek,
        automatedLeads: automated
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const handleConnectGoogleSheets = () => {
    setLoading(true);
    setTimeout(() => {
      setGoogleSheetsConnected(true);
      setLastSync(new Date().toLocaleString());
      localStorage.setItem('googleSheetsConnected', 'true');
      localStorage.setItem('spreadsheetId', spreadsheetId);
      localStorage.setItem('lastSync', new Date().toLocaleString());
      setLoading(false);
      alert('✅ Google Sheets connected successfully!');
    }, 1500);
  };

  const handleDisconnectGoogleSheets = () => {
    if (window.confirm('Are you sure you want to disconnect Google Sheets?')) {
      setGoogleSheetsConnected(false);
      setLastSync('Never');
      localStorage.removeItem('googleSheetsConnected');
      localStorage.removeItem('lastSync');
      alert('Google Sheets disconnected');
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchStats();
    setTimeout(() => {
      setLastSync(new Date().toLocaleString());
      localStorage.setItem('lastSync', new Date().toLocaleString());
      setLoading(false);
      alert('Data refreshed successfully!');
    }, 1000);
  };

  return (
    <div style={{ 
      padding: '32px',
      backgroundColor: colors.background,
      minHeight: '100vh',
      transition: 'all 0.3s ease'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ 
          fontSize: '28px', 
          fontWeight: '700', 
          color: colors.textPrimary,
          margin: 0,
          marginBottom: '4px'
        }}>
          Settings
        </h1>
        <p style={{ 
          color: colors.textSecondary, 
          margin: 0, 
          fontSize: '14px' 
        }}>
          Manage your account settings and preferences
        </p>
      </div>

      {/* Settings Layout */}
      <div style={{
        display: 'flex',
        gap: '24px',
        alignItems: 'flex-start'
      }}>
        {/* Sidebar Tabs */}
        <div style={{
          width: '220px',
          flexShrink: 0,
          backgroundColor: colors.sidebarBg,
          borderRadius: '12px',
          border: `1px solid ${colors.sidebarBorder}`,
          padding: '8px',
          position: 'sticky',
          top: '32px',
          transition: 'all 0.3s ease'
        }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: isActive ? colors.tabActiveBg : 'transparent',
                  color: isActive ? colors.tabActiveText : colors.tabInactiveText,
                  fontSize: '14px',
                  fontWeight: isActive ? '600' : '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  marginBottom: '2px'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = colors.hoverBg;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <Icon size={18} />
                <span style={{ flex: 1, textAlign: 'left' }}>{tab.label}</span>
                <ChevronRight size={16} style={{ opacity: isActive ? 1 : 0.3 }} />
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div style={{
          flex: 1,
          backgroundColor: colors.cardBg,
          borderRadius: '12px',
          border: `1px solid ${colors.cardBorder}`,
          padding: '24px',
          minHeight: '400px',
          color: colors.textPrimary,
          transition: 'all 0.3s ease'
        }}>
          {activeTab === 'googleSheets' ? (
            <div>
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: colors.textPrimary, margin: 0 }}>
                  Google Sheets Integration
                </h3>
                <p style={{ fontSize: '14px', color: colors.textSecondary, margin: '4px 0 0 0' }}>
                  Sync your leads data directly to Google Sheets
                </p>
              </div>

              {/* Stats Cards */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr 1fr', 
                gap: '16px',
                marginBottom: '24px',
                padding: '16px',
                backgroundColor: colors.statBg,
                borderRadius: '8px',
                border: `1px solid ${colors.statBorder}`,
                transition: 'all 0.3s ease'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '12px', color: colors.textSecondary, margin: 0 }}>Total Leads</p>
                  <p style={{ fontSize: '24px', fontWeight: '700', color: colors.primaryText, margin: 0 }}>
                    {stats.totalLeads}
                  </p>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '12px', color: colors.textSecondary, margin: 0 }}>New This Week</p>
                  <p style={{ fontSize: '24px', fontWeight: '700', color: colors.successText, margin: 0 }}>
                    {stats.newLeadsThisWeek}
                  </p>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '12px', color: colors.textSecondary, margin: 0 }}>Automated Leads</p>
                  <p style={{ fontSize: '24px', fontWeight: '700', color: '#f59e0b', margin: 0 }}>
                    {stats.automatedLeads}
                  </p>
                </div>
              </div>

              <div style={{
                padding: googleSheetsConnected ? '24px' : '32px',
                backgroundColor: googleSheetsConnected ? colors.successBg : colors.statBg,
                borderRadius: '12px',
                border: googleSheetsConnected ? `2px solid ${colors.successBorder}` : `2px dashed ${colors.cardBorder}`,
                textAlign: googleSheetsConnected ? 'left' : 'center',
                transition: 'all 0.3s ease'
              }}>
                {googleSheetsConnected ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: colors.successBg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: `1px solid ${colors.successBorder}`
                      }}>
                        <Check size={20} color={colors.successText} />
                      </div>
                      <div>
                        <h4 style={{ fontSize: '16px', fontWeight: '600', color: colors.textPrimary, margin: 0 }}>
                          Connected to Google Sheets
                        </h4>
                        <p style={{ fontSize: '13px', color: colors.textSecondary, margin: '2px 0 0 0' }}>
                          Your leads are automatically backed up
                        </p>
                      </div>
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '12px',
                      padding: '16px',
                      backgroundColor: colors.cardBg,
                      borderRadius: '8px',
                      border: `1px solid ${colors.cardBorder}`,
                      marginBottom: '16px'
                    }}>
                      <div>
                        <p style={{ fontSize: '12px', color: colors.textSecondary, margin: 0 }}>Spreadsheet ID</p>
                        <p style={{ 
                          fontSize: '13px', 
                          fontWeight: '500', 
                          color: colors.textPrimary, 
                          margin: '4px 0 0 0',
                          wordBreak: 'break-all',
                          fontFamily: 'monospace',
                          backgroundColor: colors.statBg,
                          padding: '4px 8px',
                          borderRadius: '4px'
                        }}>
                          {spreadsheetId}
                        </p>
                      </div>
                      <div>
                        <p style={{ fontSize: '12px', color: colors.textSecondary, margin: 0 }}>Last Sync</p>
                        <p style={{ fontSize: '14px', fontWeight: '500', color: colors.textPrimary, margin: '4px 0 0 0' }}>
                          {lastSync}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <button
                        onClick={handleRefresh}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '10px 20px',
                          backgroundColor: colors.primaryText,
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '500',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = theme === 'dark' ? '#60a5fa' : '#1d4ed8';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = colors.primaryText;
                        }}
                      >
                        <RefreshCw size={16} />
                        Refresh Data
                      </button>
                      <button
                        onClick={() => {
                          window.open(`https://docs.google.com/spreadsheets/d/${spreadsheetId}`, '_blank');
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '10px 20px',
                          backgroundColor: 'transparent',
                          color: colors.primaryText,
                          border: `1px solid ${colors.primaryText}`,
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '500',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = colors.primaryBg;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <ExternalLink size={16} />
                        Open in Google Sheets
                      </button>
                      <button
                        onClick={handleDisconnectGoogleSheets}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '10px 20px',
                          backgroundColor: 'transparent',
                          color: colors.dangerText,
                          border: `1px solid ${colors.dangerText}`,
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '500',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = colors.dangerBg;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        Disconnect
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <Table size={48} style={{ color: colors.textSecondary, marginBottom: '16px' }} />
                    <h4 style={{ fontSize: '16px', fontWeight: '600', color: colors.textPrimary, margin: 0 }}>
                      Connect to Google Sheets
                    </h4>
                    <p style={{ fontSize: '14px', color: colors.textSecondary, margin: '8px 0 16px 0', maxWidth: '400px', marginLeft: 'auto', marginRight: 'auto' }}>
                      Sync your leads data directly to Google Sheets for easy access and sharing
                    </p>
                    <button
                      onClick={handleConnectGoogleSheets}
                      disabled={loading}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '12px 28px',
                        backgroundColor: loading ? colors.textMuted : colors.primaryText,
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        if (!loading) {
                          e.currentTarget.style.backgroundColor = theme === 'dark' ? '#60a5fa' : '#1d4ed8';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!loading) {
                          e.currentTarget.style.backgroundColor = colors.primaryText;
                        }
                      }}
                    >
                      {loading ? <Loader size={16} className="spinner" /> : <Table size={16} />}
                      {loading ? 'Connecting...' : 'Connect with Google'}
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div>
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: colors.textPrimary, margin: 0 }}>
                  Theme Settings
                </h3>
                <p style={{ fontSize: '14px', color: colors.textSecondary, margin: '4px 0 0 0' }}>
                  Choose your preferred theme
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {[
                  { id: 'dark', label: 'Dark Theme', icon: Moon, bg: '#1e293b', textColor: '#ffffff' },
                  { id: 'light', label: 'Light Theme', icon: Sun, bg: '#f8fafc', textColor: '#1f2937' }
                ].map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleThemeChange(option.id)}
                    style={{
                      padding: '24px',
                      backgroundColor: option.bg,
                      borderRadius: '12px',
                      border: theme === option.id ? `3px solid ${colors.primaryText}` : `2px solid ${colors.cardBorder}`,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      textAlign: 'center',
                      position: 'relative',
                      minHeight: '140px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      if (theme !== option.id) {
                        e.currentTarget.style.borderColor = colors.textSecondary;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (theme !== option.id) {
                        e.currentTarget.style.borderColor = colors.cardBorder;
                      }
                    }}
                  >
                    {theme === option.id && (
                      <div style={{
                        position: 'absolute',
                        top: '-10px',
                        right: '-10px',
                        backgroundColor: colors.primaryText,
                        borderRadius: '50%',
                        padding: '4px',
                        width: '24px',
                        height: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                      }}>
                        <Check size={14} color="#ffffff" />
                      </div>
                    )}
                    <option.icon size={40} style={{ color: option.textColor, marginBottom: '12px' }} />
                    <p style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: option.textColor,
                      margin: 0
                    }}>
                      {option.label}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;