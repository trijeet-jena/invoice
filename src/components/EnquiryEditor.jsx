import { useState, useEffect } from 'react';
import { ArrowLeft, Save } from 'lucide-react';

export function EnquiryEditor({ initialData, customers, onSave, onCancel }) {
  const [form, setForm] = useState({
    enquiryNumber: '',
    customerId: '',
    pocName: '',
    pocEmail: '',
    pocPhone: '',
    transportMode: 'ocean',
    serviceType: 'FCL',
    fromLocation: '',
    toLocation: '',
    description: '',
    status: 'New'
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        enquiryNumber: initialData.enquiryNumber || '',
        customerId: initialData.customerId || '',
        pocName: initialData.pocName || '',
        pocEmail: initialData.pocEmail || '',
        pocPhone: initialData.pocPhone || '',
        transportMode: initialData.transportMode || 'ocean',
        serviceType: initialData.serviceType || 'FCL',
        fromLocation: initialData.fromLocation || '',
        toLocation: initialData.toLocation || '',
        description: initialData.description || '',
        status: initialData.status || 'New'
      });
    } else {
      // Generate a random-ish Enquiry Number
      const randNum = Math.floor(1000 + Math.random() * 9000);
      setForm(prev => ({
        ...prev,
        enquiryNumber: `ENQ-${randNum}`
      }));
    }
  }, [initialData]);

  // Adjust Service Type when Transport Mode changes
  const handleTransportModeChange = (mode) => {
    let type = 'FCL';
    if (mode === 'air') type = 'CARGO';
    if (mode === 'road') type = 'FTL';
    
    setForm(prev => ({
      ...prev,
      transportMode: mode,
      serviceType: type
    }));
  };

  // Prefill POC details when Customer changes
  const handleCustomerChange = (custId) => {
    const selectedCust = customers.find(c => c.id === custId);
    if (selectedCust) {
      setForm(prev => ({
        ...prev,
        customerId: custId,
        pocName: selectedCust.pocName || '',
        pocEmail: selectedCust.pocEmail || '',
        pocPhone: selectedCust.pocPhone || ''
      }));
    } else {
      setForm(prev => ({
        ...prev,
        customerId: custId,
        pocName: '',
        pocEmail: '',
        pocPhone: ''
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customerId) {
      alert('Please select a customer.');
      return;
    }
    onSave(form);
  };

  return (
    <div className="glass-panel animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <button className="btn-icon" onClick={onCancel} title="Back">
            <ArrowLeft size={20} />
          </button>
          <h2>{initialData ? 'Edit Enquiry' : 'New Quote Request / Enquiry'}</h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-8">
        {/* Row 1: Enquiry Number and Customer Selector */}
        <div className="form-group">
          <label>Enquiry Number</label>
          <input 
            type="text" 
            readOnly 
            style={{ background: 'rgba(0,0,0,0.03)', cursor: 'not-allowed' }}
            value={form.enquiryNumber}
          />
        </div>

        <div className="form-group">
          <label>Select Customer *</label>
          <select 
            required
            value={form.customerId} 
            onChange={(e) => handleCustomerChange(e.target.value)}
          >
            <option value="">-- Choose Customer --</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.companyName}</option>
            ))}
          </select>
        </div>

        {/* Row 2: POC Details */}
        <div className="col-span-2 glass-panel" style={{ background: 'rgba(0,0,0,0.01)', padding: '1.5rem', borderStyle: 'dashed' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Point of Contact Details (POC)</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="form-group">
              <label>POC Name</label>
              <input 
                type="text" 
                value={form.pocName} 
                onChange={(e) => setForm(prev => ({ ...prev, pocName: e.target.value }))}
                placeholder="POC Name"
              />
            </div>
            <div className="form-group">
              <label>POC Email</label>
              <input 
                type="email" 
                value={form.pocEmail} 
                onChange={(e) => setForm(prev => ({ ...prev, pocEmail: e.target.value }))}
                placeholder="POC Email"
              />
            </div>
            <div className="form-group">
              <label>POC Phone</label>
              <input 
                type="text" 
                value={form.pocPhone} 
                onChange={(e) => setForm(prev => ({ ...prev, pocPhone: e.target.value }))}
                placeholder="POC Phone"
              />
            </div>
          </div>
        </div>

        {/* Row 3: Freight Settings */}
        <div className="form-group">
          <label>Transportation Mode (Service Type)</label>
          <select 
            value={form.transportMode} 
            onChange={(e) => handleTransportModeChange(e.target.value)}
          >
            <option value="ocean">Ocean Freight</option>
            <option value="air">Air Freight</option>
            <option value="road">Road Freight</option>
          </select>
        </div>

        <div className="form-group">
          <label>Service Type Sub-category</label>
          {form.transportMode === 'ocean' && (
            <select 
              value={form.serviceType} 
              onChange={(e) => setForm(prev => ({ ...prev, serviceType: e.target.value }))}
            >
              <option value="FCL">FCL (Full Container Load)</option>
              <option value="LCL">LCL (Less than Container Load)</option>
            </select>
          )}
          {form.transportMode === 'air' && (
            <select 
              value={form.serviceType} 
              onChange={(e) => setForm(prev => ({ ...prev, serviceType: e.target.value }))}
            >
              <option value="CARGO">CARGO</option>
              <option value="EXPRESS">EXPRESS</option>
            </select>
          )}
          {form.transportMode === 'road' && (
            <select 
              value={form.serviceType} 
              onChange={(e) => setForm(prev => ({ ...prev, serviceType: e.target.value }))}
            >
              <option value="FTL">FTL (Full Truck Load)</option>
              <option value="LTL">LTL (Less than Truck Load)</option>
            </select>
          )}
        </div>

        {/* Row 4: Route Locations */}
        <div className="form-group">
          <label>From Location</label>
          <input 
            type="text" 
            value={form.fromLocation} 
            onChange={(e) => setForm(prev => ({ ...prev, fromLocation: e.target.value }))}
            placeholder="e.g. ICD TUGHLAKABAD, INDIA"
          />
        </div>

        <div className="form-group">
          <label>To Location</label>
          <input 
            type="text" 
            value={form.toLocation} 
            onChange={(e) => setForm(prev => ({ ...prev, toLocation: e.target.value }))}
            placeholder="e.g. JEBEL ALI PORT, DUBAI"
          />
        </div>

        {/* Row 5: Enquiry Details & Status */}
        <div className="form-group">
          <label>Cargo Description & Requirements</label>
          <textarea 
            rows={3}
            value={form.description} 
            onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Describe cargo details, dimensions, weight, commodity, packaging, etc."
          />
        </div>

        <div className="form-group">
          <label>Enquiry Status</label>
          <select 
            value={form.status} 
            onChange={(e) => setForm(prev => ({ ...prev, status: e.target.value }))}
          >
            <option value="New">New / Lead</option>
            <option value="Quoted">Quoted</option>
            <option value="Converted">Converted to Invoice</option>
            <option value="Lost">Lost / Closed</option>
          </select>
        </div>

        <div className="col-span-2 flex justify-end gap-4 mt-8" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            <Save size={18} /> Save Enquiry
          </button>
        </div>
      </form>
    </div>
  );
}
