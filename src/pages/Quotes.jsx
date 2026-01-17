import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './Invoices.css';

export default function Quotes() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin';
  const [quotes, setQuotes] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    clientId: ''
  });
  const [clients, setClients] = useState([]);

  useEffect(() => {
    fetchClients();
    fetchQuotes();
  }, []);

  useEffect(() => {
    fetchQuotes();
  }, [pagination.page, filters]);

  const fetchClients = async () => {
    if (!isAdmin) return;
    try {
      const res = await api.get('/clients');
      setClients(res.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const fetchQuotes = async () => {
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: '10'
      });
      if (filters.status) params.append('status', filters.status);
      if (filters.clientId) params.append('clientId', filters.clientId);

      const res = await api.get(`/quotes?${params}`);
      setQuotes(res.data.quotes || res.data);
      if (res.data.pagination) {
        setPagination(res.data.pagination);
      }
    } catch (error) {
      console.error('Error fetching quotes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this quote?')) return;

    try {
      await api.delete(`/quotes/${id}`);
      fetchQuotes();
    } catch (error) {
      alert('Error deleting quote: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDownloadPDF = async (id, quoteNumber) => {
    try {
      const res = await api.get(`/quotes/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `quote-${quoteNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Error downloading PDF');
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      accepted: '#27ae60',
      declined: '#e74c3c',
      expired: '#e67e22',
      draft: '#95a5a6',
      sent: '#3498db'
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
    return <div className="loading">Loading quotes...</div>;
  }

  return (
    <div className="invoices-page">
      <div className="page-header">
        <h1>Quotes</h1>
        {isAdmin && (
          <Link to="/quotes/add" className="btn-primary">Add New Quote</Link>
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
            <option value="accepted">Accepted</option>
            <option value="declined">Declined</option>
            <option value="expired">Expired</option>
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
              <th>Quote Number</th>
              <th>Client</th>
              <th>Status</th>
              <th>Created Date</th>
              <th>Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {quotes.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                  No quotes found. <Link to="/quotes/add">Create your first quote</Link>
                </td>
              </tr>
            ) : (
              quotes.map((quote) => (
                <tr key={quote._id}>
                  <td>{quote.quoteNumber}</td>
                  <td>
                    {quote.clientId?.businessName || quote.clientId?.email || 'N/A'}
                  </td>
                  <td>{getStatusBadge(quote.status)}</td>
                  <td>{new Date(quote.createdDate).toLocaleDateString()}</td>
                  <td>{quote.currencySymbol || '₹'}{quote.total?.toLocaleString()}</td>
                  <td>
                    <div className="action-buttons">
                      <Link to={`/quotes/${quote._id}`} className="btn-view">View</Link>
                      <button
                        onClick={() => handleDownloadPDF(quote._id, quote.quoteNumber)}
                        className="btn-download"
                      >
                        PDF
                      </button>
                      {isAdmin && (
                        <button
                          onClick={() => handleDelete(quote._id)}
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

