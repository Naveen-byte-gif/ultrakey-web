import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './SettingsForm.css';

export default function TaxSettings({ onSave, clientId, clientSettings, onSaveSuccess }) {
  const [settings, setSettings] = useState({
    pricesEnteredWithTax: false,
    taxPercentage: 18,
    taxName: 'GST (18%)'
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const isClientSpecific = !!clientId;

  useEffect(() => {
    if (isClientSpecific && clientSettings) {
      // Load client-specific settings
      if (clientSettings.tax) {
        setSettings(clientSettings.tax);
      }
    } else {
      // Load global settings
      fetchSettings();
    }
  }, [clientId, clientSettings, isClientSpecific]);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data.tax) {
        setSettings(res.data.tax);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings({
      ...settings,
      [name]: type === 'checkbox' ? checked : value
    });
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
        await api.put('/settings/tax', settings);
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
      <h2>Tax Settings</h2>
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
          <li><strong>Edit Tax Calculation:</strong> Choose if prices include tax or are exclusive of tax</li>
          <li><strong>Edit Tax Percentage:</strong> Set default tax rate (e.g., 18% for GST)</li>
          <li><strong>Edit Tax Name:</strong> Customize tax label (GST, VAT, etc.)</li>
          <li><strong>Automatic Calculation:</strong> Tax will be calculated automatically on all invoices/quotes</li>
        </ul>
      </div>
      <p className="info-text">Configure tax calculation method, percentage, and name for automatic tax calculation.</p>
      
      {message && (
        <div className={message.includes('Error') ? 'error-message' : 'success-message'}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Prices entered with tax</label>
          <div className="checkbox-group">
            <input
              type="radio"
              name="pricesEnteredWithTax"
              checked={!settings.pricesEnteredWithTax}
              onChange={() => setSettings({ ...settings, pricesEnteredWithTax: false })}
            />
            <label>No, I will enter prices exclusive of tax</label>
          </div>
          <div className="checkbox-group">
            <input
              type="radio"
              name="pricesEnteredWithTax"
              checked={settings.pricesEnteredWithTax}
              onChange={() => setSettings({ ...settings, pricesEnteredWithTax: true })}
            />
            <label>Yes, I will enter prices inclusive of tax</label>
          </div>
        </div>

        <div className="form-group">
          <label>Tax Percentage</label>
          <input
            type="number"
            name="taxPercentage"
            value={settings.taxPercentage}
            onChange={handleChange}
            min="0"
            max="100"
            step="0.01"
          />
          <small>Default tax percentage. Set to 0 or leave blank for no tax.</small>
        </div>

        <div className="form-group">
          <label>Tax Name</label>
          <input
            type="text"
            name="taxName"
            value={settings.taxName}
            onChange={handleChange}
            placeholder="GST, VAT, etc."
          />
          <small>The name of the tax for your country/region, GST, VAT, etc.</small>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : 'Save'}
        </button>
      </form>
    </div>
  );
}

