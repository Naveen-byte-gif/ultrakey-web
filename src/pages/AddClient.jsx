import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './AddClient.css';

export default function AddClient() {
  const [formData, setFormData] = useState({
    userId: '',
    businessName: '',
    email: '',
    address: '',
    extraInfo: '',
    website: '',
    firstName: '',
    lastName: '',
    username: '',
    password: '',
    logo: ''
  });
  const [createNewUser, setCreateNewUser] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [logoPreview, setLogoPreview] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!createNewUser) {
      fetchUsers();
    }
  }, [createNewUser]);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (error) {
      console.error('Error fetching users:', error);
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
    setFieldErrors({});

    try {
      await api.post('/clients', formData);
      navigate('/clients');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Error creating client';
      const errorField = err.response?.data?.field;
      
      setError(errorMessage);
      
      // Set field-specific error
      if (errorField) {
        setFieldErrors({ [errorField]: errorMessage });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-client-page">
      <div className="page-header">
        <h1>➕ Add New Client</h1>
        <p className="info-text">
          Create a new client account. The client will be able to login to the mobile app and view their invoices & quotations.
        </p>
      </div>

      <div className="client-creation-guide">
        <h3>📋 What Happens When You Create a Client?</h3>
        <div className="guide-steps">
          <div className="guide-step">
            <div className="step-number">1</div>
            <div className="step-content">
              <strong>User Account Created</strong>
              <p>If creating new user: A login account is created with username, email, and password</p>
            </div>
          </div>
          <div className="guide-step">
            <div className="step-number">2</div>
            <div className="step-content">
              <strong>Client Record Created</strong>
              <p>Business information is saved and linked to the user account</p>
            </div>
          </div>
          <div className="guide-step">
            <div className="step-number">3</div>
            <div className="step-content">
              <strong>Client Can Login</strong>
              <p>Client can now login to Mobile App using email/username + password</p>
            </div>
          </div>
          <div className="guide-step">
            <div className="step-number">4</div>
            <div className="step-content">
              <strong>Client Can View Data</strong>
              <p>Client will see ONLY their invoices, quotations, and payment status</p>
            </div>
          </div>
        </div>
        <div className="guide-note">
          <strong>⚠️ Important:</strong>
          <p>• Client role is automatically set (cannot edit/delete)</p>
          <p>• Client can only VIEW their data, not edit or delete</p>
          <p>• You (Admin) can create invoices/quotes for this client</p>
        </div>
      </div>

      {error && (
        <div className="error-message" style={{
          padding: '16px',
          background: '#fee',
          border: '2px solid #fcc',
          borderRadius: '8px',
          marginBottom: '20px',
          color: '#c33',
          fontSize: '1rem',
          fontWeight: '500'
        }}>
          <strong>❌ Error:</strong> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="client-form">
        <div className="form-group client-type-selector">
          <label><strong>Step 1: Choose User Option</strong></label>
          <p className="selector-info">
            Select how to link this client to a user account
          </p>
          <div className="radio-group">
            <label className={`radio-option ${!createNewUser ? 'active' : ''}`}>
              <input
                type="radio"
                checked={!createNewUser}
                onChange={() => setCreateNewUser(false)}
              />
              <span>📋 Link to Existing User</span>
              <small>Use an already created user account</small>
            </label>
            <label className={`radio-option ${createNewUser ? 'active' : ''}`}>
              <input
                type="radio"
                checked={createNewUser}
                onChange={() => setCreateNewUser(true)}
              />
              <span>➕ Create New User Account</span>
              <small>Create a new login account for this client</small>
            </label>
          </div>
        </div>

        {!createNewUser ? (
          <div className="form-group">
            <label>Select Existing User Account *</label>
            <select
              name="userId"
              value={formData.userId}
              onChange={handleChange}
              required
            >
              <option value="">-- Choose an existing user --</option>
              {users.length === 0 ? (
                <option value="" disabled>No existing users found. Please create a new user.</option>
              ) : (
                users.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.email} ({user.username}) {user.firstName ? `- ${user.firstName} ${user.lastName || ''}` : ''}
                  </option>
                ))
              )}
            </select>
            <small>Select a user account that will be linked to this client</small>
          </div>
        ) : (
          <div className="user-creation-section">
            <h4>Create New User Account</h4>
            <p className="section-info">
              This will create a login account for the client
            </p>
            <div className="form-row">
              <div className="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={(e) => {
                    handleChange(e);
                    if (fieldErrors.username) setFieldErrors({ ...fieldErrors, username: '' });
                  }}
                  required
                  placeholder="client_username"
                  style={{
                    borderColor: fieldErrors.username ? '#f00' : undefined
                  }}
                />
                <small>Unique username for login</small>
                {fieldErrors.username && (
                  <div style={{ color: '#f00', fontSize: '0.875rem', marginTop: '4px' }}>
                    ⚠️ {fieldErrors.username}
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={(e) => {
                    handleChange(e);
                    if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: '' });
                  }}
                  required
                  placeholder="client@example.com"
                  style={{
                    borderColor: fieldErrors.email ? '#f00' : undefined
                  }}
                />
                <small>Email for login and notifications</small>
                {fieldErrors.email && (
                  <div style={{ color: '#f00', fontSize: '0.875rem', marginTop: '4px' }}>
                    ⚠️ {fieldErrors.email}
                  </div>
                )}
              </div>
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
                placeholder="Minimum 6 characters"
              />
              <small>Password must be at least 6 characters long</small>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="John"
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Doe"
                />
              </div>
            </div>
          </div>
        )}

        <div className="business-info-section">
          <h4>Business Information</h4>
          <p className="section-info">
            Client business details that appear on invoices
          </p>
        </div>

        <div className="form-group">
          <label>Client Logo/Image</label>
          <div className="logo-upload-container">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={uploading}
              id="logo-upload"
              style={{ display: 'none' }}
            />
            <label htmlFor="logo-upload" className="logo-upload-label">
              {uploading ? (
                <span className="uploading-text">📤 Uploading...</span>
              ) : (
                <span className="upload-icon">📷 Upload Logo</span>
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
                    document.getElementById('logo-upload').value = '';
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
                    document.getElementById('logo-upload').value = '';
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
          <label>Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows="4"
          />
        </div>

        <div className="form-group">
          <label>Extra Info</label>
          <textarea
            name="extraInfo"
            value={formData.extraInfo}
            onChange={handleChange}
            rows="3"
          />
        </div>

        <div className="form-group">
          <label>Website</label>
          <input
            type="url"
            name="website"
            value={formData.website}
            onChange={handleChange}
          />
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Creating Client...' : '✅ Create Client'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/clients')}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
        
        {loading && (
          <div className="creation-status">
            <p>🔄 Creating client account...</p>
            <ul>
              <li>{createNewUser ? 'Creating user account...' : 'Linking to existing user...'}</li>
              <li>Creating client record...</li>
              <li>Setting up access...</li>
            </ul>
          </div>
        )}
      </form>
    </div>
  );
}

