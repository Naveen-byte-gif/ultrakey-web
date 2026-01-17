import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import './ViewInvoice.css';

export default function ViewQuote() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuote();
  }, [id]);

  const fetchQuote = async () => {
    try {
      const res = await api.get(`/quotes/${id}`);
      setQuote(res.data);
    } catch (error) {
      console.error('Error fetching quote:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const res = await api.get(`/quotes/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `quote-${quote.quoteNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Error downloading PDF');
    }
  };

  const handleSendEmail = async () => {
    if (!window.confirm('Send quote email to client?')) return;
    try {
      await api.post(`/emails/quote/${id}/send`);
      alert('Email sent successfully!');
    } catch (error) {
      alert('Error sending email: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) return <div className="loading">Loading quote...</div>;
  if (!quote) return <div>Quote not found</div>;

  return (
    <div className="view-invoice-page">
      <div className="page-header">
        <h1>Quote {quote.quoteNumber}</h1>
        <div className="action-buttons">
          <button onClick={handleDownloadPDF} className="btn-primary">Download PDF</button>
          <button onClick={handleSendEmail} className="btn-secondary">Send Email</button>
          <Link to="/quotes" className="btn-secondary">Back to List</Link>
        </div>
      </div>

      <div className="invoice-details">
        <div className="detail-section">
          <h3>Quote Information</h3>
          <p><strong>Title:</strong> {quote.title}</p>
          <p><strong>Quote Number:</strong> {quote.quoteNumber}</p>
          <p><strong>Created Date:</strong> {new Date(quote.createdDate).toLocaleDateString()}</p>
          <p><strong>Valid Until:</strong> {new Date(quote.validUntil).toLocaleDateString()}</p>
          <p><strong>Status:</strong> <span className={`status-badge status-${quote.status}`}>{quote.status}</span></p>
        </div>

        <div className="detail-section">
          <h3>Client Information</h3>
          <p><strong>Business Name:</strong> {quote.clientId?.businessName}</p>
          <p><strong>Email:</strong> {quote.clientId?.email}</p>
          <p><strong>Address:</strong> {quote.clientId?.address || 'N/A'}</p>
        </div>

        {quote.description && (
          <div className="detail-section">
            <h3>Description</h3>
            <div dangerouslySetInnerHTML={{ __html: quote.description }} />
          </div>
        )}

        <div className="detail-section">
          <h3>Line Items</h3>
          <table className="line-items-table">
            <thead>
              <tr>
                <th>Qty</th>
                <th>Item Title</th>
                <th>Description</th>
                <th>Rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {quote.lineItems?.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.qty}</td>
                  <td>{item.itemTitle}</td>
                  <td>{item.description || '-'}</td>
                  <td>{quote.currencySymbol}{item.rate.toFixed(2)}</td>
                  <td>{quote.currencySymbol}{item.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="detail-section">
          <h3>Totals</h3>
          <div className="totals-box">
            <div className="total-row">
              <span>Sub Total:</span>
              <span>{quote.currencySymbol}{quote.subtotal?.toFixed(2)}</span>
            </div>
            {quote.discount > 0 && (
              <div className="total-row">
                <span>Discount:</span>
                <span>-{quote.currencySymbol}{quote.discount.toFixed(2)}</span>
              </div>
            )}
            {quote.taxAmount > 0 && (
              <div className="total-row">
                <span>{quote.taxName} ({quote.taxRate}%):</span>
                <span>{quote.currencySymbol}{quote.taxAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="total-row total-due">
              <span>Total:</span>
              <span>{quote.currencySymbol}{quote.total?.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {quote.termsConditions && (
          <div className="detail-section">
            <h3>Terms & Conditions</h3>
            <div dangerouslySetInnerHTML={{ __html: quote.termsConditions }} />
          </div>
        )}
      </div>
    </div>
  );
}

