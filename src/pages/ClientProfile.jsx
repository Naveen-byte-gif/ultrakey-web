import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './ClientProfile.css';

export default function ClientProfile() {
  const { user } = useAuth();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'client') {
      fetchClientProfile();
    } else {
      setError('Access denied. This page is for clients only.');
      setLoading(false);
    }
  }, [user]);

  const fetchClientProfile = async () => {
    try {
      const res = await api.get('/clients/profile/me');
      setClient(res.data);
    } catch (error) {
      setError(error.response?.data?.message || 'Error loading profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading profile...</div>;
  }

  if (error) {
    return (
      <div className="client-profile-page">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="client-profile-page">
        <div className="error-message">Client profile not found. Please contact administrator.</div>
      </div>
    );
  }

  return (
    <div className="client-profile-page">
      <div className="page-header">
        <h1>👤 My Profile</h1>
        <p className="page-subtitle">View your business profile information</p>
      </div>

      {client.logo && (
        <div className="client-logo-header">
          <div className="logo-display-container">
            <img 
              src={client.logo.startsWith('http') || client.logo.startsWith('//') ? client.logo : `${window.location.protocol}//${window.location.host}${client.logo}`} 
              alt={client.businessName}
              className="client-logo-large"
              onError={(e) => {
                e.target.style.display = 'none';
                if (e.target.nextSibling) {
                  e.target.nextSibling.style.display = 'flex';
                }
              }}
            />
            <div className="client-logo-placeholder-large" style={{ display: 'none' }}>
              {client.businessName.charAt(0).toUpperCase()}
            </div>
          </div>
          <h2 className="logo-business-name">{client.businessName}</h2>
        </div>
      )}

      <div className="profile-card">
        <div className="profile-section">
          <h2>Business Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <label>Business Name</label>
              <div className="info-value">{client.businessName || '-'}</div>
            </div>
            <div className="info-item">
              <label>Email</label>
              <div className="info-value">{client.email || '-'}</div>
            </div>
            <div className="info-item">
              <label>Website</label>
              <div className="info-value">
                {client.website ? (
                  <a href={client.website} target="_blank" rel="noopener noreferrer">
                    {client.website}
                  </a>
                ) : (
                  '-'
                )}
              </div>
            </div>
            <div className="info-item full-width">
              <label>Address</label>
              <div className="info-value">{client.address || '-'}</div>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h2>Contact Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <label>First Name</label>
              <div className="info-value">{client.firstName || client.userId?.firstName || '-'}</div>
            </div>
            <div className="info-item">
              <label>Last Name</label>
              <div className="info-value">{client.lastName || client.userId?.lastName || '-'}</div>
            </div>
            <div className="info-item">
              <label>Username</label>
              <div className="info-value">{client.userId?.username || '-'}</div>
            </div>
            <div className="info-item">
              <label>User Email</label>
              <div className="info-value">{client.userId?.email || '-'}</div>
            </div>
          </div>
        </div>

        {client.extraInfo && (
          <div className="profile-section">
            <h2>Additional Information</h2>
            <div className="info-item full-width">
              <div className="info-value" dangerouslySetInnerHTML={{ __html: client.extraInfo }} />
            </div>
          </div>
        )}

        <div className="profile-section">
          <h2>Account Status</h2>
          <div className="info-grid">
            <div className="info-item">
              <label>Status</label>
              <div className="info-value">
                <span className={`status-badge ${client.isActive ? 'active' : 'inactive'}`}>
                  {client.isActive ? '✓ Active' : '✗ Inactive'}
                </span>
              </div>
            </div>
            <div className="info-item">
              <label>Profile Created</label>
              <div className="info-value">
                {new Date(client.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-note">
        <p>ℹ️ This is your client profile. To update your information, please contact the administrator.</p>
      </div>
    </div>
  );
}

