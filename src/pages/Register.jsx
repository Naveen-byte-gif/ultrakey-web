import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: ''
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);

    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Registration failed';
      const errorField = err.response?.data?.field;
      
      setError(errorMessage);
      
      // Set field-specific error
      if (errorField) {
        setFieldErrors({ [errorField]: errorMessage });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Register Super Admin</h2>
        {error && (
          <div className="error-message" style={{
            padding: '16px',
            background: '#fee',
            border: '2px solid #fcc',
            borderRadius: '8px',
            marginBottom: '20px',
            color: '#c33',
            fontSize: '1rem',
            fontWeight: '500'
          }}>
            <strong>❌ Error:</strong> {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={(e) => {
                handleChange(e);
                if (fieldErrors.username) setFieldErrors({ ...fieldErrors, username: '' });
              }}
              required
              style={{
                borderColor: fieldErrors.username ? '#f00' : undefined
              }}
            />
            {fieldErrors.username && (
              <div style={{ color: '#f00', fontSize: '0.875rem', marginTop: '4px' }}>
                ⚠️ {fieldErrors.username}
              </div>
            )}
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={(e) => {
                handleChange(e);
                if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: '' });
              }}
              required
              style={{
                borderColor: fieldErrors.email ? '#f00' : undefined
              }}
            />
            {fieldErrors.email && (
              <div style={{ color: '#f00', fontSize: '0.875rem', marginTop: '4px' }}>
                ⚠️ {fieldErrors.email}
              </div>
            )}
          </div>
          <div className="form-group">
            <label>First Name</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Last Name</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <p style={{ color: '#666', marginBottom: '10px' }}>
            Already have an account?
          </p>
          <Link to="/login" style={{ color: '#667eea', textDecoration: 'none', fontWeight: '500' }}>
            Login
          </Link>
        </div>
        <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#e3f2fd', borderRadius: '4px', fontSize: '0.9rem', color: '#1976d2' }}>
          <strong>Note:</strong> Registration is only available for the first Super Admin. If a Super Admin already exists, you'll need to login instead.
        </div>
      </div>
    </div>
  );
}

