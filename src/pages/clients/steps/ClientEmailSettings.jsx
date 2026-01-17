import { useState, useEffect } from 'react';
import '../ClientWizard.css';

export default function ClientEmailSettings({ clientData, onSave, onSaveSuccess }) {
  const [formData, setFormData] = useState({
    emailPrefs: {
      ccEmails: '',
      bccEmails: '',
      emailTemplate: 'default',
      sendPDF: true
    }
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (clientData) {
      setFormData({
        emailPrefs: clientData.emailPrefs || {
          ccEmails: '',
          bccEmails: '',
          emailTemplate: 'default',
          sendPDF: true
        }
      });
    }
  }, [clientData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setFormData({
        ...formData,
        emailPrefs: { ...formData.emailPrefs, [name]: checked }
      });
    } else {
      setFormData({
        ...formData,
        emailPrefs: { ...formData.emailPrefs, [name]: value }
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const result = await onSave(formData);
      if (result.success) {
        setMessage('Email settings saved successfully!');
        if (onSaveSuccess) onSaveSuccess();
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(result.message || 'Error saving email settings');
      }
    } catch (error) {
      setMessage('Error saving: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="client-step-form">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>CC Email Addresses</label>
          <input
            type="text"
            name="ccEmails"
            value={formData.emailPrefs.ccEmails}
            onChange={handleChange}
            placeholder="email1@example.com, email2@example.com"
          />
          <small>Additional email addresses to CC on emails (comma-separated)</small>
        </div>

        <div className="form-group">
          <label>BCC Email Addresses</label>
          <input
            type="text"
            name="bccEmails"
            value={formData.emailPrefs.bccEmails}
            onChange={handleChange}
            placeholder="email1@example.com, email2@example.com"
          />
          <small>Email addresses to BCC on emails (comma-separated)</small>
        </div>

        <div className="form-group">
          <label>Email Template</label>
          <select
            name="emailTemplate"
            value={formData.emailPrefs.emailTemplate}
            onChange={handleChange}
          >
            <option value="default">Default Template</option>
            <option value="professional">Professional</option>
            <option value="simple">Simple</option>
            <option value="detailed">Detailed</option>
          </select>
          <small>Email template style for this client</small>
        </div>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              name="sendPDF"
              checked={formData.emailPrefs.sendPDF}
              onChange={handleChange}
            />
            Attach PDF to emails
          </label>
          <small>Automatically attach PDF documents to emails sent to this client</small>
        </div>

        {message && (
          <div className={message.includes('Error') || message.includes('error') ? 'error-message' : 'success-message'}>
            {message}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : '💾 Save Email Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

