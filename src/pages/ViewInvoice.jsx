import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import './ViewInvoice.css';

export default function ViewInvoice() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const res = await api.get(`/invoices/${id}`);
      setInvoice(res.data);
    } catch (error) {
      console.error('Error fetching invoice:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const res = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${invoice.invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Error downloading PDF');
    }
  };

  const handleSendEmail = async () => {
    if (!window.confirm('Send invoice email to client?')) return;
    try {
      await api.post(`/emails/invoice/${id}/send`);
      alert('Email sent successfully!');
    } catch (error) {
      alert('Error sending email: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) return <div className="loading">Loading invoice...</div>;
  if (!invoice) return <div>Invoice not found</div>;

  return (
    <div className="view-invoice-page">
      <div className="page-header">
        <h1>Invoice {invoice.invoiceNumber}</h1>
        <div className="action-buttons">
          <button onClick={handleDownloadPDF} className="btn-primary">Download PDF</button>
          <button onClick={handleSendEmail} className="btn-secondary">Send Email</button>
          <Link to="/invoices" className="btn-secondary">Back to List</Link>
        </div>
      </div>

      <div className="invoice-details">
        <div className="detail-section">
          <h3>Invoice Information</h3>
          <p><strong>Title:</strong> {invoice.title}</p>
          <p><strong>Invoice Number:</strong> {invoice.invoiceNumber}</p>
          <p><strong>Order Number:</strong> {invoice.orderNumber || 'N/A'}</p>
          <p><strong>Created Date:</strong> {new Date(invoice.createdDate).toLocaleDateString()}</p>
          <p><strong>Due Date:</strong> {new Date(invoice.dueDate).toLocaleDateString()}</p>
          <p><strong>Status:</strong> <span className={`status-badge status-${invoice.status}`}>{invoice.status}</span></p>
        </div>

        <div className="detail-section">
          <h3>Client Information</h3>
          <p><strong>Business Name:</strong> {invoice.clientId?.businessName}</p>
          <p><strong>Email:</strong> {invoice.clientId?.email}</p>
          <p><strong>Address:</strong> {invoice.clientId?.address || 'N/A'}</p>
        </div>

        {invoice.description && (
          <div className="detail-section">
            <h3>Description</h3>
            <div dangerouslySetInnerHTML={{ __html: invoice.description }} />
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
              {invoice.lineItems?.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.qty}</td>
                  <td>{item.itemTitle}</td>
                  <td>{item.description || '-'}</td>
                  <td>{invoice.currencySymbol}{item.rate.toFixed(2)}</td>
                  <td>{invoice.currencySymbol}{item.amount.toFixed(2)}</td>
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
              <span>{invoice.currencySymbol}{invoice.subtotal?.toFixed(2)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="total-row">
                <span>Discount:</span>
                <span>-{invoice.currencySymbol}{invoice.discount.toFixed(2)}</span>
              </div>
            )}
            {invoice.taxAmount > 0 && (
              <div className="total-row">
                <span>{invoice.taxName} ({invoice.taxRate}%):</span>
                <span>{invoice.currencySymbol}{invoice.taxAmount.toFixed(2)}</span>
              </div>
            )}
            {invoice.paid > 0 && (
              <div className="total-row">
                <span>Paid:</span>
                <span>-{invoice.currencySymbol}{invoice.paid.toFixed(2)}</span>
              </div>
            )}
            <div className="total-row total-due">
              <span>Total Due:</span>
              <span>{invoice.currencySymbol}{invoice.totalDue?.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {invoice.termsConditions && (
          <div className="detail-section">
            <h3>Terms & Conditions</h3>
            <div dangerouslySetInnerHTML={{ __html: invoice.termsConditions }} />
          </div>
        )}

        {invoice.paymentMethods && (
          <div className="detail-section">
            <h3>Payment Methods</h3>
            <p>{invoice.paymentMethods}</p>
          </div>
        )}
      </div>
    </div>
  );
}

