import { useState, useEffect } from 'react';
import api from '../../../utils/api';
import '../ClientWizard.css';

export default function ClientBusinessProfile({ clientData, onSave, onSaveSuccess }) {
  const [formData, setFormData] = useState({
    businessName: '',
    logo: '',
    website: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [logoPreview, setLogoPreview] = useState('');

  useEffect(() => {
    if (clientData) {
      setFormData({
        businessName: clientData.businessName || '',
        logo: clientData.logo || '',
        website: clientData.website || ''
      });
      if (clientData.logo) {
        setLogoPreview(clientData.logo);
      }
    }
  }, [clientData]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('Image size should be less than 5MB');
      return;
    }

    setUploading(true);
    setMessage('');
    const formDataToUpload = new FormData();
    formDataToUpload.append('logo', file);

    try {
      const res = await api.post('/upload/client-logo', formDataToUpload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData({ ...formData, logo: res.data.url });
      setLogoPreview(res.data.url);
      setMessage('');
    } catch (err) {
      setMessage('Error uploading image: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const result = await onSave(formData);
      if (result.success) {
        setMessage('Business profile saved successfully!');
        if (onSaveSuccess) onSaveSuccess();
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(result.message || 'Error saving business profile');
      }
    } catch (error) {
      setMessage('Error saving: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="client-step-form">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Business/Client Name *</label>
          <input
            type="text"
            name="businessName"
            value={formData.businessName}
            onChange={handleChange}
            required
            placeholder="Enter business name"
          />
          <small>This name appears on all invoices and quotations for this client</small>
        </div>

        <div className="form-group">
          <label>Client Logo/Image</label>
          <div className="logo-upload-container">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={uploading}
              id="logo-upload-business"
              style={{ display: 'none' }}
            />
            <label htmlFor="logo-upload-business" className="logo-upload-label">
              {uploading ? (
                <span className="uploading-text">📤 Uploading...</span>
              ) : (
                <span className="upload-icon">📷 {logoPreview || formData.logo ? 'Change Logo' : 'Upload Logo'}</span>
              )}
            </label>
            {logoPreview && (
              <div className="logo-preview">
                <img src={logoPreview} alt="Logo Preview" className="logo-preview-image" />
                <button
                  type="button"
                  onClick={() => {
                    setFormData({ ...formData, logo: '' });
                    setLogoPreview('');
                    document.getElementById('logo-upload-business').value = '';
                  }}
                  className="remove-logo-btn"
                >
                  ✕ Remove
                </button>
              </div>
            )}
            {formData.logo && !logoPreview && (
              <div className="logo-preview">
                <img src={formData.logo} alt="Logo Preview" className="logo-preview-image" />
                <button
                  type="button"
                  onClick={() => {
                    setFormData({ ...formData, logo: '' });
                    setLogoPreview('');
                    document.getElementById('logo-upload-business').value = '';
                  }}
                  className="remove-logo-btn"
                >
                  ✕ Remove
                </button>
              </div>
            )}
          </div>
          <small>Upload a logo or image for this client (optional). Max size: 5MB</small>
        </div>

        <div className="form-group">
          <label>Website</label>
          <input
            type="url"
            name="website"
            value={formData.website}
            onChange={handleChange}
            placeholder="https://example.com"
          />
          <small>Client's website URL (optional)</small>
        </div>

        {message && (
          <div className={message.includes('Error') || message.includes('error') ? 'error-message' : 'success-message'}>
            {message}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={loading || uploading} className="btn-primary">
            {loading ? 'Saving...' : '💾 Save Business Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}

