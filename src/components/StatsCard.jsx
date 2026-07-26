// src/components/StatsCard.jsx
import React from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

const StatsCard = ({ title, value, icon: Icon, color, bgColor, trend, trendUp }) => {
  // Use the color for the icon and progress bar
  const iconColor = color || '#2563eb';
  const bgColorValue = bgColor || '#dbeafe';

  return (
    <div style={{
      backgroundColor: '#ffffff',
      padding: '24px',
      borderRadius: '12px',
      border: '1px solid #e5e7eb',
      boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
      transition: 'all 0.3s'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1)';
      e.currentTarget.style.borderColor = '#d1d5db';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
      e.currentTarget.style.borderColor = '#e5e7eb';
    }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px'
      }}>
        <div style={{
          padding: '12px',
          borderRadius: '8px',
          backgroundColor: bgColorValue
        }}>
          {Icon && <Icon style={{ color: iconColor }} size={20} />}
        </div>
        {trend && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '12px',
            fontWeight: '500',
            color: trendUp ? '#16a34a' : '#dc2626'
          }}>
            {trendUp ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
            {trend}
          </div>
        )}
      </div>
      <div>
        <p style={{
          fontSize: '14px',
          color: '#6b7280',
          margin: 0,
          marginBottom: '4px'
        }}>
          {title}
        </p>
        <h3 style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#1f2937',
          margin: 0
        }}>
          {value}
        </h3>
      </div>
      {/* Progress Bar */}
      <div style={{
        marginTop: '16px',
        height: '4px',
        backgroundColor: '#e5e7eb',
        borderRadius: '9999px',
        overflow: 'hidden'
      }}>
        <div style={{
          height: '100%',
          backgroundColor: iconColor,
          borderRadius: '9999px',
          transition: 'width 1s',
          width: `${Math.min((value / 100) * 100, 100)}%`
        }} />
      </div>
    </div>
  );
};

export default StatsCard;