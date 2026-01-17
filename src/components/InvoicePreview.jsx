import { useState } from 'react';
import './InvoicePreview.css';

export default function InvoicePreview({ formData, settings, client, totals }) {
  const [showPreview, setShowPreview] = useState(false);

  if (!showPreview) {
    return (
      <div className="preview-toggle">
        <button
          type="button"
          onClick={() => setShowPreview(true)}
          className="btn-preview"
        >
          👁️ Preview Invoice
        </button>
      </div>
    );
  }

  const businessSettings = settings?.business || {};
  const translateSettings = settings?.translate || {};

  return (
    <div className="invoice-preview-overlay" onClick={() => setShowPreview(false)}>
      <div className="invoice-preview-container" onClick={(e) => e.stopPropagation()}>
        <div className="preview-header">
          <h2>Invoice Preview</h2>
          <button onClick={() => setShowPreview(false)} className="btn-close">✕</button>
        </div>
        
        <div className="invoice-preview">
          {/* Header */}
          <div className="preview-header-section">
            <div className="preview-business-info">
              {businessSettings.logo && (
                <img src={businessSettings.logo} alt="Logo" className="preview-logo" />
              )}
              <div>
                <h3>{businessSettings.businessName || 'Business Name'}</h3>
                <div dangerouslySetInnerHTML={{ __html: businessSettings.address || '' }} />
                {businessSettings.gstNumber && (
                  <p>GST No: {businessSettings.gstNumber}</p>
                )}
              </div>
            </div>
            <div className="preview-invoice-title">
              <h1>{translateSettings.invoiceLabel || 'INVOICE'}</h1>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="preview-invoice-details">
            <div className="preview-client-info">
              <h4>To:</h4>
              <p><strong>{client?.businessName || 'Client Name'}</strong></p>
              {client?.address && <p>{client.address}</p>}
              {client?.email && <p>{client.email}</p>}
            </div>
            <div className="preview-invoice-info">
              <p><strong>Invoice Number:</strong> {formData.invoiceNumber || 'AUTO'}</p>
              <p><strong>Date:</strong> {formData.createdDate || new Date().toLocaleDateString()}</p>
              <p><strong>Due Date:</strong> {formData.dueDate || 'N/A'}</p>
            </div>
          </div>

          {/* Line Items */}
          <table className="preview-line-items">
            <thead>
              <tr>
                <th>{translateSettings.hrsQty || 'Hrs/Qty'}</th>
                <th>{translateSettings.service || 'Service'}</th>
                <th>{translateSettings.ratePrice || 'Rate/Price'}</th>
                <th>{translateSettings.subTotal || 'Sub Total'}</th>
              </tr>
            </thead>
            <tbody>
              {formData.lineItems?.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.qty}</td>
                  <td>
                    <strong>{item.itemTitle}</strong>
                    {item.description && <div className="item-desc">{item.description}</div>}
                  </td>
                  <td>{formData.currencySymbol}{item.rate?.toFixed(2)}</td>
                  <td>{formData.currencySymbol}{item.amount?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="preview-totals">
            <div className="preview-total-row">
              <span>{translateSettings.subTotal || 'Sub Total'}:</span>
              <span>{formData.currencySymbol}{totals?.subtotal?.toFixed(2)}</span>
            </div>
            {totals?.discountAmount > 0 && (
              <div className="preview-total-row">
                <span>{translateSettings.discount || 'Discount'}:</span>
                <span>-{formData.currencySymbol}{totals.discountAmount.toFixed(2)}</span>
              </div>
            )}
            {totals?.taxAmount > 0 && (
              <div className="preview-total-row">
                <span>{settings?.tax?.taxName || 'GST'} ({settings?.tax?.taxPercentage || 0}%):</span>
                <span>{formData.currencySymbol}{totals.taxAmount.toFixed(2)}</span>
              </div>
            )}
            {formData.paid > 0 && (
              <div className="preview-total-row">
                <span>Paid:</span>
                <span>-{formData.currencySymbol}{formData.paid.toFixed(2)}</span>
              </div>
            )}
            <div className="preview-total-row preview-total-due">
              <span>{translateSettings.totalDue || 'Total Due'}:</span>
              <span>{formData.currencySymbol}{totals?.totalDue?.toFixed(2)}</span>
            </div>
          </div>

          {/* Terms & Conditions */}
          {formData.termsConditions && (
            <div className="preview-terms">
              <h4>Terms & Conditions</h4>
              <div dangerouslySetInnerHTML={{ __html: formData.termsConditions }} />
            </div>
          )}

          {/* Footer */}
          {settings?.invoice?.footer && (
            <div className="preview-footer" dangerouslySetInnerHTML={{ __html: settings.invoice.footer }} />
          )}
        </div>
      </div>
    </div>
  );
}

