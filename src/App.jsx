import { useState } from 'react';
import { useInvoices } from './hooks/useInvoices';
import { useCustomers } from './hooks/useCustomers';
import { useEnquiries } from './hooks/useEnquiries';
import { Dashboard as InvoiceManager } from './components/Dashboard';
import { InvoiceEditor } from './components/InvoiceEditor';
import { Layout } from './components/Layout';
import { HomeDashboard } from './components/HomeDashboard';
import { CustomerMaster } from './components/CustomerMaster';
import { EnquiryDashboard } from './components/EnquiryDashboard';
import { EnquiryEditor } from './components/EnquiryEditor';
import { EmailMarketing } from './components/EmailMarketing';
import { WhatsAppMarketing } from './components/WhatsAppMarketing';

function App() {
  const { invoices, addInvoice, updateInvoice, deleteInvoice, getInvoice } = useInvoices();
  const { customers, addCustomer, updateCustomer, deleteCustomer, getCustomer } = useCustomers();
  const { enquiries, addEnquiry, updateEnquiry, deleteEnquiry, getEnquiry } = useEnquiries();
  
  const [currentView, setCurrentView] = useState('home'); // home, invoices, customers, enquiries, enquiry-editor, email, whatsapp, editor
  const [editingId, setEditingId] = useState(null);
  const [editingEnquiryId, setEditingEnquiryId] = useState(null);
  const [prefilledInvoice, setPrefilledInvoice] = useState(null);

  // Marketing states persisted in localStorage
  const [emailsSent, setEmailsSent] = useState(() => {
    const saved = localStorage.getItem('crm-emails-sent');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [whatsAppSent, setWhatsAppSent] = useState(() => {
    const saved = localStorage.getItem('crm-whatsapp-sent');
    return saved ? parseInt(saved, 10) : 0;
  });

  const handleSendEmail = (count) => {
    setEmailsSent(prev => {
      const next = prev + count;
      localStorage.setItem('crm-emails-sent', next);
      return next;
    });
  };

  const handleSendWhatsApp = (count) => {
    setWhatsAppSent(prev => {
      const next = prev + count;
      localStorage.setItem('crm-whatsapp-sent', next);
      return next;
    });
  };

  const handleCreateNewInvoice = () => {
    setEditingId(null);
    setPrefilledInvoice(null);
    setCurrentView('editor');
  };

  const handleEditInvoice = (id) => {
    setEditingId(id);
    setPrefilledInvoice(null);
    setCurrentView('editor');
  };

  const handleSaveInvoice = (invoiceData) => {
    if (editingId) {
      updateInvoice(editingId, invoiceData);
    } else {
      addInvoice(invoiceData);
    }
    setPrefilledInvoice(null);
    setCurrentView('invoices');
  };

  const handleCancelInvoice = () => {
    setPrefilledInvoice(null);
    setCurrentView('invoices');
  };

  // Enquiries Handlers
  const handleCreateNewEnquiry = () => {
    setEditingEnquiryId(null);
    setCurrentView('enquiry-editor');
  };

  const handleEditEnquiry = (id) => {
    setEditingEnquiryId(id);
    setCurrentView('enquiry-editor');
  };

  const handleSaveEnquiry = (enquiryData) => {
    if (editingEnquiryId) {
      updateEnquiry(editingEnquiryId, enquiryData);
    } else {
      addEnquiry(enquiryData);
    }
    setCurrentView('enquiries');
  };

  const handleCancelEnquiry = () => {
    setCurrentView('enquiries');
  };

  const handleConvertToInvoice = (enquiry) => {
    const customer = getCustomer(enquiry.customerId);
    
    // Combine POC and Address details for Client Details field in invoice
    const clientDetailsLines = [];
    if (enquiry.pocName) clientDetailsLines.push(`Attn: ${enquiry.pocName}`);
    if (enquiry.pocEmail) clientDetailsLines.push(`Email: ${enquiry.pocEmail}`);
    if (enquiry.pocPhone) clientDetailsLines.push(`Phone: ${enquiry.pocPhone}`);
    if (customer && customer.address) clientDetailsLines.push(`Address:\n${customer.address}`);
    
    const initialInvoiceData = {
      type: 'logistics',
      invoiceNumber: '',
      date: new Date().toISOString().split('T')[0],
      dueDate: '',
      companyName: '',
      companyDetails: '',
      clientName: customer ? customer.companyName : '',
      clientDetails: clientDetailsLines.join('\n'),
      
      // Logistics specific
      fromLocation: enquiry.fromLocation || '',
      toLocation: enquiry.toLocation || '',
      transit: '',
      containersCount: 1,
      transportMode: enquiry.transportMode || 'ocean',
      documentNumber: '',
      
      // Default logistics structures
      baseCurrency: 'INR',
      exchangeRates: { USD: 1.0 },
      freightCharge: { 
        description: 'FREIGHT CHARGE', 
        currency: 'USD', 
        rate: 0, 
        unit: enquiry.transportMode === 'air' ? 'KG(s)' : enquiry.transportMode === 'road' ? 'TRIP(s)' : 'CONTAINER(s)' 
      },
      originCharges: [
        { id: 1, name: 'originThc', description: 'ORIGIN THC', currency: 'INR', rate: 0, unit: enquiry.transportMode === 'air' ? 'KG(s)' : enquiry.transportMode === 'road' ? 'TRIP(s)' : 'CONTAINER(s)' },
        { id: 2, name: 'sealFee', description: 'CONTAINER SEAL FEE', currency: 'USD', rate: 0, unit: enquiry.transportMode === 'air' ? 'KG(s)' : enquiry.transportMode === 'road' ? 'TRIP(s)' : 'CONTAINER(s)' },
        { id: 3, name: 'inlandHaulage', description: 'INLAND HAULAGE CHARGE', currency: 'INR', rate: 0, unit: enquiry.transportMode === 'air' ? 'KG(s)' : enquiry.transportMode === 'road' ? 'TRIP(s)' : 'CONTAINER(s)' },
        { id: 4, name: 'mandatoryCharges', description: 'MANDATORY USER CHARGES', currency: 'USD', rate: 0, unit: enquiry.transportMode === 'air' ? 'KG(s)' : enquiry.transportMode === 'road' ? 'TRIP(s)' : 'CONTAINER(s)' },
        { id: 5, name: 'blFee', description: 'BL FEE', currency: 'INR', rate: 0, unit: 'DOCUMENT(s)' },
        { id: 6, name: 'customsClearance', description: 'CUSTOMS CLEARANCE CHARGE', currency: 'INR', rate: 0, unit: 'DOCUMENT(s)' },
        { id: 7, name: 'originPickup', description: 'ORIGIN PICKUP CHARGE', currency: 'INR', rate: 0, unit: 'SHIPMENT(s)' },
        { id: 8, name: 'stuffing', description: 'STUFFING CHARGES', currency: 'INR', rate: 0, unit: 'SHIPMENT(s)' },
      ],
      destinationCharges: [
        { id: 1, name: 'destThc', description: 'DEST THC', currency: 'USD', rate: 0, unit: 'SHIPMENT(s)' },
        { id: 2, name: 'doFee', description: 'DO FEE', currency: 'USD', rate: 0, unit: 'SHIPMENT(s)' },
        { id: 3, name: 'customsClearance', description: 'CUSTOMS CLEARANCE CHARGE', currency: 'USD', rate: 0, unit: 'SHIPMENT(s)' },
        { id: 4, name: 'deliveryFee', description: 'DELIVERY FEE', currency: 'USD', rate: 0, unit: 'SHIPMENT(s)' },
      ],
      notes: `Referencing Enquiry: ${enquiry.enquiryNumber}`
    };

    // Mark enquiry status as Converted
    updateEnquiry(enquiry.id, { ...enquiry, status: 'Converted' });

    // Set the invoice editor state with this prefilled data
    setEditingId(null);
    setPrefilledInvoice(initialInvoiceData);
    setCurrentView('editor');
  };

  // Render main content based on view
  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return (
          <HomeDashboard 
            invoices={invoices} 
            emailsSent={emailsSent} 
            whatsAppSent={whatsAppSent} 
          />
        );
      case 'invoices':
        return (
          <InvoiceManager 
            invoices={invoices} 
            onCreateNew={handleCreateNewInvoice} 
            onEdit={handleEditInvoice}
            onDelete={deleteInvoice}
          />
        );
      case 'customers':
        return (
          <CustomerMaster 
            customers={customers}
            onAdd={addCustomer}
            onUpdate={updateCustomer}
            onDelete={deleteCustomer}
          />
        );
      case 'enquiries':
        return (
          <EnquiryDashboard 
            enquiries={enquiries}
            customers={customers}
            onCreateNew={handleCreateNewEnquiry}
            onEdit={handleEditEnquiry}
            onDelete={deleteEnquiry}
            onConvertToInvoice={handleConvertToInvoice}
          />
        );
      case 'enquiry-editor':
        return (
          <EnquiryEditor 
            initialData={editingEnquiryId ? getEnquiry(editingEnquiryId) : null}
            customers={customers}
            onSave={handleSaveEnquiry}
            onCancel={handleCancelEnquiry}
          />
        );
      case 'editor':
        return (
          <InvoiceEditor 
            initialData={editingId ? getInvoice(editingId) : prefilledInvoice}
            onSave={handleSaveInvoice}
            onCancel={handleCancelInvoice}
          />
        );
      case 'email':
        return <EmailMarketing onSend={handleSendEmail} />;
      case 'whatsapp':
        return <WhatsAppMarketing onSend={handleSendWhatsApp} />;
      default:
        return (
          <HomeDashboard 
            invoices={invoices} 
            emailsSent={emailsSent} 
            whatsAppSent={whatsAppSent} 
          />
        );
    }
  };

  return (
    <Layout currentView={currentView} onViewChange={setCurrentView}>
      {renderContent()}
    </Layout>
  );
}

export default App;
