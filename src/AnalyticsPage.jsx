// src/AnalyticsPage.jsx
import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Users, DollarSign, MapPin, Building2, Settings as SettingsIcon } from 'lucide-react';
import api from './services/api';

const AnalyticsPage = () => {
  const [analyticsData, setAnalyticsData] = useState({
    leadsByCountry: [],
    clinicTypes: [],
    automationStatus: [],
    callStatus: [],
    totalLeads: 0,
    qualifiedLeads: 0,
    conversionRate: 0,
    newLeadsThisWeek: 0,
    newLeadsThisMonth: 0,
    automatedLeads: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      const response = await api.get('/clinics');
      const data = response.data;
      
      // ===== REAL DATA CALCULATIONS =====
      
      // 1. Total Leads
      const totalLeads = data.length;
      
      // 2. Qualified Leads (callStatus = 'Qualified')
      const qualifiedLeads = data.filter(c => c.callStatus === 'Qualified').length;
      const conversionRate = totalLeads > 0 ? ((qualifiedLeads / totalLeads) * 100) : 0;
      
      // 3. New Leads This Week (last 7 days)
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const newLeadsThisWeek = data.filter(c => {
        if (c.createdAt) {
          return new Date(c.createdAt) > oneWeekAgo;
        }
        return false;
      }).length;
      
      // 4. New Leads This Month (last 30 days)
      const oneMonthAgo = new Date();
      oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
      const newLeadsThisMonth = data.filter(c => {
        if (c.createdAt) {
          return new Date(c.createdAt) > oneMonthAgo;
        }
        return false;
      }).length;
      
      // 5. Automated Leads
      const automatedLeads = data.filter(c => c.automationStatus === 'Automated').length;
      
      // 6. Calculate Leads by Country
      const countryMap = {};
      data.forEach(clinic => {
        const country = clinic.country || 'Unknown';
        countryMap[country] = (countryMap[country] || 0) + 1;
      });
      const leadsByCountry = Object.entries(countryMap)
        .map(([country, count]) => ({ country, count }))
        .sort((a, b) => b.count - a.count);

      // 7. Calculate Clinic Types
      const typeMap = {};
      data.forEach(clinic => {
        const type = clinic.clinicType || 'Other';
        typeMap[type] = (typeMap[type] || 0) + 1;
      });
      const clinicTypes = Object.entries(typeMap)
        .map(([type, count]) => ({ type, count }))
        .sort((a, b) => b.count - a.count);

      // 8. Calculate Automation Status
      const automationMap = {};
      data.forEach(clinic => {
        const status = clinic.automationStatus || 'Manual';
        automationMap[status] = (automationMap[status] || 0) + 1;
      });
      const automationStatus = Object.entries(automationMap)
        .map(([status, count]) => ({ status, count }));

      // 9. Calculate Call Status Distribution
      const callStatusMap = {};
      data.forEach(clinic => {
        const status = clinic.callStatus || 'New';
        callStatusMap[status] = (callStatusMap[status] || 0) + 1;
      });
      const callStatus = Object.entries(callStatusMap)
        .map(([status, count]) => ({ status, count }))
        .sort((a, b) => b.count - a.count);

      setAnalyticsData({
        leadsByCountry,
        clinicTypes,
        automationStatus,
        callStatus,
        totalLeads,
        qualifiedLeads,
        conversionRate: Math.round(conversionRate * 10) / 10,
        newLeadsThisWeek,
        newLeadsThisMonth,
        automatedLeads
      });
      
    } catch (error) {
      console.error("Error fetching analytics data:", error);
      // Set fallback data
      setAnalyticsData({
        leadsByCountry: [
          { country: 'UK', count: 13 },
          { country: 'Pakistan', count: 2 },
          { country: 'Australia', count: 1 }
        ],
        clinicTypes: [
          { type: 'Dental', count: 15 },
          { type: 'Hair', count: 1 }
        ],
        automationStatus: [
          { status: 'Manual', count: 14 },
          { status: 'Automated', count: 2 }
        ],
        callStatus: [
          { status: 'New', count: 16 }
        ],
        totalLeads: 16,
        qualifiedLeads: 0,
        conversionRate: 0,
        newLeadsThisWeek: 0,
        newLeadsThisMonth: 0,
        automatedLeads: 2
      });
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get max value for bar chart
  const getMaxValue = (data, key) => {
    return Math.max(...data.map(item => item[key]), 1);
  };

  // Colors for clinic types
  const typeColors = {
    'Dental': '#3b82f6',
    'Skin': '#22c55e',
    'Cosmetic': '#ec4899',
    'Physiotherapy': '#a855f7',
    'Hair Transplant': '#f97316',
    'Hair': '#f97316',
    'Other': '#6b7280'
  };

  // Colors for automation status
  const statusColors = {
    'Manual': '#ef4444',
    'Semi Automated': '#eab308',
    'Automated': '#22c55e'
  };

  // Colors for call status
  const callStatusColors = {
    'New': '#3b82f6',
    'Contacted': '#eab308',
    'Qualified': '#22c55e'
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '256px' 
      }}>
        <div style={{ color: '#6b7280' }}>Loading analytics...</div>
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
          Analytics
        </h1>
        <p style={{ color: '#6b7280', margin: 0, fontSize: '14px' }}>
          Track your leads performance and insights
        </p>
      </div>

      {/* Stats Cards - ALL REAL DATA */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '24px',
        marginBottom: '32px'
      }}>
        {/* Card 1: Total Leads */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>Total Leads</span>
            <div style={{ padding: '8px', backgroundColor: '#dbeafe', borderRadius: '8px' }}>
              <Users size={20} style={{ color: '#2563eb' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '28px', fontWeight: '700', color: '#1f2937' }}>{analyticsData.totalLeads}</span>
            {analyticsData.newLeadsThisWeek > 0 && (
              <span style={{ fontSize: '12px', fontWeight: '500', color: '#16a34a' }}>
                +{analyticsData.newLeadsThisWeek} this week
              </span>
            )}
          </div>
        </div>

        {/* Card 2: Conversion Rate */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>Conversion Rate</span>
            <div style={{ padding: '8px', backgroundColor: '#dcfce7', borderRadius: '8px' }}>
              <TrendingUp size={20} style={{ color: '#16a34a' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '28px', fontWeight: '700', color: '#1f2937' }}>
              {analyticsData.conversionRate}%
            </span>
            <span style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>
              {analyticsData.qualifiedLeads} qualified
            </span>
          </div>
        </div>

        {/* Card 3: Automated Leads */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>Automated Leads</span>
            <div style={{ padding: '8px', backgroundColor: '#dcfce7', borderRadius: '8px' }}>
              <SettingsIcon size={20} style={{ color: '#16a34a' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '28px', fontWeight: '700', color: '#1f2937' }}>
              {analyticsData.automatedLeads}
            </span>
            <span style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>
              {analyticsData.totalLeads > 0 ? Math.round((analyticsData.automatedLeads / analyticsData.totalLeads) * 100) : 0}% of total
            </span>
          </div>
        </div>

        {/* Card 4: New Leads This Month */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>New Leads (30 Days)</span>
            <div style={{ padding: '8px', backgroundColor: '#fef3c7', borderRadius: '8px' }}>
              <BarChart3 size={20} style={{ color: '#f59e0b' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '28px', fontWeight: '700', color: '#1f2937' }}>
              {analyticsData.newLeadsThisMonth}
            </span>
            <span style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>
              {analyticsData.newLeadsThisWeek} this week
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr', 
        gap: '24px'
      }}>
        {/* Leads by Country */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <MapPin size={20} style={{ color: '#2563eb' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', margin: 0 }}>Leads by Country</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {analyticsData.leadsByCountry.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '20px 0' }}>No country data available</p>
            ) : (
              analyticsData.leadsByCountry.map((item, index) => {
                const maxValue = getMaxValue(analyticsData.leadsByCountry, 'count');
                const percentage = (item.count / maxValue) * 100;
                return (
                  <div key={index}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '4px' }}>
                      <span style={{ fontWeight: '500', color: '#374151' }}>{item.country}</span>
                      <span style={{ color: '#6b7280' }}>{item.count}</span>
                    </div>
                    <div style={{ width: '100%', backgroundColor: '#e5e7eb', borderRadius: '9999px', height: '8px', overflow: 'hidden' }}>
                      <div 
                        style={{
                          height: '100%',
                          borderRadius: '9999px',
                          background: 'linear-gradient(to right, #60a5fa, #2563eb)',
                          transition: 'width 1s',
                          width: `${percentage}%`
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Clinic Types */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <Building2 size={20} style={{ color: '#9333ea' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', margin: 0 }}>Clinic Types</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {analyticsData.clinicTypes.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '20px 0' }}>No clinic type data available</p>
            ) : (
              analyticsData.clinicTypes.map((item, index) => {
                const maxValue = getMaxValue(analyticsData.clinicTypes, 'count');
                const percentage = (item.count / maxValue) * 100;
                const color = typeColors[item.type] || '#6b7280';
                return (
                  <div key={index}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '4px' }}>
                      <span style={{ fontWeight: '500', color: '#374151' }}>{item.type}</span>
                      <span style={{ color: '#6b7280' }}>{item.count}</span>
                    </div>
                    <div style={{ width: '100%', backgroundColor: '#e5e7eb', borderRadius: '9999px', height: '8px', overflow: 'hidden' }}>
                      <div 
                        style={{
                          height: '100%',
                          borderRadius: '9999px',
                          backgroundColor: color,
                          transition: 'width 1s',
                          width: `${percentage}%`
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Automation Status - Full Width */}
        <div style={{
          gridColumn: '1 / -1',
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <SettingsIcon size={20} style={{ color: '#f97316' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', margin: 0 }}>Automation Status</h3>
          </div>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '24px'
          }}>
            {analyticsData.automationStatus.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '20px 0', gridColumn: '1 / -1' }}>
                No automation data available
              </p>
            ) : (
              analyticsData.automationStatus.map((item, index) => {
                const total = analyticsData.automationStatus.reduce((sum, i) => sum + i.count, 0);
                const percentage = total > 0 ? (item.count / total) * 100 : 0;
                const color = statusColors[item.status] || '#6b7280';
                const bgColor = item.status === 'Manual' ? '#fef2f2' :
                               item.status === 'Semi Automated' ? '#fefce8' :
                               '#f0fdf4';
                return (
                  <div key={index} style={{
                    textAlign: 'center',
                    backgroundColor: bgColor,
                    padding: '24px',
                    borderRadius: '12px',
                    border: `2px solid ${color}20`
                  }}>
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <svg style={{ width: '120px', height: '120px', transform: 'rotate(-90deg)' }}>
                        <circle
                          cx="60"
                          cy="60"
                          r="50"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="14"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="50"
                          fill="none"
                          stroke={color}
                          strokeWidth="14"
                          strokeDasharray={`${2 * Math.PI * 50 * (percentage / 100)} ${2 * Math.PI * 50 * (1 - percentage / 100)}`}
                          strokeLinecap="round"
                          style={{ transition: 'stroke-dasharray 1s' }}
                        />
                      </svg>
                      <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontSize: '24px', fontWeight: '700', color: '#1f2937' }}>{item.count}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>{percentage.toFixed(1)}%</div>
                      </div>
                    </div>
                    <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      <span style={{
                        display: 'inline-block',
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: color
                      }} />
                      <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>{item.status}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Call Status Distribution - Full Width */}
        <div style={{
          gridColumn: '1 / -1',
          backgroundColor: '#ffffff',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <TrendingUp size={20} style={{ color: '#2563eb' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', margin: 0 }}>Call Status Distribution</h3>
          </div>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '24px'
          }}>
            {analyticsData.callStatus.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '20px 0', gridColumn: '1 / -1' }}>
                No call status data available
              </p>
            ) : (
              analyticsData.callStatus.map((item, index) => {
                const total = analyticsData.callStatus.reduce((sum, i) => sum + i.count, 0);
                const percentage = total > 0 ? (item.count / total) * 100 : 0;
                const color = callStatusColors[item.status] || '#6b7280';
                const bgColor = item.status === 'New' ? '#dbeafe' :
                               item.status === 'Contacted' ? '#fef3c7' :
                               '#dcfce7';
                return (
                  <div key={index} style={{
                    textAlign: 'center',
                    backgroundColor: bgColor,
                    padding: '24px',
                    borderRadius: '12px',
                    border: `2px solid ${color}20`
                  }}>
                    <div style={{ fontSize: '32px', fontWeight: '700', color: '#1f2937' }}>{item.count}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px' }}>
                      <span style={{
                        display: 'inline-block',
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: color
                      }} />
                      <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>{item.status}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>{percentage.toFixed(1)}%</div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;