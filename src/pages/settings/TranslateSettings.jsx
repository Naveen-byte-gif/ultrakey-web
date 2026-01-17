import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './SettingsForm.css';

export default function TranslateSettings() {
  const [settings, setSettings] = useState({
    quoteLabel: 'Quote',
    quoteLabelPlural: 'Quotes',
    invoiceLabel: 'Invoice',
    invoiceLabelPlural: 'Invoices',
    hrsQty: 'Hrs/Qty',
    service: 'Service',
    ratePrice: 'Rate/Price',
    adjust: 'Adjust',
    subTotal: 'Sub Total',
    discount: 'Discount',
    total: 'Total',
    totalDue: 'Total Due'
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data.translate) {
        setSettings(res.data.translate);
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
      await api.put('/settings/translate', settings);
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
      <h2>Translate Settings</h2>
      <p className="info-text">
        Here you can translate strings into your own language, or simply change the text to suit your needs.
      </p>
      
      {message && (
        <div className={message.includes('Error') ? 'error-message' : 'success-message'}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Quote Label</label>
          <input
            type="text"
            name="quoteLabel"
            value={settings.quoteLabel}
            onChange={handleChange}
          />
          <small>You can change this from Quote to Estimate or Proposal (or any other word you like).</small>
        </div>

        <div className="form-group">
          <label>Quote Label Plural</label>
          <input
            type="text"
            name="quoteLabelPlural"
            value={settings.quoteLabelPlural}
            onChange={handleChange}
          />
          <small>The plural of the above.</small>
        </div>

        <div className="form-group">
          <label>Invoice Label</label>
          <input
            type="text"
            name="invoiceLabel"
            value={settings.invoiceLabel}
            onChange={handleChange}
          />
          <small>You can change this from Invoice to Tax Invoice (or any other word you like).</small>
        </div>

        <div className="form-group">
          <label>Invoice Label Plural</label>
          <input
            type="text"
            name="invoiceLabelPlural"
            value={settings.invoiceLabelPlural}
            onChange={handleChange}
          />
          <small>The plural of the above.</small>
        </div>

        <div className="form-group">
          <label>Hrs/Qty</label>
          <input
            type="text"
            name="hrsQty"
            value={settings.hrsQty}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Service</label>
          <input
            type="text"
            name="service"
            value={settings.service}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Rate/Price</label>
          <input
            type="text"
            name="ratePrice"
            value={settings.ratePrice}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Adjust</label>
          <input
            type="text"
            name="adjust"
            value={settings.adjust}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Sub Total</label>
          <input
            type="text"
            name="subTotal"
            value={settings.subTotal}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Discount</label>
          <input
            type="text"
            name="discount"
            value={settings.discount}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Total</label>
          <input
            type="text"
            name="total"
            value={settings.total}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Total Due</label>
          <input
            type="text"
            name="totalDue"
            value={settings.totalDue}
            onChange={handleChange}
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : 'Save'}
        </button>
      </form>
    </div>
  );
}

