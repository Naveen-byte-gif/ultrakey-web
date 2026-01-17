import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import BusinessSettings from './BusinessSettings';
import FinancialYearSettings from './FinancialYearSettings';
import LineItemsSettings from './LineItemsSettings';
import TaxSettings from './TaxSettings';
import InvoiceSettings from './InvoiceSettings';
import QuoteSettings from './QuoteSettings';
import EmailSettings from './EmailSettings';
import PaymentSettings from './PaymentSettings';
import './SettingsWizard.css';

const STEPS = [
  { 
    id: 'business', 
    label: 'Business Profile', 
    component: BusinessSettings,
    description: 'Setup your business details that appear on invoices and quotations'
  },
  { 
    id: 'financial', 
    label: 'Financial Year', 
    component: FinancialYearSettings,
    description: 'Configure financial year, currency, and default settings'
  },
  { 
    id: 'lineitems', 
    label: 'Line Items', 
    component: LineItemsSettings,
    description: 'Add pre-defined services/products for quick invoice creation'
  },
  { 
    id: 'tax', 
    label: 'Tax Configuration', 
    component: TaxSettings,
    description: 'Configure tax settings for automatic calculation'
  },
  { 
    id: 'invoices', 
    label: 'Invoice Setup', 
    component: InvoiceSettings,
    description: 'Configure invoice numbering, templates, and terms'
  },
  { 
    id: 'quotes', 
    label: 'Quotation Setup', 
    component: QuoteSettings,
    description: 'Configure quotation settings and approval flow'
  },
  { 
    id: 'emails', 
    label: 'Email & PDF', 
    component: EmailSettings,
    description: 'Setup email templates and PDF configuration'
  },
  { 
    id: 'payments', 
    label: 'Payment Setup', 
    component: PaymentSettings,
    description: 'Configure payment methods and instructions'
  },
];

export default function SettingsWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [savedSteps, setSavedSteps] = useState(new Set());
  const [allSettings, setAllSettings] = useState({});
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const navigate = useNavigate();

  const handleNext = () => {
    // Check if current step is saved before proceeding
    if (!savedSteps.has(STEPS[currentStep].id)) {
      alert('Please save the current step before proceeding to the next step.');
      return;
    }
    
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepClick = (index) => {
    setCurrentStep(index);
  };

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      fetchClientSettings(selectedClientId);
    } else {
      // Reset when no client selected
      setSavedSteps(new Set());
      setAllSettings({});
    }
  }, [selectedClientId]);

  const fetchClients = async () => {
    try {
      setLoadingClients(true);
      const res = await api.get('/clients');
      setClients(res.data || []);
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoadingClients(false);
    }
  };

  const fetchClientSettings = async (clientId) => {
    try {
      setLoadingSettings(true);
      const res = await api.get(`/client-settings/${clientId}`);
      setAllSettings(res.data || {});
      
      // Check which steps have saved data
      const saved = new Set();
      if (res.data?.business?.businessName || res.data?.business?.logo) saved.add('business');
      if (res.data?.general?.yearStart || res.data?.payment?.currencySymbol) saved.add('financial');
      // Line items - check if it exists (even if empty, it means it was saved)
      if (res.data?.general?.preDefinedLineItems !== undefined) saved.add('lineitems');
      if (res.data?.tax?.taxPercentage) saved.add('tax');
      if (res.data?.invoice?.prefix) saved.add('invoices');
      if (res.data?.quote?.prefix) saved.add('quotes');
      if (res.data?.email?.emailAddress) saved.add('emails');
      if (res.data?.payment?.bankDetails) saved.add('payments');
      setSavedSteps(saved);
    } catch (error) {
      console.error('Error fetching client settings:', error);
      setAllSettings({});
      setSavedSteps(new Set());
    } finally {
      setLoadingSettings(false);
    }
  };

  const handleClientChange = (e) => {
    const clientId = e.target.value;
    setSelectedClientId(clientId);
    setCurrentStep(0); // Reset to first step when client changes
  };

  const markStepSaved = (stepId) => {
    setSavedSteps(prev => {
      const newSet = new Set(prev);
      newSet.add(stepId);
      return newSet;
    });
  };

  const handleSaveStep = async (stepId, data) => {
    if (!selectedClientId) {
      return { success: false, message: 'Please select a client first' };
    }

    try {
      let endpoint = '';
      switch (stepId) {
        case 'business':
          endpoint = `/client-settings/${selectedClientId}/business`;
          break;
        case 'financial':
          // Save both general and payment
          await api.put(`/client-settings/${selectedClientId}/general`, data.general || {});
          await api.put(`/client-settings/${selectedClientId}/payment`, data.payment || {});
          return { success: true };
        case 'lineitems':
          endpoint = `/client-settings/${selectedClientId}/lineitems`;
          break;
        case 'tax':
          endpoint = `/client-settings/${selectedClientId}/tax`;
          break;
        case 'invoices':
          endpoint = `/client-settings/${selectedClientId}/invoice`;
          break;
        case 'quotes':
          endpoint = `/client-settings/${selectedClientId}/quote`;
          break;
        case 'emails':
          endpoint = `/client-settings/${selectedClientId}/email`;
          break;
        case 'payments':
          endpoint = `/client-settings/${selectedClientId}/payment`;
          break;
        default:
          return { success: false, message: 'Invalid step' };
      }

      await api.put(endpoint, data);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Error saving settings' 
      };
    }
  };

  const CurrentStepComponent = STEPS[currentStep].component;

  const progressPercentage = ((currentStep + 1) / STEPS.length) * 100;
  const allStepsSaved = savedSteps.size === STEPS.length;

  return (
    <div className="settings-wizard">
      <div className="wizard-header">
        <h1>⚙️ Settings Wizard</h1>
        <p>Configure settings for a specific client - Step by step configuration</p>
        
        {/* Client Selection Dropdown */}
        <div className="client-selection-container">
          <label htmlFor="client-select" className="client-select-label">
            <strong>Select Client *</strong>
          </label>
          <select
            id="client-select"
            value={selectedClientId}
            onChange={handleClientChange}
            className="client-select-dropdown"
            required
            disabled={loadingClients}
          >
            <option value="">-- Choose a client --</option>
            {clients.map((client) => (
              <option key={client._id} value={client._id}>
                {client.businessName} {client.email ? `(${client.email})` : ''}
              </option>
            ))}
          </select>
          {loadingClients && <span className="loading-text">Loading clients...</span>}
          {selectedClientId && (
            <div className="client-selected-info">
              ✓ Client selected. Configure settings below for this client only.
            </div>
          )}
          {!selectedClientId && (
            <div className="client-warning-info">
              ⚠️ Please select a client to configure settings. All settings will be saved specifically for the selected client.
            </div>
          )}
        </div>

        {selectedClientId && (
          <div className="progress-bar-container">
            <div className="progress-bar" style={{ width: `${progressPercentage}%` }}></div>
            <span className="progress-text">{Math.round(progressPercentage)}% Complete</span>
          </div>
        )}
      </div>

      <div className="wizard-progress">
        {STEPS.map((step, index) => (
          <div
            key={step.id}
            className={`progress-step ${index === currentStep ? 'active' : ''} ${savedSteps.has(step.id) ? 'saved' : ''} ${index < currentStep ? 'completed' : ''}`}
            style={{ cursor: 'default' }}
          >
            <div className="step-number">{index + 1}</div>
            <div className="step-label">{step.label}</div>
            {savedSteps.has(step.id) && <span className="checkmark">✓</span>}
          </div>
        ))}
      </div>

      <div className="wizard-content">
        <div className="step-header">
          <div>
            <h2>{STEPS[currentStep].label} Settings</h2>
            <p className="step-description">
              {STEPS[currentStep].description}
            </p>
          </div>
          <span className="step-indicator">
            Step {currentStep + 1} of {STEPS.length}
          </span>
        </div>
        {!selectedClientId && (
          <div className="client-required-warning">
            ⚠️ Please select a client from the dropdown above to configure settings.
          </div>
        )}
        {selectedClientId && !savedSteps.has(STEPS[currentStep].id) && (
          <div className="save-reminder">
            ⚠️ Please save this step before proceeding to the next step. Settings will be saved for <strong>{clients.find(c => c._id === selectedClientId)?.businessName || 'selected client'}</strong>.
          </div>
        )}
        {loadingSettings && selectedClientId && (
          <div className="loading-settings">
            <div className="loading-spinner"></div>
            <p>Loading client settings...</p>
          </div>
        )}
        {selectedClientId && !loadingSettings && (
          <CurrentStepComponent 
            clientId={selectedClientId}
            clientSettings={allSettings}
            onSave={async (data) => {
              try {
                const result = await handleSaveStep(STEPS[currentStep].id, data);
                if (result && result.success) {
                  // Mark step as saved immediately
                  markStepSaved(STEPS[currentStep].id);
                  // Reload settings to get latest data (async, don't wait)
                  fetchClientSettings(selectedClientId).catch(err => {
                    console.error('Error reloading settings:', err);
                  });
                  return result;
                }
                return result;
              } catch (error) {
                console.error('Error in onSave:', error);
                return { 
                  success: false, 
                  message: error.message || 'Error saving settings' 
                };
              }
            }}
            onSaveSuccess={() => {
              // This is called after successful save in component
              markStepSaved(STEPS[currentStep].id);
            }} 
            key={`${currentStep}-${selectedClientId}`}
          />
        )}
        {!selectedClientId && (
          <div className="no-client-message">
            <p>👆 Select a client above to start configuring settings</p>
            <p className="info-text">Each client can have independent settings for:</p>
            <ul>
              <li>Business Profile & Logo</li>
              <li>Financial Year & Currency</li>
              <li>Line Items</li>
              <li>Tax Configuration</li>
              <li>Invoice Setup</li>
              <li>Quotation Setup</li>
              <li>Email & PDF</li>
              <li>Payment Setup</li>
            </ul>
          </div>
        )}
      </div>

      <div className="wizard-actions">
        <button
          onClick={handlePrevious}
          disabled={currentStep === 0}
          className="btn-secondary"
        >
          Previous
        </button>
        <div className="step-buttons">
          {STEPS.map((_, index) => (
            <button
              key={index}
              disabled
              className={`step-btn ${index === currentStep ? 'active' : ''}`}
              style={{ cursor: 'default' }}
            >
              {index + 1}
            </button>
          ))}
        </div>
        {currentStep < STEPS.length - 1 ? (
          <button 
            onClick={handleNext} 
            className="btn-primary"
            disabled={!selectedClientId || !savedSteps.has(STEPS[currentStep].id)}
          >
            {!selectedClientId ? 'Select Client First' : savedSteps.has(STEPS[currentStep].id) ? 'Next Step →' : 'Save First →'}
          </button>
        ) : (
          <button 
            onClick={() => {
              if (!selectedClientId) {
                alert('Please select a client first');
                return;
              }
              if (allStepsSaved) {
                const clientName = clients.find(c => c._id === selectedClientId)?.businessName || 'Client';
                // Show completion summary
                const summary = `
✅ All Settings Configured Successfully for ${clientName}!

📋 Completed Steps:
${STEPS.map((step, idx) => `   ${idx + 1}. ${step.label}`).join('\n')}

🎉 Client configuration is complete!
- All settings are saved for this client
- Invoices & Quotes will use these settings
- Client-specific preferences are active

Return to dashboard?`;
                
                if (window.confirm(summary)) {
                  navigate('/dashboard');
                }
              } else {
                const missing = STEPS.filter(s => !savedSteps.has(s.id)).map(s => s.label).join(', ');
                alert(`Please save all steps before completing setup.\n\nMissing: ${missing}`);
              }
            }} 
            className="btn-success"
            disabled={!selectedClientId || !allStepsSaved}
            style={{ 
              fontSize: '1.1rem',
              padding: '14px 28px',
              background: (selectedClientId && allStepsSaved) ? 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)' : '#ccc'
            }}
          >
            {!selectedClientId ? 'Select Client First' : allStepsSaved ? `✓ Complete Configuration for ${clients.find(c => c._id === selectedClientId)?.businessName || 'Client'}` : `Complete All Steps (${savedSteps.size}/${STEPS.length})`}
          </button>
        )}
      </div>
    </div>
  );
}

