import { Navigate } from 'react-router-dom';
import SettingsWizard from './settings/SettingsWizard';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user } = useAuth();

  // Only super_admin can access settings
  if (user?.role !== 'super_admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // Always use wizard mode
  return <SettingsWizard />;
}

