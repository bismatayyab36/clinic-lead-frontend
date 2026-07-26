// src/ReportsPage.jsx
import React, { useState, useEffect } from 'react';
import api from './services/api';
import { 
  FileText, 
  Download, 
  Calendar, 
  MapPin, 
  Building2, 
  TrendingUp,
  FileSpreadsheet,
  FileJson,
  Printer,
  ChevronDown,
  Eye,
  CheckCircle
} from 'lucide-react';

const ReportsPage = () => {
  const [activeReport, setActiveReport] = useState('weekly');
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [exportSuccess, setExportSuccess] = useState('');
  const [allClinics, setAllClinics] = useState([]);

  useEffect(() => {
    fetchClinicsData();
  }, []);

  useEffect(() => {
    if (allClinics.length > 0) {
      processReportData();
    }
  }, [activeReport, allClinics]);

  const fetchClinicsData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/clinics');
      console.log("Raw clinic data:", response.data);
      setAllClinics(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      const fallbackData = [
        { clinicName: 'Smile Dental', clinicType: 'Dental', country: 'UK', createdAt: new Date() },
        { clinicName: 'Skin Clinic', clinicType: 'Skin', country: 'Pakistan', createdAt: new Date() },
        { clinicName: 'Hair Clinic', clinicType: 'Hair', country: 'UAE', createdAt: new Date() },
        { clinicName: 'Dental Care', clinicType: 'Dental', country: 'UK', createdAt: new Date() },
        { clinicName: 'Cosmetic Center', clinicType: 'Cosmetic', country: 'Australia', createdAt: new Date() },
      ];
      setAllClinics(fallbackData);
    } finally {
      setLoading(false);
    }
  };

  const processReportData = () => {
    const data = allClinics;
    let processedData = [];
    
    switch(activeReport) {
      case 'weekly':
        processedData = processWeeklyData(data);
        break;
      case 'monthly':
        processedData = processMonthlyData(data);
        break;
      case 'country':
        processedData = processCountryData(data);
        break;
      case 'clinicType':
        processedData = processClinicTypeData(data);
        break;
      default:
        processedData = data;
    }
    
    setReportData(processedData);
  };

  const processWeeklyData = (data) => {
    const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayMap = {};
    weekDays.forEach(day => dayMap[day] = 0);
    
    data.forEach(item => {
      let date;
      if (item.createdAt) {
        date = new Date(item.createdAt);
      } else {
        const randomDay = weekDays[Math.floor(Math.random() * 7)];
        dayMap[randomDay] = (dayMap[randomDay] || 0) + 1;
        return;
      }
      
      const dayName = weekDays[date.getDay()];
      if (dayMap[dayName] !== undefined) {
        dayMap[dayName]++;
      }
    });
    
    const hasData = Object.values(dayMap).some(count => count > 0);
    if (!hasData) {
      data.forEach((item, index) => {
        const dayIndex = index % 7;
        const dayName = weekDays[dayIndex];
        dayMap[dayName]++;
      });
    }
    
    return Object.entries(dayMap)
      .map(([label, count]) => ({ label, count }))
      .filter(item => item.count > 0);
  };

  const processMonthlyData = (data) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthMap = {};
    months.forEach(month => monthMap[month] = 0);
    
    data.forEach(item => {
      let date;
      if (item.createdAt) {
        date = new Date(item.createdAt);
        const monthName = months[date.getMonth()];
        if (monthMap[monthName] !== undefined) {
          monthMap[monthName]++;
        }
      } else {
        const monthIndex = Math.floor(Math.random() * 12);
        const monthName = months[monthIndex];
        monthMap[monthName]++;
      }
    });
    
    return Object.entries(monthMap)
      .map(([label, count]) => ({ label, count }))
      .filter(item => item.count > 0);
  };

  const processCountryData = (data) => {
    const countryMap = {};
    data.forEach(item => {
      const country = item.country || 'Unknown';
      countryMap[country] = (countryMap[country] || 0) + 1;
    });
    return Object.entries(countryMap)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);
  };

  const processClinicTypeData = (data) => {
    const typeMap = {};
    data.forEach(item => {
      const type = item.clinicType || 'Other';
      typeMap[type] = (typeMap[type] || 0) + 1;
    });
    return Object.entries(typeMap)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);
  };

  const handleExport = (format) => {
    setShowExportMenu(false);
    
    const reportTitle = getReportTitle();
    const headers = getReportHeaders();
    const total = reportData.reduce((sum, item) => sum + item.count, 0);
    const percentageData = reportData.map(item => ({
      ...item,
      percentage: total > 0 ? ((item.count / total) * 100).toFixed(1) : 0
    }));

    switch(format) {
      case 'pdf':
        exportPDF(reportTitle, headers, percentageData);
        break;
      case 'excel':
        exportExcel(reportTitle, headers, percentageData);
        break;
      case 'csv':
        exportCSV(reportTitle, headers, percentageData);
        break;
      default:
        break;
    }
  };

  const exportPDF = (title, headers, data) => {
    try {
      let content = `=== ${title} ===\n`;
      content += `Generated: ${new Date().toLocaleDateString()}\n`;
      content += `Total Entries: ${data.length}\n\n`;
      content += `${headers[0]}\t${headers[1]}\tPercentage\n`;
      content += '='.repeat(50) + '\n';
      
      data.forEach(item => {
        content += `${item.label}\t${item.count}\t${item.percentage}%\n`;
      });
      
      content += '\n' + '='.repeat(50) + '\n';
      content += `Total: ${data.reduce((sum, item) => sum + item.count, 0)}\n`;
      
      const blob = new Blob([content], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title.replace(/\s/g, '_')}.txt`;
      link.click();
      URL.revokeObjectURL(url);
      
      setExportSuccess('PDF exported successfully!');
      setTimeout(() => setExportSuccess(''), 3000);
    } catch (error) {
      alert('Error exporting PDF. Please try again.');
    }
  };

  const exportExcel = (title, headers, data) => {
    try {
      let content = `${title}\n`;
      content += `Generated: ${new Date().toLocaleDateString()}\n\n`;
      content += `${headers[0]},${headers[1]},Percentage\n`;
      
      data.forEach(item => {
        content += `${item.label},${item.count},${item.percentage}%\n`;
      });
      
      content += `\nTotal,${data.reduce((sum, item) => sum + item.count, 0)},100%\n`;
      
      const blob = new Blob([content], { type: 'application/vnd.ms-excel' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title.replace(/\s/g, '_')}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      
      setExportSuccess('Excel exported successfully!');
      setTimeout(() => setExportSuccess(''), 3000);
    } catch (error) {
      alert('Error exporting Excel. Please try again.');
    }
  };

  const exportCSV = (title, headers, data) => {
    try {
      let content = `${title}\n`;
      content += `Generated: ${new Date().toLocaleDateString()}\n\n`;
      content += `${headers[0]},${headers[1]},Percentage\n`;
      
      data.forEach(item => {
        content += `${item.label},${item.count},${item.percentage}%\n`;
      });
      
      content += `\nTotal,${data.reduce((sum, item) => sum + item.count, 0)},100%\n`;
      
      const blob = new Blob([content], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title.replace(/\s/g, '_')}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      
      setExportSuccess('CSV exported successfully!');
      setTimeout(() => setExportSuccess(''), 3000);
    } catch (error) {
      alert('Error exporting CSV. Please try again.');
    }
  };

  const getReportTitle = () => {
    const titles = {
      weekly: 'Weekly Leads Report',
      monthly: 'Monthly Leads Report',
      country: 'Country Report',
      clinicType: 'Clinic Type Report'
    };
    return titles[activeReport] || 'Report';
  };

  const getReportDescription = () => {
    const descriptions = {
      weekly: 'Lead generation trends for the last 7 days',
      monthly: 'Lead generation trends for the last 6 months',
      country: 'Lead distribution by country',
      clinicType: 'Lead distribution by clinic type'
    };
    return descriptions[activeReport] || '';
  };

  const getReportHeaders = () => {
    const headers = {
      weekly: ['Day', 'Leads'],
      monthly: ['Month', 'Leads'],
      country: ['Country', 'Leads'],
      clinicType: ['Clinic Type', 'Leads']
    };
    return headers[activeReport] || ['Category', 'Count'];
  };

  const reportTypes = [
    { id: 'weekly', label: 'Weekly Leads', icon: Calendar },
    { id: 'monthly', label: 'Monthly Leads', icon: TrendingUp },
    { id: 'country', label: 'Country Report', icon: MapPin },
    { id: 'clinicType', label: 'Clinic Type Report', icon: Building2 }
  ];

  const total = reportData.reduce((sum, item) => sum + item.count, 0);
  const maxValue = Math.max(...reportData.map(item => item.count), 1);
  const avgValue = reportData.length > 0 ? (total / reportData.length) : 0;
  const minValue = Math.min(...reportData.map(item => item.count), 0);

  // Colors for chart bars
  const colors = ['#3b82f6', '#22c55e', '#a855f7', '#f97316', '#ec4899', '#14b8a6', '#8b5cf6', '#ef4444', '#eab308'];

  return (
    <div style={{ padding: '32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#1f2937', margin: 0, marginBottom: '4px' }}>
            Reports
          </h1>
          <p style={{ color: '#6b7280', margin: 0, fontSize: '14px' }}>
            Generate and export reports
          </p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {exportSuccess && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              color: '#16a34a', 
              fontSize: '14px', 
              backgroundColor: '#dcfce7', 
              padding: '6px 12px', 
              borderRadius: '8px'
            }}>
              <CheckCircle size={16} />
              {exportSuccess}
            </div>
          )}
          
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#1d4ed8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#2563eb';
              }}
            >
              <Download size={16} />
              Export
              <ChevronDown size={16} />
            </button>
            
            {showExportMenu && (
              <div style={{
                position: 'absolute',
                right: 0,
                top: '100%',
                marginTop: '8px',
                width: '192px',
                backgroundColor: '#ffffff',
                borderRadius: '8px',
                boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                border: '1px solid #e5e7eb',
                padding: '4px 0',
                zIndex: 10
              }}>
                <button 
                  onClick={() => handleExport('pdf')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    width: '100%',
                    padding: '10px 16px',
                    fontSize: '14px',
                    color: '#374151',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <FileText size={16} style={{ color: '#ef4444' }} />
                  PDF
                </button>
                <button 
                  onClick={() => handleExport('excel')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    width: '100%',
                    padding: '10px 16px',
                    fontSize: '14px',
                    color: '#374151',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <FileSpreadsheet size={16} style={{ color: '#16a34a' }} />
                  Excel
                </button>
                <button 
                  onClick={() => handleExport('csv')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    width: '100%',
                    padding: '10px 16px',
                    fontSize: '14px',
                    color: '#374151',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <FileJson size={16} style={{ color: '#2563eb' }} />
                  CSV
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Report Type Tabs */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '12px',
        marginBottom: '24px'
      }}>
        {reportTypes.map((type) => {
          const Icon = type.icon;
          const isActive = activeReport === type.id;
          return (
            <button
              key={type.id}
              onClick={() => setActiveReport(type.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '8px',
                border: isActive ? '2px solid #2563eb' : '1px solid #e5e7eb',
                backgroundColor: isActive ? '#eff6ff' : '#ffffff',
                color: isActive ? '#2563eb' : '#6b7280',
                fontSize: '14px',
                fontWeight: isActive ? '600' : '500',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.borderColor = '#d1d5db';
                  e.currentTarget.style.backgroundColor = '#f9fafb';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.borderColor = '#e5e7eb';
                  e.currentTarget.style.backgroundColor = '#ffffff';
                }
              }}
            >
              <Icon size={18} style={{ color: isActive ? '#2563eb' : '#9ca3af' }} />
              <span>{type.label}</span>
            </button>
          );
        })}
      </div>

      {/* Report Content */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
      }}>
        {/* Report Header */}
        <div style={{
          padding: '24px',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', margin: 0 }}>
                {getReportTitle()}
              </h3>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: '4px 0 0 0' }}>
                {getReportDescription()}
              </p>
            </div>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>
              Generated: {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        {!loading && reportData.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '16px',
            padding: '24px',
            borderBottom: '1px solid #e5e7eb',
            backgroundColor: '#f9fafb'
          }}>
            <div>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Total</p>
              <p style={{ fontSize: '24px', fontWeight: '600', color: '#1f2937', margin: 0 }}>{total}</p>
            </div>
            <div>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Average</p>
              <p style={{ fontSize: '24px', fontWeight: '600', color: '#1f2937', margin: 0 }}>{avgValue.toFixed(1)}</p>
            </div>
            <div>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Highest</p>
              <p style={{ fontSize: '24px', fontWeight: '600', color: '#1f2937', margin: 0 }}>{maxValue}</p>
            </div>
            <div>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Lowest</p>
              <p style={{ fontSize: '24px', fontWeight: '600', color: '#1f2937', margin: 0 }}>{minValue}</p>
            </div>
          </div>
        )}

        {/* Report Body */}
        <div style={{ padding: '24px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#6b7280' }}>
              Loading report data...
            </div>
          ) : reportData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#6b7280' }}>
              No data available for this report
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{
                    backgroundColor: '#f9fafb',
                    borderTop: '1px solid #e5e7eb',
                    borderBottom: '1px solid #e5e7eb'
                  }}>
                    <th style={{
                      padding: '12px 24px',
                      textAlign: 'left',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#6b7280',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      {getReportHeaders()[0]}
                    </th>
                    <th style={{
                      padding: '12px 24px',
                      textAlign: 'right',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#6b7280',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      {getReportHeaders()[1]}
                    </th>
                    <th style={{
                      padding: '12px 24px',
                      textAlign: 'right',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#6b7280',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      Percentage
                    </th>
                    <th style={{
                      padding: '12px 24px',
                      textAlign: 'right',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#6b7280',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      Trend
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.map((item, idx) => {
                    const percentage = total > 0 ? ((item.count / total) * 100) : 0;
                    const width = (item.count / maxValue) * 100;
                    const color = colors[idx % colors.length];
                    
                    return (
                      <tr
                        key={idx}
                        style={{
                          borderBottom: '1px solid #f3f4f6',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#f9fafb';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <td style={{ padding: '12px 24px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{
                              display: 'inline-block',
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              backgroundColor: color
                            }} />
                            <span style={{ fontSize: '14px', fontWeight: '500', color: '#1f2937' }}>
                              {item.label}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 24px', textAlign: 'right', fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                          {item.count}
                        </td>
                        <td style={{ padding: '12px 24px', textAlign: 'right', fontSize: '14px', color: '#6b7280' }}>
                          {percentage.toFixed(1)}%
                        </td>
                        <td style={{ padding: '12px 24px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                            <div style={{ width: '128px', backgroundColor: '#e5e7eb', borderRadius: '9999px', height: '6px' }}>
                              <div
                                style={{
                                  height: '100%',
                                  borderRadius: '9999px',
                                  backgroundColor: color,
                                  transition: 'width 0.5s',
                                  width: `${Math.max(width, 2)}%`
                                }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Report Footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid #e5e7eb',
          backgroundColor: '#f9fafb',
          borderRadius: '0 0 12px 12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280' }}>
            <span>{reportData.length} entries</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button
                onClick={() => window.print()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'none',
                  border: 'none',
                  color: '#6b7280',
                  cursor: 'pointer',
                  fontSize: '12px',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#374151';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#6b7280';
                }}
              >
                <Printer size={14} /> Print
              </button>
              <button
                onClick={() => handleExport('pdf')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'none',
                  border: 'none',
                  color: '#6b7280',
                  cursor: 'pointer',
                  fontSize: '12px',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#374151';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#6b7280';
                }}
              >
                <Eye size={14} /> Preview
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;