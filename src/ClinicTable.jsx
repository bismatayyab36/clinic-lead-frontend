import React, { useEffect, useState } from 'react';
import api from './services/api';

const ClinicTable = () => {
  const [clinics, setClinics] = useState([]);

  useEffect(() => {
    // This fetches the data from your backend /api/clinics route
    api.get('/clinics')
      .then(res => {
        setClinics(res.data);
      })
      .catch(err => console.error("Error fetching data:", err));
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2>Clinic Leads Dashboard</h2>
      <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ backgroundColor: '#f4f4f4' }}>
          <tr>
            <th>Clinic Name</th>
            <th>Type</th>
            <th>City</th>
            <th>Phone</th>
            <th>Automation</th>
            <th>Rating</th>
          </tr>
        </thead>
        <tbody>
          {clinics.map(clinic => (
            <tr key={clinic._id}>
              <td>{clinic.clinicName}</td>
              <td>{clinic.clinicType}</td>
              <td>{clinic.city}</td>
              <td>{clinic.phoneNumber}</td>
              <td>{clinic.automationStatus}</td>
              <td>{clinic.googleRating}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ClinicTable;