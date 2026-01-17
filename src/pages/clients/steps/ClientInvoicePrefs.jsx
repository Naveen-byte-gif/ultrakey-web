import { useState, useEffect } from 'react';
import '../ClientWizard.css';

export default function ClientInvoicePrefs({ clientData, onSave, onSaveSuccess }) {
  const [formData, setFormData] = useState({
    invoicePrefs: {
      preferredCurrency: '₹',
      paymentTerms: 'Net 30',
      autoSend: false,
      notes: ''
    }
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (clientData) {
      setFormData({
        invoicePrefs: clientData.invoicePrefs || {
          preferredCurrency: '₹',
          paymentTerms: 'Net 30',
          autoSend: false,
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
        invoicePrefs: { ...formData.invoicePrefs, [name]: checked }
      });
    } else {
      setFormData({
        ...formData,
        invoicePrefs: { ...formData.invoicePrefs, [name]: value }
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
        setMessage('Invoice preferences saved successfully!');
        if (onSaveSuccess) onSaveSuccess();
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(result.message || 'Error saving invoice preferences');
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
          <label>Preferred Currency</label>
          <select
            name="preferredCurrency"
            value={formData.invoicePrefs.preferredCurrency}
            onChange={handleChange}
          >
            <option value="₹">₹ (INR)</option>
            <option value="$">$ (USD)</option>
            <option value="€">€ (EUR)</option>
            <option value="£">£ (GBP)</option>
          </select>
          <small>Default currency for invoices sent to this client</small>
        </div>

        <div className="form-group">
          <label>Payment Terms</label>
          <select
            name="paymentTerms"
            value={formData.invoicePrefs.paymentTerms}
            onChange={handleChange}
          >
            <option value="Net 15">Net 15</option>
            <option value="Net 30">Net 30</option>
            <option value="Net 45">Net 45</option>
            <option value="Net 60">Net 60</option>
            <option value="Due on Receipt">Due on Receipt</option>
          </select>
          <small>Default payment terms for invoices</small>
        </div>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              name="autoSend"
              checked={formData.invoicePrefs.autoSend}
              onChange={handleChange}
            />
            Auto-send invoices via email
          </label>
          <small>Automatically send invoices to this client via email when created</small>
        </div>

        <div className="form-group">
          <label>Invoice Notes</label>
          <textarea
            name="notes"
            value={formData.invoicePrefs.notes}
            onChange={handleChange}
            rows="4"
            placeholder="Any special notes or instructions for invoices..."
          />
          <small>Additional notes that will appear on invoices for this client</small>
        </div>

        {message && (
          <div className={message.includes('Error') || message.includes('error') ? 'error-message' : 'success-message'}>
            {message}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : '💾 Save Invoice Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}

