import { useState, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import api from '../../utils/api';
import './SettingsForm.css';

export default function PaymentSettings({ onSave, clientId, clientSettings, onSaveSuccess }) {
  const [settings, setSettings] = useState({
    currencySymbol: '₹',
    currencyPosition: 'left',
    thousandSeparator: ',',
    decimalSeparator: '.',
    numberOfDecimals: 2,
    paymentPage: '',
    paymentPageFooter: '',
    bankDetails: '',
    genericPayment: '',
    paypalGateway: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const isClientSpecific = !!clientId;

  useEffect(() => {
    if (isClientSpecific && clientSettings) {
      // Load client-specific settings
      if (clientSettings.payment) {
        setSettings(clientSettings.payment);
      }
    } else {
      // Load global settings
      fetchSettings();
    }
  }, [clientId, clientSettings, isClientSpecific]);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data.payment) {
        setSettings(res.data.payment);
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
        await api.put('/settings/payment', settings);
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
      <h2>Payment Settings</h2>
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
          <li><strong>Currency Format:</strong> Set currency symbol, position, and number formatting</li>
          <li><strong>Payment Methods:</strong> Configure bank details, PayPal gateway, and payment instructions</li>
          <li><strong>Payment Page:</strong> Customize payment page content and footer</li>
          <li><strong>All changes are saved</strong> and will appear on invoices and payment pages</li>
        </ul>
      </div>
      <p className="info-text">Configure payment methods, currency formatting, and payment page settings.</p>
      
      {message && (
        <div className={message.includes('Error') ? 'error-message' : 'success-message'}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Currency Symbol</label>
          <input
            type="text"
            name="currencySymbol"
            value={settings.currencySymbol}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Currency Position</label>
          <select
            name="currencyPosition"
            value={settings.currencyPosition}
            onChange={handleChange}
          >
            <option value="left">Left ($100.00)</option>
            <option value="right">Right (100.00$)</option>
          </select>
        </div>

        <div className="form-group">
          <label>Thousand Separator</label>
          <input
            type="text"
            name="thousandSeparator"
            value={settings.thousandSeparator}
            onChange={handleChange}
            maxLength="1"
          />
        </div>

        <div className="form-group">
          <label>Decimal Separator</label>
          <input
            type="text"
            name="decimalSeparator"
            value={settings.decimalSeparator}
            onChange={handleChange}
            maxLength="1"
          />
        </div>

        <div className="form-group">
          <label>Number of Decimals</label>
          <input
            type="number"
            name="numberOfDecimals"
            value={settings.numberOfDecimals}
            onChange={handleChange}
            min="0"
            max="4"
          />
        </div>

        <div className="form-group">
          <label>Payment Page</label>
          <input
            type="text"
            name="paymentPage"
            value={settings.paymentPage}
            onChange={handleChange}
          />
          <small>Choose a page to use for PayPal and other available payment gateway messages.</small>
        </div>

        <div className="form-group">
          <label>Payment Page Footer</label>
          <ReactQuill
            value={settings.paymentPageFooter}
            onChange={(value) => setSettings({ ...settings, paymentPageFooter: value })}
            className="rich-text-editor"
          />
          <small>The footer will be displayed at the bottom of the payment page. Basic HTML is allowed.</small>
        </div>

        <h3>Payment Methods</h3>

        <div className="form-group">
          <label>Bank Details</label>
          <ReactQuill
            value={settings.bankDetails}
            onChange={(value) => setSettings({ ...settings, bankDetails: value })}
            className="rich-text-editor"
          />
          <small>Add your bank account details if you wish to allow direct bank deposits. HTML is allowed.</small>
        </div>

        <div className="form-group">
          <label>Generic Payment</label>
          <ReactQuill
            value={settings.genericPayment}
            onChange={(value) => setSettings({ ...settings, genericPayment: value })}
            className="rich-text-editor"
          />
          <small>Set a generic message or include further instructions for the user on how to pay. HTML is allowed.</small>
        </div>

        <div className="form-group">
          <label>PayPal Gateway</label>
          <input
            type="text"
            name="paypalGateway"
            value={settings.paypalGateway}
            onChange={handleChange}
            placeholder="PayPal API Key"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : 'Save'}
        </button>
      </form>
    </div>
  );
}

