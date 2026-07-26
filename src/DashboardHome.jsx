// src/DashboardHome.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './services/api';
import StatsCard from './components/StatsCard';
import { Users, Star, TrendingUp, Activity, Calendar, ArrowUp } from 'lucide-react';

const DashboardHome = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, highPriority: 0, automated: 0 });
  const [recentLeads, setRecentLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/clinics');
      const data = response.data;
      setStats({
        total: data.length,
        highPriority: data.filter(c => c.leadPriority === 'High').length,
        automated: data.filter(c => c.automationStatus === 'Automated').length
      });
      setRecentLeads(data.slice(0, 5));
    } catch (error) {
      console.error("Error fetching stats:", error);
      setStats({ total: 0, highPriority: 0, automated: 0 });
    } finally {
      setLoading(false);
    }
  };

  // Navigate to Leads page
  const handleViewAll = () => {
    navigate('/leads');
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '256px' 
      }}>
        <div style={{ color: '#6b7280' }}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '32px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ 
          fontSize: '28px', 
          fontWeight: '700', 
          color: '#1f2937',
          margin: 0,
          marginBottom: '8px'
        }}>
          Dashboard
        </h1>
        <p style={{ color: '#6b7280', margin: 0, fontSize: '14px' }}>
          Welcome back! Here's what's happening with your leads.
        </p>
      </div>

      {/* Stats Cards Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '24px',
        marginBottom: '32px'
      }}>
        <StatsCard 
          title="Total Leads" 
          value={stats.total} 
          icon={Users} 
          color="#2563eb"
          bgColor="#dbeafe"
          trend="+12%"
        />
        <StatsCard 
          title="High Priority" 
          value={stats.highPriority} 
          icon={Star} 
          color="#f59e0b"
          bgColor="#fef3c7"
          trend="+5%"
        />
        <StatsCard 
          title="Automated Leads" 
          value={stats.automated} 
          icon={TrendingUp} 
          color="#16a34a"
          bgColor="#dcfce7"
          trend="+8%"
        />
      </div>

      {/* Recent Activity Section */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        padding: '24px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px'
        }}>
          <h3 style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#1f2937',
            margin: 0
          }}>
            Recent Activity
          </h3>
          <button
            onClick={handleViewAll}
            style={{
              fontSize: '14px',
              color: '#2563eb',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: '6px',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#dbeafe';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            View All →
          </button>
        </div>

        {recentLeads.length === 0 ? (
          <p style={{ color: '#6b7280', textAlign: 'center', padding: '32px 0' }}>
            No recent activity
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {recentLeads.map((lead, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '8px',
                  transition: 'all 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f9fafb';
                }}
                onClick={() => navigate('/leads')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#2563eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    {lead.clinicName?.charAt(0) || 'C'}
                  </div>
                  <div>
                    <p style={{
                      fontSize: '14px',
                      fontWeight: '500',
                      color: '#1f2937',
                      margin: 0
                    }}>
                      {lead.clinicName || 'Unknown Clinic'}
                    </p>
                    <p style={{
                      fontSize: '12px',
                      color: '#6b7280',
                      margin: 0
                    }}>
                      {lead.city || 'Unknown City'}, {lead.country || 'Unknown Country'}
                    </p>
                  </div>
                </div>
                <span style={{
                  fontSize: '12px',
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  backgroundColor: lead.callStatus === 'New' ? '#dbeafe' :
                                 lead.callStatus === 'Contacted' ? '#fef3c7' :
                                 '#dcfce7',
                  color: lead.callStatus === 'New' ? '#1e40af' :
                         lead.callStatus === 'Contacted' ? '#92400e' :
                         '#166534'
                }}>
                  {lead.callStatus || 'New'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardHome;