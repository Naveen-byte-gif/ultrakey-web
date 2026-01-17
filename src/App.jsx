import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import Clients from './pages/Clients';
import AddClient from './pages/AddClient';
import EditClient from './pages/EditClient';
import ClientWizard from './pages/clients/ClientWizard';
import Invoices from './pages/Invoices';
import AddInvoice from './pages/AddInvoice';
import ViewInvoice from './pages/ViewInvoice';
import Quotes from './pages/Quotes';
import AddQuote from './pages/AddQuote';
import ViewQuote from './pages/ViewQuote';
import UserSettings from './pages/UserSettings';
import ClientProfile from './pages/ClientProfile';
import Layout from './components/Layout';
import './App.css';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        
        {/* Admin Only Routes */}
        <Route 
          path="settings/*" 
          element={
            <ProtectedRoute requireAdmin={true}>
              <Settings />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="clients" 
          element={
            <ProtectedRoute requireAdmin={true}>
              <Clients />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="clients/add" 
          element={
            <ProtectedRoute requireAdmin={true}>
              <AddClient />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="clients/edit/:id" 
          element={
            <ProtectedRoute requireAdmin={true}>
              <EditClient />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="clients/wizard/:id" 
          element={
            <ProtectedRoute requireAdmin={true}>
              <ClientWizard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="invoices/add" 
          element={
            <ProtectedRoute requireAdmin={true}>
              <AddInvoice />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="quotes/add" 
          element={
            <ProtectedRoute requireAdmin={true}>
              <AddQuote />
            </ProtectedRoute>
          } 
        />
        
        {/* All Users Can View */}
        <Route path="invoices" element={<Invoices />} />
        <Route path="invoices/:id" element={<ViewInvoice />} />
        <Route path="quotes" element={<Quotes />} />
        <Route path="quotes/:id" element={<ViewQuote />} />
        <Route path="user-settings" element={<UserSettings />} />
        
        {/* Client Only Routes */}
        <Route 
          path="client-profile" 
          element={
            <ProtectedRoute>
              <ClientProfile />
            </ProtectedRoute>
          } 
        />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
