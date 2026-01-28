// import { useState, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import './DownloadForm.css';
// import { API_URL } from '../utils/api';

// function DownloadForm() {
//   const { fileId } = useParams();
//   const navigate = useNavigate();

//   const [formData, setFormData] = useState({
//     firstName: '',
//     lastName: '',
//     email: '',
//     phone: '',
//     company: '',
//     role: ''
//   });

//   const [errors, setErrors] = useState({});
//   const [loading, setLoading] = useState(false);
//   const [submitted, setSubmitted] = useState(false);
//   const [fileNotFound, setFileNotFound] = useState(false);
//   const [downloadUrl, setDownloadUrl] = useState(null);

//   // Check if fileId is valid (not a placeholder)
//   useEffect(() => {
//     if (fileId === '{fileId}' || fileId === '%7BfileId%7D' || !fileId || fileId.length < 3) {
//       setFileNotFound(true);
//     }
//   }, [fileId]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//     // Clear error when user starts typing
//     if (errors[name]) {
//       setErrors(prev => ({
//         ...prev,
//         [name]: ''
//       }));
//     }
//   };

//   const validate = () => {
//     const newErrors = {};

//     if (!formData.firstName.trim()) {
//       newErrors.firstName = 'First name is required';
//     }

//     if (!formData.lastName.trim()) {
//       newErrors.lastName = 'Last name is required';
//     }

//     if (!formData.email.trim()) {
//       newErrors.email = 'Email is required';
//     } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
//       newErrors.email = 'Invalid email format';
//     }

//     if (!formData.phone.trim()) {
//       newErrors.phone = 'Phone number is required';
//     } else if (!/^[\d\s\-\+\(\)]+$/.test(formData.phone)) {
//       newErrors.phone = 'Invalid phone number format';
//     }

//     if (!formData.company.trim()) {
//       newErrors.company = 'Company is required';
//     }

//     if (!formData.role.trim()) {
//       newErrors.role = 'Role is required';
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!validate()) {
//       return;
//     }

//     setLoading(true);

//     try {
//       const response = await axios.post(`${API_URL}/leads`, {
//         ...formData,
//         fileId
//       });

//       if (response.data.success) {
//         // Store download URL for fallback button
//         const url = response.data.fileUrl || `${API_URL}/download/${fileId}`;
//         setDownloadUrl(url);
//         setSubmitted(true);

//         // Download the file automatically
//         // Use a more reliable method that works even with popup blockers
//         setTimeout(() => {
//           if (response.data.fileUrl) {
//             // External URL - try to open in new tab (browser will handle download)
//             window.open(response.data.fileUrl, '_blank');
//           } else {
//             // Local file - use API endpoint with download attribute
//             const link = document.createElement('a');
//             link.href = `${API_URL}/download/${fileId}`;
//             link.download = response.data.fileName || 'document.pdf';
//             document.body.appendChild(link);
//             link.click();
//             document.body.removeChild(link);
//           }
//         }, 500);
//       }
//     } catch (error) {
//       console.error('Error submitting form:', error);
//       alert(error.response?.data?.error || 'Failed to submit form. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (fileNotFound) {
//     return (
//       <div className="download-form-container">
//         <div className="error-message" style={{ 
//           background: 'rgba(255, 255, 255, 0.15)',
//           backdropFilter: 'blur(20px)',
//           WebkitBackdropFilter: 'blur(20px)',
//           padding: '40px', 
//           borderRadius: '20px', 
//           boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255, 255, 255, 0.3)',
//           maxWidth: '600px',
//           textAlign: 'center',
//           position: 'relative',
//           zIndex: 1
//         }}>
//           <h2 style={{ color: '#e74c3c', marginBottom: '20px' }}>⚠️ Invalid Link</h2>
//           <p style={{ color: '#666', marginBottom: '20px' }}>
//             The link you're using contains a placeholder. You need to use an actual file ID.
//           </p>
//           <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
//             <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>How to get a valid link:</p>
//             <ol style={{ textAlign: 'left', display: 'inline-block', margin: '0' }}>
//               <li>Go to <a href="/admin/upload" style={{ color: '#622347' }}>Upload File</a></li>
//               <li>Upload your file</li>
//               <li>Copy the download link provided</li>
//               <li>Use that link in your PDF</li>
//             </ol>
//           </div>
//           <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
//             <a 
//               href="/admin/upload" 
//               style={{ 
//                 padding: '12px 24px', 
//                 background: '#622347', 
//                 color: 'white', 
//                 textDecoration: 'none', 
//                 borderRadius: '12px', 
//                 fontWeight: '600',
//                 boxShadow: '0 4px 16px rgba(98, 35, 71, 0.3)'
//               }}
//             >
//               Upload File
//             </a>
//             <a 
//               href="/" 
//               style={{ 
//                 padding: '12px 24px', 
//                 background: '#95a5a6', 
//                 color: 'white', 
//                 textDecoration: 'none', 
//                 borderRadius: '8px', 
//                 fontWeight: '600' 
//               }}
//             >
//               Go Home
//             </a>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (submitted) {
//     return (
//       <div className="download-form-container">
//         <div className="success-message">
//           <h2>Thank You!</h2>
//           <p>Your information has been submitted successfully.</p>
//           <p>The file download should start automatically.</p>
//           {downloadUrl && (
//             <div style={{ marginTop: '20px' }}>
//               <p style={{ fontSize: '14px', color: '#000000', marginBottom: '10px' }}>
//                 If the download doesn't start automatically:
//               </p>
//               <a 
//                 href={downloadUrl} 
//                 target="_blank" 
//                 rel="noopener noreferrer"
//                 style={{
//                   display: 'inline-block',
//                   padding: '12px 24px',
//                   background: '#622347',
//                   color: 'white',
//                   textDecoration: 'none',
//                   borderRadius: '12px',
//                   fontWeight: '600',
//                   marginTop: '10px',
//                   boxShadow: '0 4px 16px rgba(98, 35, 71, 0.3)',
//                   transition: 'all 0.3s'
//                 }}
//               >
//                 Click Here to Download
//               </a>
//             </div>
//           )}
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="download-form-container">
//       <div className="download-form-card">
//         <img 
//           src="/cdr Logo black 8.png" 
//           alt="CDR Logo" 
//           className="logo-top-left"
//         />
//         <img 
//           src="/Untitled-1 8.png" 
//           alt="Logo" 
//           className="logo-top-right"
//         />
//         <h2>EDM Download System</h2>

//         <form onSubmit={handleSubmit} className="download-form">
//           <div className="form-row">
//             <div className="form-group">
//               <label htmlFor="firstName">First Name *</label>
//               <input
//                 type="text"
//                 id="firstName"
//                 name="firstName"
//                 value={formData.firstName}
//                 onChange={handleChange}
//                 className={errors.firstName ? 'error' : ''}
//                 placeholder="Enter your first name"
//               />
//               {errors.firstName && <span className="error-message">{errors.firstName}</span>}
//             </div>

//             <div className="form-group">
//               <label htmlFor="lastName">Last Name *</label>
//               <input
//                 type="text"
//                 id="lastName"
//                 name="lastName"
//                 value={formData.lastName}
//                 onChange={handleChange}
//                 className={errors.lastName ? 'error' : ''}
//                 placeholder="Enter your last name"
//               />
//               {errors.lastName && <span className="error-message">{errors.lastName}</span>}
//             </div>
//           </div>

//           <div className="form-group">
//             <label htmlFor="email">Email *</label>
//             <input
//               type="email"
//               id="email"
//               name="email"
//               value={formData.email}
//               onChange={handleChange}
//               className={errors.email ? 'error' : ''}
//               placeholder="Enter your email address"
//             />
//             {errors.email && <span className="error-message">{errors.email}</span>}
//           </div>

//           <div className="form-group">
//             <label htmlFor="phone">Phone Number *</label>
//             <input
//               type="tel"
//               id="phone"
//               name="phone"
//               value={formData.phone}
//               onChange={handleChange}
//               className={errors.phone ? 'error' : ''}
//               placeholder="Enter your phone number"
//             />
//             {errors.phone && <span className="error-message">{errors.phone}</span>}
//           </div>

//           <div className="form-group">
//             <label htmlFor="company">Company *</label>
//             <input
//               type="text"
//               id="company"
//               name="company"
//               value={formData.company}
//               onChange={handleChange}
//               className={errors.company ? 'error' : ''}
//               placeholder="Enter your company name"
//             />
//             {errors.company && <span className="error-message">{errors.company}</span>}
//           </div>

//           <div className="form-group">
//             <label htmlFor="role">Role *</label>
//             <input
//               type="text"
//               id="role"
//               name="role"
//               value={formData.role}
//               onChange={handleChange}
//               className={errors.role ? 'error' : ''}
//               placeholder="Enter your role/job title"
//             />
//             {errors.role && <span className="error-message">{errors.role}</span>}
//           </div>

//           <button 
//             type="submit" 
//             className="submit-button"
//             disabled={loading}
//           >
//             {loading ? 'Submitting...' : 'Submit & Download'}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }

// export default DownloadForm;

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './DownloadForm.css';
import { API_URL } from '../config/api';

function DownloadForm() {
  const { fileId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    role: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fileNotFound, setFileNotFound] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState(null);

  useEffect(() => {
    if (fileId === '{fileId}' || fileId === '%7BfileId%7D' || !fileId || fileId.length < 3) {
      setFileNotFound(true);
    }
  }, [fileId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.firstName.trim())) {
      newErrors.firstName = 'First name should only contain alphabets';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.lastName.trim())) {
      newErrors.lastName = 'Last name should only contain alphabets';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[a-zA-Z0-9.]+@[a-zA-Z0-9.]+\.[a-zA-Z]{2,}$/.test(formData.email.trim())) {
      newErrors.email = 'Invalid email format. Only alphabets, numbers, @ and . are allowed.';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9]+$/.test(formData.phone.trim())) {
      newErrors.phone = 'Phone must only contain numeric values';
    } else if (formData.phone.trim().length < 10 || formData.phone.trim().length > 15) {
      newErrors.phone = 'Phone number must be between 10 and 15 digits';
    }

    if (!formData.company.trim()) {
      newErrors.company = 'Company is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.company.trim())) {
      newErrors.company = 'Company name should only contain alphabets';
    }

    if (!formData.role.trim()) {
      newErrors.role = 'Role is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.role.trim())) {
      newErrors.role = 'Role should only contain alphabets';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/leads`, {
        ...formData,
        fileId
      });

      if (response.data.success) {
        const url = response.data.fileUrl || `${API_URL}/download/${fileId}`;
        setDownloadUrl(url);
        setSubmitted(true);

        setTimeout(() => {
          if (response.data.fileUrl) {
            window.open(response.data.fileUrl, '_blank');
          } else {
            const link = document.createElement('a');
            link.href = `${API_URL}/download/${fileId}`;
            link.download = response.data.fileName || 'document.pdf';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
        }, 500);
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      const serverError = error.response?.data;
      let message = 'Failed to submit form. Please try again.';

      if (serverError && serverError.errors && Array.isArray(serverError.errors)) {
        message = `Validation Failed: \n- ${serverError.errors.join('\n- ')}`;
      } else if (serverError && serverError.error) {
        message = serverError.error;
      }

      alert(message);
    } finally {
      setLoading(false);
    }
  };

  if (fileNotFound) {
    return (
      <div className="download-form-container">
        <div className="error-message">
          <h2>⚠️ Invalid Link</h2>
          <p>The link you're using contains a placeholder.</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="download-form-container">
        <div className="success-message">
          <h2>Thank You!</h2>
          <p>Your information has been submitted successfully.</p>

          {downloadUrl && (
            <a
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="download-button"
            >
              Click Here to Download
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="download-form-container">
      <div className="download-form-card">

        {/* ✅ LOGOS POSITIONED AS REQUESTED */}
        <img
          src="/Untitled-1 8.png"
          alt="Company Logo"
          className="logo-top-left"
        />

        <img
          src="/cdr Logo black 8.png"
          alt="CDR Logo"
          className="logo-top-right"
        />

        <h2>EDM Download System</h2>

        <form onSubmit={handleSubmit} className="download-form">

          <div className="form-row">
            <div className="form-group">
              <label>First Name *</label>
              <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} />
              {errors.firstName && <span className="error-message">{errors.firstName}</span>}
            </div>

            <div className="form-group">
              <label>Last Name *</label>
              <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} />
              {errors.lastName && <span className="error-message">{errors.lastName}</span>}
            </div>
          </div>

          <div className="form-group">
            <label>Email *</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label>Phone Number *</label>
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} />
            {errors.phone && <span className="error-message">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label>Company *</label>
            <input type="text" name="company" value={formData.company} onChange={handleChange} />
            {errors.company && <span className="error-message">{errors.company}</span>}
          </div>

          <div className="form-group">
            <label>Role *</label>
            <input type="text" name="role" value={formData.role} onChange={handleChange} />
            {errors.role && <span className="error-message">{errors.role}</span>}
          </div>

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit & Download'}
          </button>

        </form>
      </div>
    </div>
  );
}

export default DownloadForm;
