import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './SettingsForm.css';

export default function FinancialYearSettings({ onSave, clientId, clientSettings, onSaveSuccess }) {
  const [generalSettings, setGeneralSettings] = useState({
    yearStart: '01 Apr',
    yearEnd: '31 Mar'
  });
  const [paymentSettings, setPaymentSettings] = useState({
    currencySymbol: '₹',
    currencyPosition: 'left',
    thousandSeparator: ',',
    decimalSeparator: '.',
    numberOfDecimals: 2
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const isClientSpecific = !!clientId;

  useEffect(() => {
    if (isClientSpecific && clientSettings) {
      // Load client-specific settings
      if (clientSettings.general) {
        setGeneralSettings({
          yearStart: clientSettings.general.yearStart || '01 Apr',
          yearEnd: clientSettings.general.yearEnd || '31 Mar'
        });
      }
      if (clientSettings.payment) {
        setPaymentSettings({
          currencySymbol: clientSettings.payment.currencySymbol || '₹',
          currencyPosition: clientSettings.payment.currencyPosition || 'left',
          thousandSeparator: clientSettings.payment.thousandSeparator || ',',
          decimalSeparator: clientSettings.payment.decimalSeparator || '.',
          numberOfDecimals: clientSettings.payment.numberOfDecimals || 2
        });
      }
    } else {
      // Load global settings
      fetchSettings();
    }
  }, [clientId, clientSettings, isClientSpecific]);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data.general) {
        setGeneralSettings({
          yearStart: res.data.general.yearStart || '01 Apr',
          yearEnd: res.data.general.yearEnd || '31 Mar'
        });
      }
      if (res.data.payment) {
        setPaymentSettings({
          currencySymbol: res.data.payment.currencySymbol || '₹',
          currencyPosition: res.data.payment.currencyPosition || 'left',
          thousandSeparator: res.data.payment.thousandSeparator || ',',
          decimalSeparator: res.data.payment.decimalSeparator || '.',
          numberOfDecimals: res.data.payment.numberOfDecimals || 2
        });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleGeneralChange = (e) => {
    setGeneralSettings({ ...generalSettings, [e.target.name]: e.target.value });
  };

  const handlePaymentChange = (e) => {
    setPaymentSettings({ ...paymentSettings, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (isClientSpecific && onSave) {
        // Use the onSave callback from wizard for client-specific save
        const result = await onSave({
          general: generalSettings,
          payment: paymentSettings
        });
        if (result.success) {
          setMessage(`Settings saved successfully for client!`);
          if (onSaveSuccess) onSaveSuccess();
          setTimeout(() => setMessage(''), 3000);
        } else {
          setMessage(result.message || 'Error saving settings');
        }
      } else {
        // Global settings save
        await api.put('/settings/general', generalSettings);
        await api.put('/settings/payment', paymentSettings);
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
      <h2>Financial Year & Currency Settings</h2>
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
          <li><strong>Edit Financial Year:</strong> Set your fiscal year start and end dates</li>
          <li><strong>Edit Currency Format:</strong> Configure currency symbol, position, separators, and decimal places</li>
          <li><strong>Preview Available:</strong> See how currency will be displayed before saving</li>
          <li><strong>All changes are saved</strong> and will apply to all invoices and quotations</li>
        </ul>
      </div>
      <p className="info-text">
        Configure your financial year and currency format. These settings apply to all invoices and quotations.
      </p>
      
      {message && (
        <div className={message.includes('Error') ? 'error-message' : 'success-message'}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="settings-section">
          <h3>📅 Financial Year</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Financial Year Start *</label>
              <input
                type="text"
                name="yearStart"
                value={generalSettings.yearStart}
                onChange={handleGeneralChange}
                required
                placeholder="01 Apr"
              />
              <small>Start date of your fiscal year</small>
            </div>
            <div className="form-group">
              <label>Financial Year End *</label>
              <input
                type="text"
                name="yearEnd"
                value={generalSettings.yearEnd}
                onChange={handleGeneralChange}
                required
                placeholder="31 Mar"
              />
              <small>End date of your fiscal year</small>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h3>💰 Currency Configuration</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Currency Symbol *</label>
              <input
                type="text"
                name="currencySymbol"
                value={paymentSettings.currencySymbol}
                onChange={handlePaymentChange}
                required
                placeholder="₹"
                maxLength={3}
              />
              <small>Symbol for your currency (₹, $, €, etc.)</small>
            </div>
            <div className="form-group">
              <label>Currency Position *</label>
              <select
                name="currencyPosition"
                value={paymentSettings.currencyPosition}
                onChange={handlePaymentChange}
                required
              >
                <option value="left">Left (₹100)</option>
                <option value="right">Right (100₹)</option>
              </select>
              <small>Position of currency symbol</small>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Thousand Separator *</label>
              <input
                type="text"
                name="thousandSeparator"
                value={paymentSettings.thousandSeparator}
                onChange={handlePaymentChange}
                required
                placeholder=","
                maxLength={1}
              />
              <small>Separator for thousands (e.g., 1,000)</small>
            </div>
            <div className="form-group">
              <label>Decimal Separator *</label>
              <input
                type="text"
                name="decimalSeparator"
                value={paymentSettings.decimalSeparator}
                onChange={handlePaymentChange}
                required
                placeholder="."
                maxLength={1}
              />
              <small>Separator for decimals (e.g., 100.50)</small>
            </div>
            <div className="form-group">
              <label>Decimal Places *</label>
              <input
                type="number"
                name="numberOfDecimals"
                value={paymentSettings.numberOfDecimals}
                onChange={handlePaymentChange}
                required
                min="0"
                max="4"
              />
              <small>Number of decimal places (0-4)</small>
            </div>
          </div>

          <div className="preview-box">
            <strong>Preview:</strong>
            <div className="currency-preview">
              {paymentSettings.currencyPosition === 'left' 
                ? `${paymentSettings.currencySymbol}1${paymentSettings.thousandSeparator}000${paymentSettings.decimalSeparator}${'0'.repeat(paymentSettings.numberOfDecimals)}`
                : `1${paymentSettings.thousandSeparator}000${paymentSettings.decimalSeparator}${'0'.repeat(paymentSettings.numberOfDecimals)}${paymentSettings.currencySymbol}`
              }
            </div>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}

