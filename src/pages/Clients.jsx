import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import './Clients.css';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const res = await api.get('/clients');
      setClients(res.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this client?')) return;

    try {
      await api.delete(`/clients/${id}`);
      fetchClients();
    } catch (error) {
      alert('Error deleting client: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) {
    return <div className="loading">Loading clients...</div>;
  }

  return (
    <div className="clients-page">
      <div className="page-header">
        <h1>Clients Management</h1>
        <Link to="/clients/add" className="btn-primary">➕ Add New Client</Link>
      </div>

      <div className="clients-table-container">
        <table className="clients-table">
          <thead>
            <tr>
              <th>Logo</th>
              <th>Business Name</th>
              <th>Linked User</th>
              <th>Email</th>
              <th>Address</th>
              <th>Website</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>
                  <div style={{ color: '#666' }}>
                    <p style={{ fontSize: '1.2rem', marginBottom: '10px' }}>No clients found</p>
                    <Link to="/clients/add" style={{ color: '#667eea', textDecoration: 'none', fontWeight: '500' }}>
                      ➕ Add your first client
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              clients.map((client) => (
                <tr key={client._id}>
                  <td>
                    {client.logo ? (
                      <div className="client-logo-cell">
                        <img 
                          src={client.logo.startsWith('http') || client.logo.startsWith('//') ? client.logo : `${window.location.protocol}//${window.location.host}${client.logo}`} 
                          alt={client.businessName}
                          className="client-logo-image"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            if (e.target.nextSibling) {
                              e.target.nextSibling.style.display = 'flex';
                            }
                          }}
                        />
                        <div className="client-logo-placeholder" style={{ display: 'none' }}>
                          {client.businessName.charAt(0).toUpperCase()}
                        </div>
                      </div>
                    ) : (
                      <div className="client-logo-placeholder">
                        {client.businessName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </td>
                  <td><strong>{client.businessName}</strong></td>
                  <td>
                    {client.userId ? (
                      <div className="user-link-info">
                        <div className="user-name">👤 {client.userId.username || client.userId.email}</div>
                        {client.userId.firstName || client.userId.lastName ? (
                          <div className="user-fullname">
                            {[client.userId.firstName, client.userId.lastName].filter(Boolean).join(' ') || '-'}
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <span style={{ color: '#999' }}>No user linked</span>
                    )}
                  </td>
                  <td>{client.email}</td>
                  <td>{client.address || '-'}</td>
                  <td>{client.website ? <a href={client.website} target="_blank" rel="noopener noreferrer">{client.website}</a> : '-'}</td>
                  <td>{new Date(client.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <Link to={`/clients/wizard/${client._id}`} className="btn-wizard" title="Configure Client (8 Steps)">
                        ⚙️ Configure
                      </Link>
                      <Link to={`/clients/edit/${client._id}`} className="btn-edit">✏️ Edit</Link>
                      <button
                        onClick={() => handleDelete(client._id)}
                        className="btn-danger"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

