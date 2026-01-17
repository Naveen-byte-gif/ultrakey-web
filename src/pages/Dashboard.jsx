import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin';
  const [stats, setStats] = useState({
    totalInvoices: 0,
    totalQuotes: 0,
    totalClients: 0,
    totalRevenue: 0,
    paidInvoices: 0,
    unpaidInvoices: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const requests = [
        api.get('/invoices?limit=1000'),
        api.get('/quotes?limit=1000')
      ];
      
      if (isAdmin) {
        requests.push(api.get('/clients'));
      }
      
      const results = await Promise.all(requests);
      const [invoicesRes, quotesRes, clientsRes] = results;

      const invoices = invoicesRes.data.invoices || invoicesRes.data;
      const quotes = quotesRes.data.quotes || quotesRes.data;
      const clients = clientsRes?.data || [];

      const totalRevenue = invoices
        .filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + inv.total, 0);

      const paidInvoices = invoices.filter(inv => inv.status === 'paid').length;
      const unpaidInvoices = invoices.filter(inv => inv.status !== 'paid' && inv.status !== 'cancelled').length;

      setStats({
        totalInvoices: invoices.length,
        totalQuotes: quotes.length,
        totalClients: clients.length,
        totalRevenue,
        paidInvoices,
        unpaidInvoices
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard {isAdmin ? '(Admin)' : '(Client)'}</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Invoices</h3>
          <p className="stat-number">{stats.totalInvoices}</p>
          <Link to="/invoices" className="stat-link">View All</Link>
        </div>
        <div className="stat-card">
          <h3>Total Quotes</h3>
          <p className="stat-number">{stats.totalQuotes}</p>
          <Link to="/quotes" className="stat-link">View All</Link>
        </div>
        {isAdmin && (
          <div className="stat-card">
            <h3>Total Clients</h3>
            <p className="stat-number">{stats.totalClients}</p>
            <Link to="/clients" className="stat-link">View All</Link>
          </div>
        )}
        {isAdmin && (
          <div className="stat-card">
            <h3>Total Revenue</h3>
            <p className="stat-number">₹{stats.totalRevenue.toLocaleString()}</p>
          </div>
        )}
        {isAdmin && (
          <div className="stat-card">
            <h3>Paid Invoices</h3>
            <p className="stat-number success">{stats.paidInvoices}</p>
          </div>
        )}
        {isAdmin && (
          <div className="stat-card">
            <h3>Unpaid Invoices</h3>
            <p className="stat-number warning">{stats.unpaidInvoices}</p>
          </div>
        )}
      </div>
      {isAdmin && (
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <Link to="/invoices/add" className="action-btn">Create Invoice</Link>
            <Link to="/quotes/add" className="action-btn">Create Quote</Link>
            <Link to="/clients/add" className="action-btn">Add Client</Link>
          </div>
        </div>
      )}
    </div>
  );
}

