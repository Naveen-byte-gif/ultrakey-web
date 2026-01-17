import { useState, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import api from '../../utils/api';
import './SettingsForm.css';

export default function QuoteSettings({ onSave, clientId, clientSettings, onSaveSuccess }) {
  const [settings, setSettings] = useState({
    prefix: 'AKEYQ',
    suffix: '',
    autoIncrement: true,
    nextNumber: 1,
    validFor: 15,
    hideAdjustField: false,
    termsConditions: '',
    footer: '',
    acceptQuoteButton: true,
    acceptQuoteAction: 'convert_to_invoice',
    acceptQuoteText: '',
    acceptQuoteMessage: '',
    declineReasonRequired: true,
    declineQuoteMessage: '',
    adminNotices: {
      quoteViewed: false,
      quoteAccepted: true
    },
    template: 'template3',
    customCSS: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const isClientSpecific = !!clientId;

  useEffect(() => {
    if (isClientSpecific && clientSettings) {
      // Load client-specific settings
      if (clientSettings.quote) {
        setSettings(clientSettings.quote);
      }
    } else {
      // Load global settings
      fetchSettings();
    }
  }, [clientId, clientSettings, isClientSpecific]);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data.quote) {
        setSettings(res.data.quote);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      if (name.startsWith('adminNotices.')) {
        const key = name.split('.')[1];
        setSettings({
          ...settings,
          adminNotices: { ...settings.adminNotices, [key]: checked }
        });
      } else {
        setSettings({ ...settings, [name]: checked });
      }
    } else {
      setSettings({ ...settings, [name]: value });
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
        await api.put('/settings/quote', settings);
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
      <h2>Quote Settings</h2>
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
          <li><strong>Edit Numbering:</strong> Set quote prefix, suffix, and auto-increment settings</li>
          <li><strong>Edit Approval Flow:</strong> Configure accept/decline quote options and actions</li>
          <li><strong>Edit Templates:</strong> Choose quote template design (Template 1, 2, or 3)</li>
          <li><strong>Edit Content:</strong> Configure terms & conditions, footer with rich text editor</li>
          <li><strong>Edit Custom CSS:</strong> Add custom styling to quotes</li>
          <li><strong>All changes are saved</strong> and will apply to all new quotes</li>
        </ul>
      </div>
      <p className="info-text">Configure quotation settings, approval flow, templates, and display options.</p>
      
      {message && (
        <div className={message.includes('Error') ? 'error-message' : 'success-message'}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Prefix</label>
          <input
            type="text"
            name="prefix"
            value={settings.prefix}
            onChange={handleChange}
          />
          <small>Prefix before each Quote number. Can be left blank if you don't need a prefix.</small>
        </div>

        <div className="form-group">
          <label>Suffix</label>
          <input
            type="text"
            name="suffix"
            value={settings.suffix}
            onChange={handleChange}
          />
          <small>Suffix after each Quote number. Can be left blank if you don't need a suffix.</small>
        </div>

        <div className="checkbox-group">
          <input
            type="checkbox"
            name="autoIncrement"
            checked={settings.autoIncrement}
            onChange={handleChange}
          />
          <label>Yes, increment Quote numbers for me. (Recommended).</label>
        </div>

        <div className="form-group">
          <label>Next Number</label>
          <input
            type="number"
            name="nextNumber"
            value={settings.nextNumber}
            onChange={handleChange}
          />
          <small>The next number to use for auto incrementing. Can use leading zeros.</small>
        </div>

        <div className="form-group">
          <label>Quote Valid For (Days)</label>
          <input
            type="number"
            name="validFor"
            value={settings.validFor}
            onChange={handleChange}
          />
          <small>Number of days each Quote is valid for.</small>
        </div>

        <div className="checkbox-group">
          <input
            type="checkbox"
            name="hideAdjustField"
            checked={settings.hideAdjustField}
            onChange={handleChange}
          />
          <label>Yes, hide the adjust field on line items, I won't need this field.</label>
        </div>

        <div className="form-group">
          <label>Terms & Conditions</label>
          <ReactQuill
            value={settings.termsConditions}
            onChange={(value) => setSettings({ ...settings, termsConditions: value })}
            className="rich-text-editor"
          />
          <small>Terms and conditions displayed on the Quote. Can be overridden on individual Quotes.</small>
        </div>

        <div className="form-group">
          <label>Footer</label>
          <ReactQuill
            value={settings.footer}
            onChange={(value) => setSettings({ ...settings, footer: value })}
            className="rich-text-editor"
          />
          <small>The Quote will be displayed at the bottom of each Quote. Basic HTML is allowed.</small>
        </div>

        <h3>Accepting Quotes</h3>

        <div className="checkbox-group">
          <input
            type="checkbox"
            name="acceptQuoteButton"
            checked={settings.acceptQuoteButton}
            onChange={handleChange}
          />
          <label>Yes, show the 'Accept Quote' button on Quotes.</label>
        </div>

        <div className="form-group">
          <label>Accepted Quote Action</label>
          <select
            name="acceptQuoteAction"
            value={settings.acceptQuoteAction}
            onChange={handleChange}
          >
            <option value="convert_to_invoice">Convert Quote to Invoice and send to client</option>
            <option value="notify_only">Notify only</option>
          </select>
        </div>

        <div className="form-group">
          <label>Accept Quote Text</label>
          <ReactQuill
            value={settings.acceptQuoteText}
            onChange={(value) => setSettings({ ...settings, acceptQuoteText: value })}
            className="rich-text-editor"
          />
          <small>Text to add on the 'Accept Quote' popup. Basic HTML is allowed.</small>
        </div>

        <div className="form-group">
          <label>Decline Reason Required</label>
          <div className="checkbox-group">
            <input
              type="checkbox"
              name="declineReasonRequired"
              checked={settings.declineReasonRequired}
              onChange={handleChange}
            />
            <label>Yes, make the 'Reason for declining' field required.</label>
          </div>
        </div>

        <h3>Admin Notices</h3>
        <div className="checkbox-group">
          <input
            type="checkbox"
            name="adminNotices.quoteViewed"
            checked={settings.adminNotices.quoteViewed}
            onChange={handleChange}
          />
          <label>Quote Viewed</label>
        </div>
        <div className="checkbox-group">
          <input
            type="checkbox"
            name="adminNotices.quoteAccepted"
            checked={settings.adminNotices.quoteAccepted}
            onChange={handleChange}
          />
          <label>Quote Accepted</label>
        </div>

        <div className="form-group">
          <label>Template</label>
          <select
            name="template"
            value={settings.template}
            onChange={handleChange}
          >
            <option value="template1">Template 1</option>
            <option value="template2">Template 2</option>
            <option value="template3">Template 3</option>
          </select>
        </div>

        <div className="form-group">
          <label>Custom CSS</label>
          <textarea
            name="customCSS"
            value={settings.customCSS}
            onChange={handleChange}
            rows="6"
            placeholder="body { ... }"
          />
          <small>Add custom CSS to your Quotes.</small>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : 'Save'}
        </button>
      </form>
    </div>
  );
}

