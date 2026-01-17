import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './SettingsForm.css';

export default function BusinessSettings({ onSave, clientId, clientSettings, onSaveSuccess }) {
  const [settings, setSettings] = useState({
    logo: '',
    businessName: '',
    address: '',
    gstNumber: '',
    website: '',
    contactEmail: '',
    contactPhone: '',
    extraBusinessInfo: ''
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const isClientSpecific = !!clientId;

  useEffect(() => {
    if (isClientSpecific && clientSettings) {
      // Load client-specific settings
      if (clientSettings.business) {
        setSettings(clientSettings.business);
      }
    } else {
      // Load global settings
      fetchSettings();
    }
  }, [clientId, clientSettings, isClientSpecific]);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data.business) {
        setSettings(res.data.business);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };


  const handleChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('logo', file);

    try {
      const res = await api.post('/upload/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSettings({ ...settings, logo: res.data.url });
      setMessage('Logo uploaded successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error uploading logo: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (isClientSpecific && onSave) {
        // Use the onSave callback from wizard for client-specific save
        const result = await onSave(settings);
        if (result.success) {
          setMessage(`Settings saved successfully for client!`);
          if (onSaveSuccess) onSaveSuccess();
          setTimeout(() => setMessage(''), 3000);
        } else {
          setMessage(result.message || 'Error saving settings');
        }
      } else {
        // Global settings save
        await api.put('/settings/business', settings);
        setMessage('Settings saved successfully!');
        if (onSave) onSave();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage('Error saving settings: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-form">
      <h2>Business Settings</h2>
      <div style={{
        background: '#e3f2fd',
        border: '1px solid #2196f3',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '24px'
      }}>
        <h3 style={{ margin: '0 0 12px 0', color: '#1976d2', fontSize: '1.1rem' }}>
          💡 What You Can Configure Here:
        </h3>
        <ul style={{ margin: '0', paddingLeft: '20px', color: '#1565c0' }}>
          <li><strong>Upload Logo:</strong> Upload your business logo (image file) - will appear on all invoices/quotes</li>
          <li><strong>Edit Business Info:</strong> Business name, address, GST number, website, contact details</li>
          <li><strong>Extra Business Info:</strong> Add additional information with HTML formatting</li>
          <li><strong>All changes are saved</strong> and will appear on all future invoices and quotations</li>
        </ul>
      </div>
      <p className="info-text">All of the Business details below will be displayed on the Quotes & Invoices.</p>
      
      {message && (
        <div className={message.includes('Error') ? 'error-message' : 'success-message'}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Logo</label>
          <input
            type="text"
            name="logo"
            value={settings.logo}
            onChange={handleChange}
            placeholder="Logo URL"
          />
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={uploading}
            style={{ marginTop: '10px' }}
          />
          {uploading && <p>Uploading...</p>}
          {settings.logo && (
            <div style={{ marginTop: '10px' }}>
              <img src={settings.logo} alt="Logo" style={{ maxWidth: '200px', maxHeight: '100px' }} />
            </div>
          )}
          <small>Logo of your business. If no logo is added, the name of your business will be used instead.</small>
        </div>

        <div className="form-group">
          <label>Business Name *</label>
          <input
            type="text"
            name="businessName"
            value={settings.businessName}
            onChange={handleChange}
            required
            placeholder="Ultrakey IT Solutions Private Limited"
          />
          <small>This name appears on all invoices and quotations</small>
        </div>

        <div className="form-group">
          <label>Address *</label>
          <textarea
            name="address"
            value={settings.address}
            onChange={handleChange}
            rows="4"
            required
            placeholder="Flat No. 204, 2nd Floor, Cyber Residency..."
          />
          <small>Add your full address and format it anyway you like. Basic HTML is allowed.</small>
        </div>

        <div className="form-group">
          <label>GST / Tax ID</label>
          <input
            type="text"
            name="gstNumber"
            value={settings.gstNumber}
            onChange={handleChange}
            placeholder="36AADOU5062J1Z0"
          />
        </div>

        <div className="form-group">
          <label>Website URL</label>
          <input
            type="url"
            name="website"
            value={settings.website}
            onChange={handleChange}
            placeholder="https://example.com"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Contact Email *</label>
            <input
              type="email"
              name="contactEmail"
              value={settings.contactEmail}
              onChange={handleChange}
              required
              placeholder="contact@example.com"
            />
            <small>Email address for client communications</small>
          </div>
          <div className="form-group">
            <label>Contact Phone *</label>
            <input
              type="tel"
              name="contactPhone"
              value={settings.contactPhone}
              onChange={handleChange}
              required
              placeholder="+91 9876543210"
            />
            <small>Business contact number</small>
          </div>
        </div>

        <div className="form-group">
          <label>Extra Business Info</label>
          <textarea
            name="extraBusinessInfo"
            value={settings.extraBusinessInfo}
            onChange={handleChange}
            rows="4"
            placeholder="<p>GST No:</p> <p>36AADOU5062J1Z0</p>"
          />
          <small>Enter business info such as business number, phone number or email address and format it anyway you like. Basic HTML is allowed.</small>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : 'Save'}
        </button>
      </form>
    </div>
  );
}

