import { useState, useEffect } from 'react';
import '../ClientWizard.css';

export default function ClientAddressInfo({ clientData, onSave, onSaveSuccess }) {
  const [formData, setFormData] = useState({
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (clientData) {
      setFormData({
        address: clientData.address || ''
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
        setMessage('Address information saved successfully!');
        if (onSaveSuccess) onSaveSuccess();
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(result.message || 'Error saving address information');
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
          <label>Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows="6"
            placeholder="Enter full address..."
          />
          <small>Client's complete address. Basic HTML is allowed for formatting.</small>
        </div>

        {message && (
          <div className={message.includes('Error') || message.includes('error') ? 'error-message' : 'success-message'}>
            {message}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : '💾 Save Address Information'}
          </button>
        </div>
      </form>
    </div>
  );
}

