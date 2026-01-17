import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import api from '../utils/api';
import InvoicePreview from '../components/InvoicePreview';
import './AddInvoice.css';

export default function AddInvoice() {
  const [formData, setFormData] = useState({
    title: '',
    clientId: '',
    description: '',
    orderNumber: '',
    lineItems: [{ qty: 1, itemTitle: '', description: '', adjust: 0, rate: 0, amount: 0, taxable: true }],
    discount: 0,
    discountPercent: 0,
    paid: 0,
    termsConditions: '',
    paymentMethods: '',
    status: 'draft',
    currency: 'INR',
    currencySymbol: '₹',
    createdDate: new Date().toISOString().split('T')[0]
  });
  const [clients, setClients] = useState([]);
  const [settings, setSettings] = useState(null);
  const [preDefinedItems, setPreDefinedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [clientsRes, settingsRes] = await Promise.all([
        api.get('/clients'),
        api.get('/settings')
      ]);
      setClients(clientsRes.data);
      setSettings(settingsRes.data);
      
      // Parse pre-defined line items
      if (settingsRes.data.general?.preDefinedLineItems) {
        const items = parsePreDefinedItems(settingsRes.data.general.preDefinedLineItems);
        setPreDefinedItems(items);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const parsePreDefinedItems = (text) => {
    if (!text) return [];
    return text.split('\n')
      .filter(line => line.trim())
      .map(line => {
        const parts = line.split('|').map(p => p.trim());
        return {
          qty: parseFloat(parts[0]) || 1,
          itemTitle: parts[1] || '',
          rate: parseFloat(parts[2]) || 0,
          description: parts[3] || ''
        };
      });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLineItemChange = (index, field, value) => {
    const items = [...formData.lineItems];
    items[index][field] = field === 'qty' || field === 'rate' || field === 'adjust' || field === 'taxable'
      ? (field === 'taxable' ? value : parseFloat(value) || 0)
      : value;
    
    // Calculate amount
    let amount = items[index].qty * items[index].rate;
    if (items[index].adjust) {
      amount = amount * (1 + items[index].adjust / 100);
    }
    items[index].amount = amount;
    
    setFormData({ ...formData, lineItems: items });
  };

  const addLineItem = () => {
    setFormData({
      ...formData,
      lineItems: [...formData.lineItems, { qty: 1, itemTitle: '', description: '', adjust: 0, rate: 0, amount: 0, taxable: true }]
    });
  };

  const removeLineItem = (index) => {
    const items = formData.lineItems.filter((_, i) => i !== index);
    setFormData({ ...formData, lineItems: items });
  };

  const addPreDefinedItem = (item) => {
    setFormData({
      ...formData,
      lineItems: [...formData.lineItems, { ...item, adjust: 0, amount: item.qty * item.rate, taxable: true }]
    });
  };

  const calculateTotals = () => {
    const subtotal = formData.lineItems.reduce((sum, item) => sum + item.amount, 0);
    const taxRate = settings?.tax?.taxPercentage || 0;
    const pricesWithTax = settings?.tax?.pricesEnteredWithTax || false;
    
    let taxAmount = 0;
    if (taxRate > 0) {
      if (pricesWithTax) {
        taxAmount = subtotal - (subtotal / (1 + taxRate / 100));
      } else {
        taxAmount = subtotal * (taxRate / 100);
      }
    }
    
    const discountAmount = formData.discountPercent > 0
      ? subtotal * (formData.discountPercent / 100)
      : formData.discount;
    
    const total = subtotal + taxAmount - discountAmount;
    const totalDue = total - formData.paid;
    
    return { subtotal, taxAmount, discountAmount, total, totalDue };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const totals = calculateTotals();
      const invoiceData = {
        ...formData,
        ...totals,
        taxRate: settings?.tax?.taxPercentage || 0,
        taxName: settings?.tax?.taxName || 'GST'
      };
      
      await api.post('/invoices', invoiceData);
      navigate('/invoices');
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating invoice');
    } finally {
      setLoading(false);
    }
  };

  const totals = calculateTotals();
  const hideAdjust = settings?.invoice?.hideAdjustField || false;

  return (
    <div className="add-invoice-page">
      <h1>Add New Invoice</h1>
      
      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="invoice-form">
        <div className="form-row">
          <div className="form-group">
            <label>Invoice Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Client *</label>
            <select
              name="clientId"
              value={formData.clientId}
              onChange={handleChange}
              required
            >
              <option value="">Choose client</option>
              {clients.map((client) => (
                <option key={client._id} value={client._id}>
                  {client.businessName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Description</label>
          <ReactQuill
            value={formData.description}
            onChange={(value) => setFormData({ ...formData, description: value })}
            className="rich-text-editor"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Order Number</label>
            <input
              type="text"
              name="orderNumber"
              value={formData.orderNumber}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Created Date</label>
            <input
              type="date"
              name="createdDate"
              value={formData.createdDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="line-items-section">
          <div className="section-header">
            <h3>Line Items</h3>
            {preDefinedItems.length > 0 && (
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    const item = preDefinedItems[parseInt(e.target.value)];
                    addPreDefinedItem(item);
                    e.target.value = '';
                  }
                }}
                className="predefined-select"
              >
                <option value="">Add a pre-defined item</option>
                {preDefinedItems.map((item, idx) => (
                  <option key={idx} value={idx}>
                    {item.itemTitle} - {item.rate}
                  </option>
                ))}
              </select>
            )}
          </div>

          <table className="line-items-table">
            <thead>
              <tr>
                <th>Qty</th>
                <th>Item Title</th>
                <th>Description</th>
                {!hideAdjust && <th>Adjust (%)</th>}
                <th>Rate</th>
                <th>Amount</th>
                <th>Taxable</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {formData.lineItems.map((item, index) => (
                <tr key={index}>
                  <td>
                    <input
                      type="number"
                      value={item.qty}
                      onChange={(e) => handleLineItemChange(index, 'qty', e.target.value)}
                      min="0"
                      step="0.01"
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      value={item.itemTitle}
                      onChange={(e) => handleLineItemChange(index, 'itemTitle', e.target.value)}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => handleLineItemChange(index, 'description', e.target.value)}
                    />
                  </td>
                  {!hideAdjust && (
                    <td>
                      <input
                        type="number"
                        value={item.adjust}
                        onChange={(e) => handleLineItemChange(index, 'adjust', e.target.value)}
                        step="0.01"
                      />
                    </td>
                  )}
                  <td>
                    <input
                      type="number"
                      value={item.rate}
                      onChange={(e) => handleLineItemChange(index, 'rate', e.target.value)}
                      min="0"
                      step="0.01"
                      required
                    />
                  </td>
                  <td>{formData.currencySymbol}{item.amount.toFixed(2)}</td>
                  <td>
                    <input
                      type="checkbox"
                      checked={item.taxable}
                      onChange={(e) => handleLineItemChange(index, 'taxable', e.target.checked)}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => removeLineItem(index)}
                      className="btn-danger btn-sm"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" onClick={addLineItem} className="btn-secondary">
            Add another item
          </button>
        </div>

        <div className="totals-section">
          <div className="totals-box">
            <div className="total-row">
              <span>Sub Total:</span>
              <span>{formData.currencySymbol}{totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="total-row">
              <span>{settings?.tax?.taxName || 'GST'} ({settings?.tax?.taxPercentage || 0}%):</span>
              <span>{formData.currencySymbol}{totals.taxAmount.toFixed(2)}</span>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Discount (%)</label>
                <input
                  type="number"
                  name="discountPercent"
                  value={formData.discountPercent}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  step="0.01"
                />
              </div>
              <div className="form-group">
                <label>Discount (Amount)</label>
                <input
                  type="number"
                  name="discount"
                  value={formData.discount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
            {totals.discountAmount > 0 && (
              <div className="total-row">
                <span>Discount:</span>
                <span>-{formData.currencySymbol}{totals.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="total-row">
              <span>Paid:</span>
              <input
                type="number"
                name="paid"
                value={formData.paid}
                onChange={handleChange}
                min="0"
                step="0.01"
                className="inline-input"
              />
            </div>
            <div className="total-row total-due">
              <span>Total Due:</span>
              <span>{formData.currencySymbol}{totals.totalDue.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>Terms & Conditions</label>
          <ReactQuill
            value={formData.termsConditions}
            onChange={(value) => setFormData({ ...formData, termsConditions: value })}
            className="rich-text-editor"
          />
        </div>

        <div className="form-group">
          <label>Payment Methods</label>
          <textarea
            name="paymentMethods"
            value={formData.paymentMethods}
            onChange={handleChange}
            rows="3"
          />
        </div>

        <div className="form-group">
          <label>Status</label>
          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
          </select>
        </div>

        <InvoicePreview 
          formData={formData} 
          settings={settings}
          client={clients.find(c => c._id === formData.clientId)}
          totals={totals}
        />

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Creating...' : 'Create Invoice'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/invoices')}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

