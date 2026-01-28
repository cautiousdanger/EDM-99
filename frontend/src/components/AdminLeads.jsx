import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminLeads.css';
import { API_ENDPOINTS } from '../config/api';
import { authFetch, logout } from '../utils/auth';

function AdminLeads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const response = await authFetch(API_ENDPOINTS.LEADS);

      if (!response.ok) {
        if (response.status === 401) {
          logout();
          navigate('/login');
          return;
        }
        throw new Error('Failed to fetch leads');
      }

      const data = await response.json();
      setLeads(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching leads:', err);
      setError('Failed to fetch leads. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      const response = await authFetch(API_ENDPOINTS.LEADS_EXPORT);

      if (!response.ok) {
        throw new Error('Failed to export leads');
      }

      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get('content-disposition');
      let filename = 'leads.xlsx';
      if (contentDisposition) {
        // More robust regex to match filename handles both quoted and unquoted values
        const filenameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }

      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting leads:', err);
      alert('Failed to export leads. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const handleBack = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="admin-container">
        <div className="loading">Loading leads...</div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button onClick={handleBack} className="back-button">← Back</button>
          <h1>EDM Leads Management</h1>
        </div>
        <div className="admin-actions">
          <button onClick={fetchLeads} className="refresh-button">
            Refresh
          </button>
          <button
            onClick={handleExport}
            className="export-button"
            disabled={exporting || leads.length === 0}
          >
            {exporting ? 'Exporting...' : 'Export to Excel'}
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {leads.length === 0 ? (
        <div className="no-leads">
          <p>No leads found. Leads will appear here once users submit the download form.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="leads-table">
            <thead>
              <tr>
                <th>Serial No.</th>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Company</th>
                <th>Role</th>
                <th>File Name</th>
                <th>Submitted At</th>
                <th>IP Address</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead, index) => (
                <tr key={lead._id}>
                  <td>{index + 1}</td>
                  <td>{lead.firstName}</td>
                  <td>{lead.lastName}</td>
                  <td>{lead.email}</td>
                  <td>{lead.phone}</td>
                  <td>{lead.company}</td>
                  <td>{lead.role || 'N/A'}</td>
                  <td>{lead.fileName}</td>
                  <td>{formatDate(lead.submittedAt)}</td>
                  <td>{lead.ipAddress || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminLeads;
