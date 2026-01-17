import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './SettingsForm.css';

export default function GeneralSettings({ onSave }) {
  const [settings, setSettings] = useState({
    yearStart: '01 Apr',
    yearEnd: '31 Mar',
    preDefinedLineItems: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data.general) {
        setSettings(res.data.general);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await api.put('/settings/general', settings);
      setMessage('Settings saved successfully!');
      if (onSave) onSave();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error saving settings: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-form">
      <h2>General Settings</h2>
      <p className="info-text">Just some general options.</p>
      
      {message && (
        <div className={message.includes('Error') ? 'error-message' : 'success-message'}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Year Start</label>
          <input
            type="text"
            name="yearStart"
            value={settings.yearStart}
            onChange={handleChange}
            placeholder="01 Apr"
          />
          <small>The start date of the fiscal year</small>
        </div>

        <div className="form-group">
          <label>Year End</label>
          <input
            type="text"
            name="yearEnd"
            value={settings.yearEnd}
            onChange={handleChange}
            placeholder="31 Mar"
          />
          <small>The end date of the fiscal year</small>
        </div>

        <div className="form-group">
          <label>Pre-Defined Line Items</label>
          <textarea
            name="preDefinedLineItems"
            value={settings.preDefinedLineItems}
            onChange={handleChange}
            rows="10"
            placeholder="1 | Domain Registration Charges per year | 1600 | Domain Registration Per Year&#10;1 | Hosting Plan for 1 year | 2500 | Web Hosting Space for 1 year"
          />
          <small>
            Add 1 line item per line in this format: Qty | Title | Price | Description. 
            Each field separated with a | symbol. Price should be numbers only, no currency symbol.
          </small>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : 'Save'}
        </button>
      </form>
    </div>
  );
}

