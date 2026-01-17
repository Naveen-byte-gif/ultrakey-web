import { useState, useEffect } from 'react';
import '../ClientWizard.css';

export default function ClientQuotePrefs({ clientData, onSave, onSaveSuccess }) {
  const [formData, setFormData] = useState({
    quotePrefs: {
      validityDays: 30,
      autoSend: false,
      requireApproval: false,
      notes: ''
    }
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (clientData) {
      setFormData({
        quotePrefs: clientData.quotePrefs || {
          validityDays: 30,
          autoSend: false,
          requireApproval: false,
          notes: ''
        }
      });
    }
  }, [clientData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setFormData({
        ...formData,
        quotePrefs: { ...formData.quotePrefs, [name]: checked }
      });
    } else {
      setFormData({
        ...formData,
        quotePrefs: { ...formData.quotePrefs, [name]: value }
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
        setMessage('Quotation preferences saved successfully!');
        if (onSaveSuccess) onSaveSuccess();
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(result.message || 'Error saving quotation preferences');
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
          <label>Quote Validity (Days)</label>
          <input
            type="number"
            name="validityDays"
            value={formData.quotePrefs.validityDays}
            onChange={handleChange}
            min="1"
            max="365"
            required
          />
          <small>Number of days the quotation remains valid</small>
        </div>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              name="autoSend"
              checked={formData.quotePrefs.autoSend}
              onChange={handleChange}
            />
            Auto-send quotations via email
          </label>
          <small>Automatically send quotations to this client via email when created</small>
        </div>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              name="requireApproval"
              checked={formData.quotePrefs.requireApproval}
              onChange={handleChange}
            />
            Require approval before sending
          </label>
          <small>Require admin approval before sending quotations to this client</small>
        </div>

        <div className="form-group">
          <label>Quotation Notes</label>
          <textarea
            name="notes"
            value={formData.quotePrefs.notes}
            onChange={handleChange}
            rows="4"
            placeholder="Any special notes or instructions for quotations..."
          />
          <small>Additional notes that will appear on quotations for this client</small>
        </div>

        {message && (
          <div className={message.includes('Error') || message.includes('error') ? 'error-message' : 'success-message'}>
            {message}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : '💾 Save Quotation Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}

