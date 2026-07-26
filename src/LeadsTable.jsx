// src/LeadsTable.jsx - COMPLETE FIXED VERSION WITH NOTES FIELD
import React, { useEffect, useState } from 'react';
import api from './services/api';
import { Search, Plus, Edit2, Trash2, Eye, X } from 'lucide-react';

const LeadsTable = () => {
  const [leads, setLeads] = useState([]);
  const [editingLead, setEditingLead] = useState(null);
  const [viewingLead, setViewingLead] = useState(null);
  const [addingLead, setAddingLead] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await api.get('/clinics');
      setLeads(response.data);
    } catch (error) {
      console.error("Error fetching leads:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this lead?")) {
      try {
        await api.delete(`/clinics/delete/${id}`);
        fetchLeads();
      } catch (error) {
        console.error("Delete failed:", error);
        alert("Failed to delete lead. Please try again.");
      }
    }
  };

  const openEditModal = (lead) => {
    setEditingLead(lead);
    setFormData({ ...lead });
  };

  const openViewModal = (lead) => {
    setViewingLead(lead);
  };

  const openAddModal = () => {
    setAddingLead(true);
    setFormData({
      clinicName: '',
      clinicType: '',
      country: '',
      city: '',
      phoneNumber: '',
      email: '',
      websiteURL: '',
      fullAddress: '',
      automationStatus: 'Manual',
      googleRating: '',
      callStatus: 'New',
      appointmentMethod: '',
      notes: ''  // <-- ADDED NOTES FIELD
    });
  };

  const handleSaveEdit = async () => {
    try {
      await api.put(`/clinics/update/${editingLead._id}`, formData);
      setEditingLead(null);
      fetchLeads();
      alert("Lead updated successfully!");
    } catch (error) {
      console.error("Update failed:", error);
      alert("Failed to update lead. Please try again.");
    }
  };

  // ===== FIXED: Add Lead Function =====
  const handleAddLead = async () => {
    try {
      // Log the data being sent
      console.log("Sending data to backend:", formData);
      
      // Send POST request to /clinics/add
      const response = await api.post('/clinics/add', formData);
      
      console.log("Response from backend:", response.data);
      
      // Close modal, refresh list, show success
      setAddingLead(false);
      fetchLeads();
      alert("Lead added successfully!");
      
    } catch (error) {
      console.error("Add failed - Full error:", error);
      
      // Check if it's a validation error from MongoDB
      if (error.response?.status === 500) {
        alert("Error: " + error.response?.data?.error || "Server error. Please check your data.");
      } else if (error.response?.status === 404) {
        alert("Error: Route not found. Please check if the backend is running.");
      } else {
        alert("Failed to add lead: " + (error.response?.data?.error || error.message));
      }
    }
  };
  // ===== END FIXED FUNCTION =====

  // Filter leads based on search
  const filteredLeads = leads.filter(lead =>
    lead.clinicName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.country?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '256px' 
      }}>
        <div style={{ color: '#6b7280' }}>Loading leads...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '32px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '8px'
        }}>
          <h1 style={{ 
            fontSize: '28px', 
            fontWeight: '700', 
            color: '#1f2937',
            margin: 0
          }}>
            Leads
          </h1>
          <button 
            onClick={openAddModal}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 20px',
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
            <Plus size={18} />
            Add New Lead
          </button>
        </div>
        <p style={{ color: '#6b7280', margin: 0, fontSize: '14px' }}>
          Manage and track all your clinic leads
        </p>
      </div>

      {/* Search Bar */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '0 16px',
          maxWidth: '400px'
        }}>
          <Search size={18} style={{ color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Search leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: 'none',
              outline: 'none',
              fontSize: '14px',
              color: '#1f2937',
              background: 'transparent'
            }}
          />
        </div>
      </div>

      {/* ADD NEW LEAD MODAL */}
      {addingLead && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 50,
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '24px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px'
            }}>
              <h3 style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#1f2937',
                margin: 0
              }}>
                Add New Lead
              </h3>
              <button
                onClick={() => setAddingLead(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#6b7280',
                  padding: '4px'
                }}
              >
                <X size={20} />
              </button>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px'
            }}>
              {Object.entries({
                'Clinic Name': 'clinicName',
                'Clinic Type': 'clinicType',
                'Country': 'country',
                'City': 'city',
                'Phone Number': 'phoneNumber',
                'Email': 'email',
                'Website': 'websiteURL',
                'Automation Status': 'automationStatus',
                'Google Rating': 'googleRating',
                'Call Status': 'callStatus',
                'Full Address': 'fullAddress',
                'Appointment Method': 'appointmentMethod',
                'Notes': 'notes'  // <-- ADDED NOTES FIELD
              }).map(([label, key]) => (
                <div key={key} style={{ gridColumn: ['clinicName', 'fullAddress', 'notes'].includes(key) ? '1 / -1' : 'auto' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '4px'
                  }}>
                    {label}
                  </label>
                  {key === 'notes' ? (
                    <textarea
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                        fontSize: '14px',
                        color: '#1f2937',
                        outline: 'none',
                        transition: 'all 0.2s',
                        minHeight: '80px',
                        resize: 'vertical',
                        fontFamily: 'inherit'
                      }}
                      value={formData[key] || ''}
                      onChange={e => setFormData({...formData, [key]: e.target.value})}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = '#2563eb';
                        e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)';
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#e5e7eb';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                      placeholder="Add any additional notes here..."
                    />
                  ) : (
                    <input
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                        fontSize: '14px',
                        color: '#1f2937',
                        outline: 'none',
                        transition: 'all 0.2s'
                      }}
                      value={formData[key] || ''}
                      onChange={e => setFormData({...formData, [key]: e.target.value})}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = '#2563eb';
                        e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)';
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#e5e7eb';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  )}
                </div>
              ))}
            </div>

            <div style={{
              display: 'flex',
              gap: '8px',
              marginTop: '24px',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => setAddingLead(false)}
                style={{
                  padding: '8px 20px',
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddLead}
                style={{
                  padding: '8px 20px',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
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
                Add Lead
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODAL - Same as before */}
      {viewingLead && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 50,
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '32px',
            maxWidth: '700px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px'
            }}>
              <div>
                <h3 style={{
                  fontSize: '22px',
                  fontWeight: '700',
                  color: '#1f2937',
                  margin: 0
                }}>
                  {viewingLead.clinicName}
                </h3>
                <p style={{
                  fontSize: '14px',
                  color: '#6b7280',
                  margin: '4px 0 0 0'
                }}>
                  Clinic Details
                </p>
              </div>
              <button
                onClick={() => setViewingLead(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#6b7280',
                  padding: '8px',
                  borderRadius: '6px',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <X size={24} />
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px'
            }}>
              {/* Clinic Name */}
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Clinic Name
                </label>
                <p style={{
                  fontSize: '16px',
                  fontWeight: '500',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  {viewingLead.clinicName || 'N/A'}
                </p>
              </div>

              {/* Clinic Type */}
              <div>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Clinic Type
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  {viewingLead.clinicType || 'N/A'}
                </p>
              </div>

              {/* Country */}
              <div>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Country
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  {viewingLead.country || 'N/A'}
                </p>
              </div>

              {/* City */}
              <div>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  City
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  {viewingLead.city || 'N/A'}
                </p>
              </div>

              {/* Phone Number */}
              <div>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Phone Number
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  {viewingLead.phoneNumber || 'N/A'}
                </p>
              </div>

              {/* Email */}
              <div>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Email
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  {viewingLead.email || 'N/A'}
                </p>
              </div>

              {/* Website */}
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Website
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#2563eb',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  {viewingLead.websiteURL ? (
                    <a href={viewingLead.websiteURL} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', textDecoration: 'none' }}>
                      {viewingLead.websiteURL}
                    </a>
                  ) : 'N/A'}
                </p>
              </div>

              {/* Full Address */}
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Full Address
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  {viewingLead.fullAddress || 'N/A'}
                </p>
              </div>

              {/* Automation Status */}
              <div>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Automation Status
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  <span style={{
                    display: 'inline-block',
                    padding: '2px 12px',
                    borderRadius: '9999px',
                    fontSize: '12px',
                    fontWeight: '500',
                    backgroundColor: viewingLead.automationStatus === 'Automated' ? '#dcfce7' : '#f3f4f6',
                    color: viewingLead.automationStatus === 'Automated' ? '#166534' : '#374151'
                  }}>
                    {viewingLead.automationStatus || 'Manual'}
                  </span>
                </p>
              </div>

              {/* Rating */}
              <div>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Google Rating
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  {viewingLead.googleRating || 'N/A'} ⭐
                </p>
              </div>

              {/* Call Status */}
              <div>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Call Status
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  <span style={{
                    display: 'inline-block',
                    padding: '2px 12px',
                    borderRadius: '9999px',
                    fontSize: '12px',
                    fontWeight: '500',
                    backgroundColor: viewingLead.callStatus === 'New' ? '#dbeafe' :
                                   viewingLead.callStatus === 'Contacted' ? '#fef3c7' :
                                   viewingLead.callStatus === 'Qualified' ? '#dcfce7' :
                                   '#f3f4f6',
                    color: viewingLead.callStatus === 'New' ? '#1e40af' :
                           viewingLead.callStatus === 'Contacted' ? '#92400e' :
                           viewingLead.callStatus === 'Qualified' ? '#166534' :
                           '#374151'
                  }}>
                    {viewingLead.callStatus || 'New'}
                  </span>
                </p>
              </div>

              {/* Appointment Method */}
              <div>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Appointment Method
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px'
                }}>
                  {viewingLead.appointmentMethod || 'N/A'}
                </p>
              </div>

              {/* Notes */}
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Notes
                </label>
                <p style={{
                  fontSize: '14px',
                  color: '#1f2937',
                  margin: '4px 0 0 0',
                  padding: '8px 12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '6px',
                  minHeight: '40px',
                  whiteSpace: 'pre-wrap'
                }}>
                  {viewingLead.notes || 'No notes added'}
                </p>
              </div>
            </div>

            <div style={{
              display: 'flex',
              gap: '8px',
              marginTop: '24px',
              justifyContent: 'flex-end',
              borderTop: '1px solid #e5e7eb',
              paddingTop: '20px'
            }}>
              <button
                onClick={() => setViewingLead(null)}
                style={{
                  padding: '8px 24px',
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
              >
                Close
              </button>
              <button
                onClick={() => {
                  setViewingLead(null);
                  openEditModal(viewingLead);
                }}
                style={{
                  padding: '8px 24px',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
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
                Edit Clinic
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingLead && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 50,
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '24px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px'
            }}>
              <h3 style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#1f2937',
                margin: 0
              }}>
                Edit Clinic
              </h3>
              <button
                onClick={() => setEditingLead(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#6b7280',
                  padding: '4px'
                }}
              >
                <X size={20} />
              </button>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px'
            }}>
              {Object.entries({
                'Clinic Name': 'clinicName',
                'Clinic Type': 'clinicType',
                'Country': 'country',
                'City': 'city',
                'Phone Number': 'phoneNumber',
                'Email': 'email',
                'Website': 'websiteURL',
                'Automation': 'automationStatus',
                'Rating': 'googleRating',
                'Status': 'callStatus',
                'Full Address': 'fullAddress',
                'Appointment Method': 'appointmentMethod',
                'Notes': 'notes'
              }).map(([label, key]) => (
                <div key={key} style={{ gridColumn: ['clinicName', 'fullAddress', 'notes'].includes(key) ? '1 / -1' : 'auto' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '4px'
                  }}>
                    {label}
                  </label>
                  {key === 'notes' ? (
                    <textarea
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                        fontSize: '14px',
                        color: '#1f2937',
                        outline: 'none',
                        transition: 'all 0.2s',
                        minHeight: '80px',
                        resize: 'vertical',
                        fontFamily: 'inherit'
                      }}
                      value={formData[key] || ''}
                      onChange={e => setFormData({...formData, [key]: e.target.value})}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = '#2563eb';
                        e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)';
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#e5e7eb';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                      placeholder="Add any additional notes here..."
                    />
                  ) : (
                    <input
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                        fontSize: '14px',
                        color: '#1f2937',
                        outline: 'none',
                        transition: 'all 0.2s'
                      }}
                      value={formData[key] || ''}
                      onChange={e => setFormData({...formData, [key]: e.target.value})}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = '#2563eb';
                        e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)';
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#e5e7eb';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  )}
                </div>
              ))}
            </div>

            <div style={{
              display: 'flex',
              gap: '8px',
              marginTop: '24px',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => setEditingLead(null)}
                style={{
                  padding: '8px 20px',
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                style={{
                  padding: '8px 20px',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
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
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
 
      {/* TABLE */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        overflow: 'hidden',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '14px'
          }}>
            <thead>
              <tr style={{
                backgroundColor: '#f9fafb',
                borderBottom: '1px solid #e5e7eb'
              }}>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Clinic</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Type</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Location</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Status</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Rating</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{
                    padding: '48px 16px',
                    textAlign: 'center',
                    color: '#6b7280'
                  }}>
                    {searchTerm ? 'No leads match your search' : 'No leads found. Add some leads to get started!'}
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr
                    key={lead._id}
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
                    <td style={{ padding: '12px 16px' }}>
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
                          fontWeight: 'bold',
                          flexShrink: 0
                        }}>
                          {lead.clinicName?.charAt(0) || 'C'}
                        </div>
                        <div>
                          <p style={{
                            fontWeight: '500',
                            color: '#1f2937',
                            margin: 0
                          }}>
                            {lead.clinicName}
                          </p>
                          <p style={{
                            fontSize: '12px',
                            color: '#6b7280',
                            margin: 0
                          }}>
                            {lead.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#374151' }}>
                      {lead.clinicType || 'General'}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#374151' }}>
                      {lead.city}, {lead.country}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        borderRadius: '9999px',
                        fontSize: '12px',
                        fontWeight: '500',
                        backgroundColor: lead.callStatus === 'New' ? '#dbeafe' :
                                       lead.callStatus === 'Contacted' ? '#fef3c7' :
                                       lead.callStatus === 'Qualified' ? '#dcfce7' :
                                       '#f3f4f6',
                        color: lead.callStatus === 'New' ? '#1e40af' :
                               lead.callStatus === 'Contacted' ? '#92400e' :
                               lead.callStatus === 'Qualified' ? '#166534' :
                               '#374151'
                      }}>
                        {lead.callStatus || 'New'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#374151' }}>
                      {lead.googleRating || 'N/A'}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                        <button
                          onClick={() => openViewModal(lead)}
                          style={{
                            padding: '6px 10px',
                            backgroundColor: 'transparent',
                            color: '#6b7280',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            fontSize: '13px'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#f3f4f6';
                            e.currentTarget.style.color = '#2563eb';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = '#6b7280';
                          }}
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => openEditModal(lead)}
                          style={{
                            padding: '6px 10px',
                            backgroundColor: 'transparent',
                            color: '#2563eb',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            fontSize: '13px'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#dbeafe';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(lead._id)}
                          style={{
                            padding: '6px 10px',
                            backgroundColor: 'transparent',
                            color: '#ef4444',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            fontSize: '13px'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#fecaca';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LeadsTable;