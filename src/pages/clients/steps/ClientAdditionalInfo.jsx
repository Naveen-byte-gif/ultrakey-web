import { useState, useEffect } from 'react';
import '../ClientWizard.css';

export default function ClientAdditionalInfo({ clientData, onSave, onSaveSuccess }) {
  const [formData, setFormData] = useState({
    extraInfo: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (clientData) {
      setFormData({
        extraInfo: clientData.extraInfo || ''
      });
    }
  }, [clientData]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const result = await onSave(formData);
      if (result.success) {
        setMessage('Additional information saved successfully!');
        if (onSaveSuccess) onSaveSuccess();
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(result.message || 'Error saving additional information');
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
          <label>Additional Information</label>
          <textarea
            name="extraInfo"
            value={formData.extraInfo}
            onChange={handleChange}
            rows="8"
            placeholder="Enter any additional notes, special instructions, or custom information about this client..."
          />
          <small>Add any extra notes, special instructions, or custom information about this client. Basic HTML is allowed.</small>
        </div>

        {message && (
          <div className={message.includes('Error') || message.includes('error') ? 'error-message' : 'success-message'}>
            {message}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : '💾 Save Additional Information'}
          </button>
        </div>
      </form>
    </div>
  );
}

