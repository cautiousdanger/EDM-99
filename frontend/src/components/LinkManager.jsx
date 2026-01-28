import { useState, useEffect } from 'react';
import axios from 'axios';
import './LinkManager.css';
import { API_URL } from '../utils/api';

function LinkManager() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ fileUrl: '', fileName: '' });

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/files`);
      setFiles(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching files:', err);
      setError('Failed to fetch files. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (file) => {
    setEditingId(file.fileId);
    setEditForm({
      fileUrl: file.fileUrl || '',
      fileName: file.originalName || ''
    });
  };

  const handleUpdate = async (fileId) => {
    try {
      await axios.put(`${API_URL}/files/${fileId}`, editForm);
      await fetchFiles();
      setEditingId(null);
      setEditForm({ fileUrl: '', fileName: '' });
      alert('Link updated successfully!');
    } catch (err) {
      console.error('Error updating file:', err);
      alert(err.response?.data?.error || 'Failed to update link');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ fileUrl: '', fileName: '' });
  };

  const copyLink = (link) => {
    navigator.clipboard.writeText(link);
    alert('Link copied to clipboard!');
  };

  // Use current origin (works for both localhost and network IP)
  const frontendUrl = window.location.origin;

  if (loading) {
    return (
      <div className="link-manager-container">
        <div className="loading">Loading links...</div>
      </div>
    );
  }

  return (
    <div className="link-manager-container">
      <div className="manager-header">
        <h1>Manage Your Links</h1>
        <p className="manager-subtitle">
          View all your links, update PDF URLs, and manage downloads. 
          All data is stored in one MongoDB database.
        </p>
        <button onClick={fetchFiles} className="refresh-button">
          Refresh
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="stats-bar">
        <div className="stat-item">
          <span className="stat-label">Total Links:</span>
          <span className="stat-value">{files.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Total Downloads:</span>
          <span className="stat-value">
            {files.reduce((sum, file) => sum + (file.downloadCount || 0), 0)}
          </span>
        </div>
      </div>

      {files.length === 0 ? (
        <div className="no-files">
          <p>No links found. Create a link by uploading a file or generating from URL.</p>
        </div>
      ) : (
        <div className="files-grid">
          {files.map((file) => (
            <div key={file._id} className="file-card">
              <div className="file-header">
                <h3>{file.originalName}</h3>
                <span className="file-id">ID: {file.fileId}</span>
              </div>

              <div className="file-info">
                <div className="info-row">
                  <label>Download Link:</label>
                  <div className="link-display">
                    <input
                      type="text"
                      value={`${window.location.origin}/download/${file.fileId}`}
                      readOnly
                      className="link-input-small"
                    />
                    <button
                      onClick={() => copyLink(`${window.location.origin}/download/${file.fileId}`)}
                      className="copy-btn-small"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                {editingId === file.fileId ? (
                  <div className="edit-form">
                    <div className="form-group-small">
                      <label>PDF URL:</label>
                      <input
                        type="url"
                        value={editForm.fileUrl}
                        onChange={(e) => setEditForm({ ...editForm, fileUrl: e.target.value })}
                        placeholder="https://example.com/file.pdf"
                        className="input-small"
                      />
                    </div>
                    <div className="form-group-small">
                      <label>File Name:</label>
                      <input
                        type="text"
                        value={editForm.fileName}
                        onChange={(e) => setEditForm({ ...editForm, fileName: e.target.value })}
                        placeholder="document.pdf"
                        className="input-small"
                      />
                    </div>
                    <div className="edit-actions">
                      <button
                        onClick={() => handleUpdate(file.fileId)}
                        className="save-btn"
                      >
                        Save
                      </button>
                      <button onClick={cancelEdit} className="cancel-btn">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="info-row">
                      <label>PDF URL:</label>
                      <span className="info-value">
                        {file.fileUrl || file.filePath || 'Local file'}
                      </span>
                    </div>
                    <div className="info-row">
                      <label>Downloads:</label>
                      <span className="info-value">{file.downloadCount || 0}</span>
                    </div>
                    <div className="info-row">
                      <label>Created:</label>
                      <span className="info-value">
                        {new Date(file.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <button
                      onClick={() => handleEdit(file)}
                      className="edit-button"
                    >
                      Update PDF URL
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default LinkManager;

