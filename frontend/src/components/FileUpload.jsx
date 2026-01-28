import { useState } from 'react';
import axios from 'axios';
import './FileUpload.css';
import { API_URL } from '../utils/api';

function FileUpload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setResult(null);
    setError(null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setError('Please select a file');
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setResult(response.data);
      setFile(null);
      // Reset file input
      e.target.reset();
    } catch (err) {
      console.error('Error uploading file:', err);
      
      // Better error messages
      if (err.code === 'ERR_NETWORK' || err.message.includes('ECONNREFUSED')) {
        setError('Cannot connect to backend server. Make sure the backend is running on port 5000.');
      } else if (err.response) {
        setError(err.response.data?.error || `Server error: ${err.response.status}`);
      } else {
        setError(`Failed to upload file: ${err.message || 'Unknown error'}`);
      }
    } finally {
      setUploading(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      // Convert relative link to full URL if needed
      let fullUrl = text;
      if (text.startsWith('/')) {
        fullUrl = `${window.location.origin}${text}`;
      }
      
      await navigator.clipboard.writeText(fullUrl);
      alert('Link copied to clipboard!');
    } catch (err) {
      // Fallback for older browsers
      let fullUrl = text;
      if (text.startsWith('/')) {
        fullUrl = `${window.location.origin}${text}`;
      }
      
      const textArea = document.createElement('textarea');
      textArea.value = fullUrl;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        alert('Link copied to clipboard!');
      } catch (err) {
        alert('Failed to copy. Please select and copy manually.');
      }
      document.body.removeChild(textArea);
    }
  };

  const selectLink = (e) => {
    e.target.select();
  };

  const openLink = (link) => {
    // Convert relative link to full URL if needed
    let fullUrl = link;
    if (link.startsWith('/')) {
      fullUrl = `${window.location.origin}${link}`;
    }
    window.open(fullUrl, '_blank');
  };

  return (
    <div className="upload-container">
      <div className="upload-card">
        <h2>Upload Document & Get Universal Link</h2>
        <p className="upload-subtitle">
          Upload your file → Get ONE universal link → Put link anywhere → 
          When clicked → Form opens → User fills details → Document downloads → Details saved
        </p>

        <form onSubmit={handleUpload} className="upload-form">
          <div className="file-input-wrapper">
            <input
              type="file"
              id="file"
              onChange={handleFileChange}
              className="file-input"
              disabled={uploading}
            />
            <label htmlFor="file" className="file-label">
              {file ? file.name : 'Choose File'}
            </label>
          </div>

          {error && (
            <div className="error-message">
              {error}
              {error.includes('Cannot connect to backend') && (
                <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
                  <strong>Quick Fix:</strong> Make sure backend is running:
                  <br />
                  <code style={{ background: '#f0f0f0', padding: '2px 6px', borderRadius: '3px' }}>
                    cd backend && npm run dev
                  </code>
                </div>
              )}
            </div>
          )}

          <button 
            type="submit" 
            className="upload-button"
            disabled={uploading || !file}
          >
            {uploading ? 'Uploading...' : 'Upload File'}
          </button>
        </form>

        {result && (
          <div className="result-box">
            <h3>Upload Successful!</h3>
            <div className="result-item">
              <label>File ID:</label>
              <div className="result-value">{result.fileId}</div>
            </div>
            <div className="result-item">
              <label>Download Link:</label>
              <div className="result-link">
                <input 
                  type="text" 
                  value={result.downloadLink.startsWith('/') 
                    ? `${window.location.origin}${result.downloadLink}` 
                    : result.downloadLink} 
                  readOnly 
                  className="link-input"
                  onClick={selectLink}
                  onFocus={selectLink}
                />
                <button 
                  onClick={() => copyToClipboard(result.downloadLink)}
                  className="copy-button"
                  title="Copy link to clipboard"
                >
                  Copy
                </button>
                <button 
                  onClick={() => openLink(result.downloadLink)}
                  className="open-button"
                  title="Open link in new tab"
                >
                  Open
                </button>
              </div>
              <p className="link-instruction">
                <strong>🎯 Complete Workflow:</strong>
                <br />
                1. <strong>Copy the link above</strong>
                <br />
                2. <strong>Open your document</strong> (the same one you uploaded)
                <br />
                3. <strong>Add link as hyperlink:</strong>
                <br />
                &nbsp;&nbsp;&nbsp;• <strong>PDF:</strong> Adobe Acrobat → Tools → Edit PDF → Link → Paste link
                <br />
                &nbsp;&nbsp;&nbsp;• <strong>Word:</strong> Select text → Right-click → Hyperlink → Paste link
                <br />
                &nbsp;&nbsp;&nbsp;• <strong>PowerPoint:</strong> Insert → Hyperlink → Paste link
                <br />
                4. <strong>Save your document</strong>
                <br />
                5. <strong>When users click the link:</strong>
                <br />
                &nbsp;&nbsp;&nbsp;→ Form opens (Details Fill Container)
                <br />
                &nbsp;&nbsp;&nbsp;→ User fills: First Name, Last Name, Email, Phone, Company
                <br />
                &nbsp;&nbsp;&nbsp;→ User clicks "Submit & Download"
                <br />
                &nbsp;&nbsp;&nbsp;→ <strong>Your document downloads</strong>
                <br />
                &nbsp;&nbsp;&nbsp;→ Details saved to MongoDB → Export to Excel available
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default FileUpload;

