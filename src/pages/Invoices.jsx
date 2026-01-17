import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './Invoices.css';

export default function Invoices() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin';
  const [invoices, setInvoices] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    clientId: ''
  });
  const [clients, setClients] = useState([]);

  useEffect(() => {
    fetchClients();
    fetchInvoices();
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [pagination.page, filters]);

  const fetchClients = async () => {
    if (!isAdmin) return; // Only admin can see all clients
    try {
      const res = await api.get('/clients');
      setClients(res.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const fetchInvoices = async () => {
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: '10'
      });
      if (filters.status) params.append('status', filters.status);
      if (filters.clientId) params.append('clientId', filters.clientId);

      const res = await api.get(`/invoices?${params}`);
      setInvoices(res.data.invoices || res.data);
      if (res.data.pagination) {
        setPagination(res.data.pagination);
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this invoice?')) return;

    try {
      await api.delete(`/invoices/${id}`);
      fetchInvoices();
    } catch (error) {
      alert('Error deleting invoice: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDownloadPDF = async (id, invoiceNumber) => {
    try {
      const res = await api.get(`/invoices/${id}/pdf`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Error downloading PDF: ' + (error.response?.data?.message || error.message));
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      paid: '#27ae60',
      unpaid: '#e67e22',
      overdue: '#e74c3c',
      draft: '#95a5a6',
      sent: '#3498db',
      cancelled: '#7f8c8d'
    };
    return (
      <span
        className="status-badge"
        style={{ backgroundColor: colors[status] || '#95a5a6' }}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return <div className="loading">Loading invoices...</div>;
  }

  return (
    <div className="invoices-page">
      <div className="page-header">
        <h1>Invoices</h1>
        {isAdmin && (
          <Link to="/invoices/add" className="btn-primary">Add New Invoice</Link>
        )}
      </div>

      {isAdmin && (
        <div className="filters">
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={filters.clientId}
            onChange={(e) => setFilters({ ...filters, clientId: e.target.value })}
          >
            <option value="">All Clients</option>
            {clients.map((client) => (
              <option key={client._id} value={client._id}>
                {client.businessName}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="invoices-table-container">
        <table className="invoices-table">
          <thead>
            <tr>
              <th>Invoice Number</th>
              <th>Client</th>
              <th>Status</th>
              <th>Created Date</th>
              <th>Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                  No invoices found. <Link to="/invoices/add">Create your first invoice</Link>
                </td>
              </tr>
            ) : (
              invoices.map((invoice) => (
                <tr key={invoice._id}>
                  <td>{invoice.invoiceNumber}</td>
                  <td>
                    {invoice.clientId?.businessName || invoice.clientId?.email || 'N/A'}
                  </td>
                  <td>{getStatusBadge(invoice.status)}</td>
                  <td>{new Date(invoice.createdDate).toLocaleDateString()}</td>
                  <td>{invoice.currencySymbol || '₹'}{invoice.total?.toLocaleString()}</td>
                  <td>
                    <div className="action-buttons">
                      <Link to={`/invoices/${invoice._id}`} className="btn-view">View</Link>
                      <button
                        onClick={() => handleDownloadPDF(invoice._id, invoice.invoiceNumber)}
                        className="btn-download"
                      >
                        PDF
                      </button>
                      {isAdmin && (
                        <button
                          onClick={() => handleDelete(invoice._id)}
                          className="btn-danger"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination.pages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
            disabled={pagination.page === 1}
          >
            Previous
          </button>
          <span>
            {pagination.page} of {pagination.pages}
          </span>
          <button
            onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
            disabled={pagination.page === pagination.pages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

