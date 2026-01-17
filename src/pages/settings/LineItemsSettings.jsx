import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './SettingsForm.css';

export default function LineItemsSettings({ onSave, clientId, clientSettings, onSaveSuccess }) {
  const [lineItems, setLineItems] = useState([]);
  const [newItem, setNewItem] = useState({
    qty: '1',
    name: '',
    rate: '',
    description: '',
    taxApplicable: false
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const isClientSpecific = !!clientId;

  useEffect(() => {
    if (isClientSpecific && clientSettings) {
      // Load client-specific settings
      if (clientSettings.general?.preDefinedLineItems) {
        parseLineItems(clientSettings.general.preDefinedLineItems);
      }
    } else {
      // Load global settings
      fetchSettings();
    }
  }, [clientId, clientSettings, isClientSpecific]);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data.general?.preDefinedLineItems) {
        parseLineItems(res.data.general.preDefinedLineItems);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const parseLineItems = (text) => {
    if (!text) {
      setLineItems([]);
      return;
    }
    
    const items = text.split('\n').filter(line => line.trim()).map(line => {
      const parts = line.split('|').map(p => p.trim());
      return {
        qty: parts[0] || '1',
        name: parts[1] || '',
        rate: parts[2] || '0',
        description: parts[3] || '',
        taxApplicable: false
      };
    });
    setLineItems(items);
  };

  const formatLineItems = () => {
    return lineItems.map(item => 
      `${item.qty} | ${item.name} | ${item.rate} | ${item.description}`
    ).join('\n');
  };

  const handleAddItem = () => {
    if (!newItem.name || !newItem.rate) {
      alert('Please fill in Item Name and Rate');
      return;
    }
    setLineItems([...lineItems, { ...newItem }]);
    setNewItem({
      qty: '1',
      name: '',
      rate: '',
      description: '',
      taxApplicable: false
    });
  };

  const handleRemoveItem = (index) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleEditItem = (index, field, value) => {
    const updated = [...lineItems];
    updated[index][field] = value;
    setLineItems(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const formattedText = formatLineItems();
      if (isClientSpecific && onSave) {
        // Use the onSave callback from wizard for client-specific save
        const result = await onSave({
          preDefinedLineItems: formattedText
        });
        if (result && result.success) {
          setMessage(`✅ Line items saved successfully for client!`);
          // onSaveSuccess will be called by the wizard after marking step as saved
          setTimeout(() => setMessage(''), 3000);
        } else {
          setMessage(result?.message || 'Error saving settings');
        }
      } else {
        // Global settings save
        await api.put('/settings/general', {
          preDefinedLineItems: formattedText
        });
        setMessage('✅ Line items saved successfully!');
        if (onSave) onSave();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage('❌ Error saving settings: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-form">
      <h2>Pre-Defined Line Items</h2>
      <div style={{
        background: '#e3f2fd',
        border: '1px solid #2196f3',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '24px'
      }}>
        <h3 style={{ margin: '0 0 12px 0', color: '#1976d2', fontSize: '1.1rem' }}>
          💡 What You Can Do Here:
        </h3>
        <ul style={{ margin: '0', paddingLeft: '20px', color: '#1565c0' }}>
          <li><strong>Add Items:</strong> Create pre-defined services/products for quick selection</li>
          <li><strong>Edit Items:</strong> Modify quantity, name, rate, and description of existing items</li>
          <li><strong>Remove Items:</strong> Delete items you no longer need</li>
          <li><strong>Auto-Suggest:</strong> These items will appear when creating invoices/quotes for faster entry</li>
        </ul>
      </div>
      <p className="info-text">
        Add common services/products that will auto-suggest when creating invoices or quotations.
      </p>
      
      {message && (
        <div className={message.includes('Error') ? 'error-message' : 'success-message'}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="settings-section">
          <h3>➕ Add New Line Item</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Quantity</label>
              <input
                type="text"
                value={newItem.qty}
                onChange={(e) => setNewItem({ ...newItem, qty: e.target.value })}
                placeholder="1"
              />
            </div>
            <div className="form-group">
              <label>Item Name *</label>
              <input
                type="text"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                placeholder="Domain Registration"
                required
              />
            </div>
            <div className="form-group">
              <label>Rate/Price *</label>
              <input
                type="number"
                value={newItem.rate}
                onChange={(e) => setNewItem({ ...newItem, rate: e.target.value })}
                placeholder="1600"
                required
                min="0"
                step="0.01"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <input
              type="text"
              value={newItem.description}
              onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
              placeholder="Domain Registration Per Year"
            />
          </div>
          <button type="button" onClick={handleAddItem} className="btn-secondary" style={{ marginBottom: '20px' }}>
            ➕ Add Item
          </button>
        </div>

        {lineItems.length > 0 ? (
          <div className="settings-section">
            <h3>📋 Pre-Defined Items ({lineItems.length})</h3>
            <div className="line-items-table-container">
              <table className="line-items-table">
                <thead>
                  <tr>
                    <th>Qty</th>
                    <th>Item Name</th>
                    <th>Rate</th>
                    <th>Description</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <input
                          type="text"
                          value={item.qty}
                          onChange={(e) => handleEditItem(index, 'qty', e.target.value)}
                          style={{ width: '60px' }}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => handleEditItem(index, 'name', e.target.value)}
                          style={{ width: '100%' }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={item.rate}
                          onChange={(e) => handleEditItem(index, 'rate', e.target.value)}
                          style={{ width: '100px' }}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => handleEditItem(index, 'description', e.target.value)}
                          style={{ width: '100%' }}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          className="btn-danger"
                          style={{ padding: '4px 8px', fontSize: '0.85rem' }}
                        >
                          ❌ Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="settings-section" style={{ 
            padding: '20px', 
            background: '#f7fafc', 
            borderRadius: '8px',
            textAlign: 'center',
            color: '#718096'
          }}>
            <p>No line items added yet. Add items above to get started.</p>
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary" style={{ 
          fontSize: '1.1rem',
          padding: '14px 28px',
          fontWeight: '600'
        }}>
          {loading ? '💾 Saving...' : '💾 Save Line Items'}
        </button>
        
        {message && message.includes('successfully') && (
          <div style={{
            marginTop: '12px',
            padding: '12px',
            background: '#d4edda',
            border: '1px solid #28a745',
            borderRadius: '8px',
            color: '#155724',
            fontWeight: '500'
          }}>
            ✅ {message}
          </div>
        )}
      </form>
    </div>
  );
}

