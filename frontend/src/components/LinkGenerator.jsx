import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LinkGenerator.css';
import { API_ENDPOINTS } from '../config/api';
import { authFetch, logout, getToken } from '../utils/auth';

function LinkGenerator() {
  const [method, setMethod] = useState('upload'); // 'upload' or 'url'
  const [file, setFile] = useState(null);
  const [fileUrl, setFileUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
    setResult(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setGenerating(true);
    setError(null);
    setResult(null);

    try {
      let response;

      if (method === 'upload') {
        // Upload file method
        if (!file) {
          setError('Please select a file to upload');
          setGenerating(false);
          return;
        }

        const formData = new FormData();
        formData.append('file', file);

        response = await fetch(API_ENDPOINTS.UPLOAD, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${getToken()}`
          },
          body: formData
        });

        if (!response.ok) {
          if (response.status === 401) {
            logout();
            navigate('/login');
            return;
          }
          const data = await response.json();
          throw new Error(data.error || 'Upload failed');
        }

        setFile(null);
        e.target.reset();
      } else {
        // URL method
        if (!fileUrl.trim()) {
          setError('Please enter a PDF URL');
          setGenerating(false);
          return;
        }

        // Validate that it's not a local file path
        const trimmedUrl = fileUrl.trim();
        if (trimmedUrl.startsWith('file://') || trimmedUrl.startsWith('C:/') || trimmedUrl.startsWith('C:\\') ||
          trimmedUrl.startsWith('/Users/') || trimmedUrl.startsWith('~/') || trimmedUrl.match(/^[A-Z]:[\\/]/)) {
          setError('Local file paths are not allowed. Please use a web URL (https://...) or upload the file instead.');
          setGenerating(false);
          return;
        }

        // Validate URL format
        try {
          const url = new URL(trimmedUrl);
          if (url.protocol !== 'http:' && url.protocol !== 'https:') {
            setError('Only HTTP and HTTPS URLs are allowed. Please use a web URL (https://...).');
            setGenerating(false);
            return;
          }
        } catch (err) {
          setError('Invalid URL format. Please enter a valid web URL (e.g., https://example.com/file.pdf)');
          setGenerating(false);
          return;
        }

        response = await authFetch(API_ENDPOINTS.GENERATE_LINK, {
          method: 'POST',
          body: JSON.stringify({
            fileUrl: fileUrl.trim(),
            fileName: fileName.trim() || undefined
          })
        });

        if (!response.ok) {
          if (response.status === 401) {
            logout();
            navigate('/login');
            return;
          }
          const data = await response.json();
          throw new Error(data.error || 'Link generation failed');
        }

        setFileUrl('');
        setFileName('');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error('Error generating link:', err);
      setError(err.message || 'Failed to generate link. Please try again.');
    } finally {
      setGenerating(false);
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

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className="link-generator-container">
      <div className="link-generator-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
          <button onClick={handleBack} className="back-btn">← Back</button>
          <h2 style={{ margin: 0 }}>Generate Universal Link</h2>
        </div>

        <div className="method-selector">
          <button
            type="button"
            onClick={() => setMethod('upload')}
            className={method === 'upload' ? 'method-btn active' : 'method-btn'}
          >
            📤 Upload File
          </button>
          <button
            type="button"
            onClick={() => setMethod('url')}
            className={method === 'url' ? 'method-btn active' : 'method-btn'}
          >
            🔗 Use PDF URL
          </button>
        </div>

        <form onSubmit={handleSubmit} className="generator-form">
          {method === 'upload' ? (
            <>
              <div className="form-group">
                <label htmlFor="file">Upload File *</label>
                <div className="file-input-wrapper">
                  <input
                    type="file"
                    id="file"
                    onChange={handleFileChange}
                    className="file-input"
                    disabled={generating}
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                  />
                  <label htmlFor="file" className="file-label">
                    {file ? file.name : 'Choose File (PDF/Word/PPT/Excel)'}
                  </label>
                </div>
                <small>Allowed: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX</small>
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <label htmlFor="fileUrl">PDF URL *</label>
                <input
                  type="url"
                  id="fileUrl"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  placeholder="https://example.com/document.pdf"
                  className={error ? 'error' : ''}
                  required
                />
                <small>
                  Enter a web URL (https://...) - Local file paths are not supported.
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="fileName">File Name (Optional)</label>
                <input
                  type="text"
                  id="fileName"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="document.pdf"
                />
                <small>Leave empty to auto-detect from URL</small>
              </div>
            </>
          )}

          {error && <div className="error-message">{error}</div>}

          <button
            type="submit"
            className="generate-button"
            disabled={generating}
          >
            {generating ? 'Generating...' : 'Generate Link'}
          </button>
        </form>

        {result && (
          <div className="result-box">
            <h3>✅ Link Generated Successfully!</h3>
            <div className="result-item">
              <label>Your Download Link:</label>
              <div className="result-link">
                <input
                  type="text"
                  value={result.downloadLink.startsWith('/')
                    ? `${window.location.origin}${result.downloadLink}`
                    : result.downloadLink}
                  readOnly
                  className="link-input"
                  onClick={(e) => e.target.select()}
                  onFocus={(e) => e.target.select()}
                />
                <button
                  onClick={() => copyToClipboard(result.downloadLink)}
                  className="copy-button"
                >
                  Copy
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default LinkGenerator;
