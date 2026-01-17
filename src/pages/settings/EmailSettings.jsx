import { useState, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import api from '../../utils/api';
import './SettingsForm.css';

export default function EmailSettings({ onSave, clientId, clientSettings, onSaveSuccess }) {
  const [settings, setSettings] = useState({
    emailAddress: '',
    emailName: '',
    bccOnClientEmails: true,
    quoteAvailable: {
      subject: 'New quote %number% available',
      content: '',
      buttonText: 'View this quote online'
    },
    invoiceAvailable: {
      subject: 'New invoice %number% available',
      content: '',
      buttonText: 'View this invoice online'
    },
    paymentReceived: {
      subject: 'Thanks for your payment!',
      content: ''
    },
    paymentReminder: {
      whenToSend: {
        '7daysBefore': true,
        '3daysBefore': true,
        'onDueDate': true,
        '1dayAfter': true,
        '3daysAfter': true,
        '7daysAfter': true,
        '14daysAfter': true,
        '21daysAfter': true,
        '30daysAfter': true
      },
      subject: 'A friendly reminder',
      content: ''
    },
    footerText: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const isClientSpecific = !!clientId;

  useEffect(() => {
    if (isClientSpecific && clientSettings) {
      // Load client-specific settings
      if (clientSettings.email) {
        setSettings(clientSettings.email);
      }
    } else {
      // Load global settings
      fetchSettings();
    }
  }, [clientId, clientSettings, isClientSpecific]);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data.email) {
        setSettings(res.data.email);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setSettings({
        ...settings,
        [parent]: { ...settings[parent], [child]: type === 'checkbox' ? checked : value }
      });
    } else if (name.startsWith('whenToSend.')) {
      const key = name.split('.')[1];
      setSettings({
        ...settings,
        paymentReminder: {
          ...settings.paymentReminder,
          whenToSend: { ...settings.paymentReminder.whenToSend, [key]: checked }
        }
      });
    } else {
      setSettings({ ...settings, [name]: type === 'checkbox' ? checked : value });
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
        await api.put('/settings/email', settings);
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
      <h2>Email Settings</h2>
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
          <li><strong>Edit Email Address:</strong> Set sender email for automated emails</li>
          <li><strong>Edit Email Templates:</strong> Customize email content for quotes, invoices, payments</li>
          <li><strong>Edit Subject Lines:</strong> Configure email subjects with variables</li>
          <li><strong>Edit Payment Reminders:</strong> Set when to send payment reminder emails</li>
          <li><strong>Rich Text Editor:</strong> Format email content with HTML</li>
          <li><strong>All changes are saved</strong> and will be used for all automated emails</li>
        </ul>
      </div>
      <p className="info-text">Configure email templates, subjects, and automated email settings.</p>
      
      {message && (
        <div className={message.includes('Error') ? 'error-message' : 'success-message'}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            name="emailAddress"
            value={settings.emailAddress}
            onChange={handleChange}
          />
          <small>This email address is used to send automated emails (preferably your business email).</small>
        </div>

        <div className="form-group">
          <label>Email Name</label>
          <input
            type="text"
            name="emailName"
            value={settings.emailName}
            onChange={handleChange}
          />
          <small>This email name is used to send automated emails (preferably your business name).</small>
        </div>

        <div className="checkbox-group">
          <input
            type="checkbox"
            name="bccOnClientEmails"
            checked={settings.bccOnClientEmails}
            onChange={handleChange}
          />
          <label>Yes, send myself a copy of all client emails (Bcc). Recommended.</label>
        </div>

        <h3>Quote Available</h3>
        <div className="form-group">
          <label>Subject</label>
          <input
            type="text"
            name="quoteAvailable.subject"
            value={settings.quoteAvailable.subject}
            onChange={handleChange}
          />
          <small>(The subject of the email (variables) are allowed).</small>
        </div>
        <div className="form-group">
          <label>Content</label>
          <ReactQuill
            value={settings.quoteAvailable.content}
            onChange={(value) => setSettings({
              ...settings,
              quoteAvailable: { ...settings.quoteAvailable, content: value }
            })}
            className="rich-text-editor"
          />
        </div>
        <div className="form-group">
          <label>Button Text</label>
          <input
            type="text"
            name="quoteAvailable.buttonText"
            value={settings.quoteAvailable.buttonText}
            onChange={handleChange}
          />
        </div>

        <h3>Invoice Available</h3>
        <div className="form-group">
          <label>Subject</label>
          <input
            type="text"
            name="invoiceAvailable.subject"
            value={settings.invoiceAvailable.subject}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Content</label>
          <ReactQuill
            value={settings.invoiceAvailable.content}
            onChange={(value) => setSettings({
              ...settings,
              invoiceAvailable: { ...settings.invoiceAvailable, content: value }
            })}
            className="rich-text-editor"
          />
        </div>
        <div className="form-group">
          <label>Button Text</label>
          <input
            type="text"
            name="invoiceAvailable.buttonText"
            value={settings.invoiceAvailable.buttonText}
            onChange={handleChange}
          />
        </div>

        <h3>Payment Received</h3>
        <div className="form-group">
          <label>Subject</label>
          <input
            type="text"
            name="paymentReceived.subject"
            value={settings.paymentReceived.subject}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Content</label>
          <ReactQuill
            value={settings.paymentReceived.content}
            onChange={(value) => setSettings({
              ...settings,
              paymentReceived: { ...settings.paymentReceived, content: value }
            })}
            className="rich-text-editor"
          />
        </div>

        <h3>Payment Reminder</h3>
        <div className="form-group">
          <label>When to Send</label>
          {Object.entries({
            '7daysBefore': '7 days before Due Date',
            '3daysBefore': '3 days before Due Date',
            'onDueDate': 'On the Due Date',
            '1dayAfter': '1 day after Due Date',
            '3daysAfter': '3 days after Due Date',
            '7daysAfter': '7 days after Due Date',
            '14daysAfter': '14 days after Due Date',
            '21daysAfter': '21 days after Due Date',
            '30daysAfter': '30 days after Due Date'
          }).map(([key, label]) => (
            <div key={key} className="checkbox-group">
              <input
                type="checkbox"
                name={`whenToSend.${key}`}
                checked={settings.paymentReminder.whenToSend[key]}
                onChange={handleChange}
              />
              <label>{label}</label>
            </div>
          ))}
        </div>
        <div className="form-group">
          <label>Subject</label>
          <input
            type="text"
            name="paymentReminder.subject"
            value={settings.paymentReminder.subject}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Content</label>
          <ReactQuill
            value={settings.paymentReminder.content}
            onChange={(value) => setSettings({
              ...settings,
              paymentReminder: { ...settings.paymentReminder, content: value }
            })}
            className="rich-text-editor"
          />
        </div>

        <div className="form-group">
          <label>Footer Text</label>
          <ReactQuill
            value={settings.footerText}
            onChange={(value) => setSettings({ ...settings, footerText: value })}
            className="rich-text-editor"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : 'Save'}
        </button>
      </form>
    </div>
  );
}

