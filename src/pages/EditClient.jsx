import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './AddClient.css';

export default function EditClient() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    businessName: '',
    email: '',
    address: '',
    extraInfo: '',
    website: '',
    firstName: '',
    lastName: '',
    logo: ''
  });
  const [linkedUser, setLinkedUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [logoPreview, setLogoPreview] = useState('');

  useEffect(() => {
    fetchClient();
  }, [id]);

  const fetchClient = async () => {
    try {
      const res = await api.get(`/clients/${id}`);
      const client = res.data;
      setFormData({
        businessName: client.businessName || '',
        email: client.email || '',
        address: client.address || '',
        extraInfo: client.extraInfo || '',
        website: client.website || '',
        firstName: client.firstName || '',
        lastName: client.lastName || '',
        logo: client.logo || ''
      });
      // Set logo preview if logo exists
      if (client.logo) {
        setLogoPreview(client.logo);
      }
      // Store linked user information
      if (client.userId) {
        setLinkedUser(client.userId);
      }
    } catch (error) {
      console.error('Error fetching client:', error);
      setError('Error loading client data');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size should be less than 5MB');
      return;
    }

    setUploading(true);
    setError('');
    const formDataToUpload = new FormData();
    formDataToUpload.append('logo', file);

    try {
      const res = await api.post('/upload/client-logo', formDataToUpload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData({ ...formData, logo: res.data.url });
      setLogoPreview(res.data.url);
      setError('');
    } catch (err) {
      setError('Error uploading image: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.put(`/clients/${id}`, formData);
      navigate('/clients');
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating client');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="loading">Loading client...</div>;
  }

  return (
    <div className="add-client-page">
      <div className="page-header">
        <h1>Edit Client</h1>
        <p className="info-text">
          Update client information
        </p>
      </div>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="client-form">
        {linkedUser && (
          <div className="linked-user-info">
            <div className="info-box">
              <h3>🔗 Linked User Account</h3>
              <div className="user-details">
                <div className="detail-item">
                  <span className="label">Username:</span>
                  <span className="value">{linkedUser.username || '-'}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Email:</span>
                  <span className="value">{linkedUser.email || '-'}</span>
                </div>
                {(linkedUser.firstName || linkedUser.lastName) && (
                  <div className="detail-item">
                    <span className="label">Name:</span>
                    <span className="value">
                      {[linkedUser.firstName, linkedUser.lastName].filter(Boolean).join(' ') || '-'}
                    </span>
                  </div>
                )}
              </div>
              <p className="info-note">This client is linked to the user account above. User information cannot be changed here.</p>
            </div>
          </div>
        )}

        <div className="form-group">
          <label>Client Logo/Image</label>
          <div className="logo-upload-container">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={uploading}
              id="logo-upload-edit"
              style={{ display: 'none' }}
            />
            <label htmlFor="logo-upload-edit" className="logo-upload-label">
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
                    document.getElementById('logo-upload-edit').value = '';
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
                    document.getElementById('logo-upload-edit').value = '';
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
          <label>Business/Client Name *</label>
          <input
            type="text"
            name="businessName"
            value={formData.businessName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>First Name</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Last Name</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows="4"
            placeholder="Full address..."
          />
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
        </div>

        <div className="form-group">
          <label>Extra Info</label>
          <textarea
            name="extraInfo"
            value={formData.extraInfo}
            onChange={handleChange}
            rows="3"
            placeholder="Additional information..."
          />
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Updating...' : 'Update Client'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/clients')}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

