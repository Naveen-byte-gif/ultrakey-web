import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import ClientBusinessProfile from './steps/ClientBusinessProfile';
import ClientContactInfo from './steps/ClientContactInfo';
import ClientAddressInfo from './steps/ClientAddressInfo';
import ClientAdditionalInfo from './steps/ClientAdditionalInfo';
import ClientInvoicePrefs from './steps/ClientInvoicePrefs';
import ClientQuotePrefs from './steps/ClientQuotePrefs';
import ClientEmailSettings from './steps/ClientEmailSettings';
import ClientPaymentInfo from './steps/ClientPaymentInfo';
import './ClientWizard.css';

const STEPS = [
  { 
    id: 'business', 
    label: 'Business Profile', 
    component: ClientBusinessProfile,
    description: 'Setup client business details, logo, and company information'
  },
  { 
    id: 'contact', 
    label: 'Contact Information', 
    component: ClientContactInfo,
    description: 'Configure client contact details and personal information'
  },
  { 
    id: 'address', 
    label: 'Address Details', 
    component: ClientAddressInfo,
    description: 'Add client address and location information'
  },
  { 
    id: 'additional', 
    label: 'Additional Info', 
    component: ClientAdditionalInfo,
    description: 'Add extra information, notes, and custom fields'
  },
  { 
    id: 'invoice', 
    label: 'Invoice Preferences', 
    component: ClientInvoicePrefs,
    description: 'Configure client-specific invoice settings and preferences'
  },
  { 
    id: 'quote', 
    label: 'Quotation Preferences', 
    component: ClientQuotePrefs,
    description: 'Setup quotation preferences and approval settings'
  },
  { 
    id: 'email', 
    label: 'Email & PDF', 
    component: ClientEmailSettings,
    description: 'Configure email notifications and PDF delivery preferences'
  },
  { 
    id: 'payment', 
    label: 'Payment Information', 
    component: ClientPaymentInfo,
    description: 'Setup payment methods and billing preferences'
  },
];

export default function ClientWizard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [savedSteps, setSavedSteps] = useState(new Set());
  const [clientData, setClientData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClientData();
  }, [id]);

  const fetchClientData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/clients/${id}`);
      setClientData(res.data);
      // Check which steps have data saved
      const saved = new Set();
      if (res.data.businessName || res.data.logo) saved.add('business');
      if (res.data.firstName || res.data.lastName || res.data.email) saved.add('contact');
      if (res.data.address) saved.add('address');
      if (res.data.extraInfo) saved.add('additional');
      if (res.data.invoicePrefs) saved.add('invoice');
      if (res.data.quotePrefs) saved.add('quote');
      if (res.data.emailPrefs) saved.add('email');
      if (res.data.paymentInfo) saved.add('payment');
      setSavedSteps(saved);
    } catch (error) {
      console.error('Error fetching client:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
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

  const markStepSaved = (stepId) => {
    setSavedSteps(new Set([...savedSteps, stepId]));
    // Refresh client data after save
    fetchClientData();
  };

  const handleUpdateClient = async (stepId, data) => {
    try {
      await api.put(`/clients/${id}/step/${stepId}`, data);
      markStepSaved(stepId);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Error updating client data' 
      };
    }
  };

  if (loading) {
    return (
      <div className="client-wizard-loading">
        <div className="loading-spinner"></div>
        <p>Loading client data...</p>
      </div>
    );
  }

  if (!clientData) {
    return (
      <div className="client-wizard-error">
        <p>Client not found</p>
        <button onClick={() => navigate('/clients')} className="btn-primary">
          Back to Clients
        </button>
      </div>
    );
  }

  const CurrentStepComponent = STEPS[currentStep].component;
  const progressPercentage = ((currentStep + 1) / STEPS.length) * 100;
  const allStepsSaved = savedSteps.size === STEPS.length;

  return (
    <div className="client-wizard">
      <div className="wizard-header">
        <div className="header-top">
          <button onClick={() => navigate('/clients')} className="back-btn">
            ← Back to Clients
          </button>
          <h1>👤 Client Configuration Wizard</h1>
          <div className="client-name-badge">
            {clientData.businessName || 'Client Configuration'}
          </div>
        </div>
        <p>Configure client data step by step - Each step saves individually</p>
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progressPercentage}%` }}></div>
          <span className="progress-text">{Math.round(progressPercentage)}% Complete</span>
        </div>
      </div>

      <div className="wizard-progress">
        {STEPS.map((step, index) => (
          <div
            key={step.id}
            className={`progress-step ${index === currentStep ? 'active' : ''} ${savedSteps.has(step.id) ? 'saved' : ''} ${index < currentStep ? 'completed' : ''}`}
            onClick={() => handleStepClick(index)}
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
            <h2>{STEPS[currentStep].label}</h2>
            <p className="step-description">
              {STEPS[currentStep].description}
            </p>
          </div>
          <span className="step-indicator">
            Step {currentStep + 1} of {STEPS.length}
          </span>
        </div>
        <CurrentStepComponent 
          clientData={clientData}
          onSave={(data) => handleUpdateClient(STEPS[currentStep].id, data)}
          onSaveSuccess={() => markStepSaved(STEPS[currentStep].id)}
          key={`${currentStep}-${id}`}
        />
      </div>

      <div className="wizard-actions">
        <button
          onClick={handlePrevious}
          disabled={currentStep === 0}
          className="btn-secondary"
        >
          ← Previous
        </button>
        <div className="step-buttons">
          {STEPS.map((_, index) => (
            <button
              key={index}
              onClick={() => handleStepClick(index)}
              className={`step-btn ${index === currentStep ? 'active' : ''} ${savedSteps.has(STEPS[index].id) ? 'saved' : ''}`}
              title={STEPS[index].label}
            >
              {index + 1}
            </button>
          ))}
        </div>
        {currentStep < STEPS.length - 1 ? (
          <button 
            onClick={handleNext} 
            className="btn-primary"
          >
            Next Step →
          </button>
        ) : (
          <button 
            onClick={() => {
              navigate('/clients');
            }} 
            className="btn-success"
          >
            ✓ Complete & Return to Clients
          </button>
        )}
      </div>
    </div>
  );
}

