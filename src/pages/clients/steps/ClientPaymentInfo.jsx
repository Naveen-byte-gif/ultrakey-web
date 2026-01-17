import { useState, useEffect } from 'react';
import '../ClientWizard.css';

export default function ClientPaymentInfo({ clientData, onSave, onSaveSuccess }) {
  const [formData, setFormData] = useState({
    paymentInfo: {
      preferredMethod: 'bank',
      bankDetails: '',
      paymentInstructions: '',
      taxId: ''
    }
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (clientData) {
      setFormData({
        paymentInfo: clientData.paymentInfo || {
          preferredMethod: 'bank',
          bankDetails: '',
          paymentInstructions: '',
          taxId: ''
        }
      });
    }
  }, [clientData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      paymentInfo: { ...formData.paymentInfo, [name]: value }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const result = await onSave(formData);
      if (result.success) {
        setMessage('Payment information saved successfully!');
        if (onSaveSuccess) onSaveSuccess();
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(result.message || 'Error saving payment information');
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
          <label>Preferred Payment Method</label>
          <select
            name="preferredMethod"
            value={formData.paymentInfo.preferredMethod}
            onChange={handleChange}
          >
            <option value="bank">Bank Transfer</option>
            <option value="check">Check</option>
            <option value="cash">Cash</option>
            <option value="card">Credit/Debit Card</option>
            <option value="online">Online Payment</option>
          </select>
          <small>Client's preferred payment method</small>
        </div>

        <div className="form-group">
          <label>Bank Details</label>
          <textarea
            name="bankDetails"
            value={formData.paymentInfo.bankDetails}
            onChange={handleChange}
            rows="4"
            placeholder="Bank name, account number, IFSC code, etc."
          />
          <small>Bank account details for payments (if applicable)</small>
        </div>

        <div className="form-group">
          <label>Tax ID / GST Number</label>
          <input
            type="text"
            name="taxId"
            value={formData.paymentInfo.taxId}
            onChange={handleChange}
            placeholder="GSTIN or Tax ID"
          />
          <small>Client's tax identification number</small>
        </div>

        <div className="form-group">
          <label>Payment Instructions</label>
          <textarea
            name="paymentInstructions"
            value={formData.paymentInfo.paymentInstructions}
            onChange={handleChange}
            rows="4"
            placeholder="Special payment instructions or notes..."
          />
          <small>Any special payment instructions for this client</small>
        </div>

        {message && (
          <div className={message.includes('Error') || message.includes('error') ? 'error-message' : 'success-message'}>
            {message}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : '💾 Save Payment Information'}
          </button>
        </div>
      </form>
    </div>
  );
}

