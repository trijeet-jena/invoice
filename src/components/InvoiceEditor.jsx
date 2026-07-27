import { useState } from 'react';
import { ArrowLeft, Plus, Trash2, Save, Printer, Download } from 'lucide-react';
import { InvoicePreview } from './InvoicePreview';
import html2pdf from 'html2pdf.js';

// Comprehensive list of global currencies
export const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'INR', symbol: '₹' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'AED', symbol: 'د.إ' },
  { code: 'SGD', symbol: 'S$' },
  { code: 'AUD', symbol: 'A$' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'CNY', symbol: '¥' },
  { code: 'JPY', symbol: '¥' },
  { code: 'HKD', symbol: 'HK$' },
  { code: 'SAR', symbol: 'SR' },
  { code: 'QAR', symbol: 'QR' },
  { code: 'OMR', symbol: 'OR' },
  { code: 'KWD', symbol: 'KD' },
  { code: 'BHD', symbol: 'BD' },
  { code: 'ZAR', symbol: 'R' },
  { code: 'NZD', symbol: 'NZ$' },
  { code: 'CHF', symbol: 'CHF' },
  { code: 'MYR', symbol: 'RM' },
  { code: 'THB', symbol: '฿' },
  { code: 'IDR', symbol: 'Rp' },
  { code: 'PHP', symbol: '₱' },
  { code: 'VND', symbol: '₫' },
  { code: 'KRW', symbol: '₩' },
  { code: 'RUB', symbol: '₽' },
  { code: 'TRY', symbol: '₺' },
  { code: 'BRL', symbol: 'R$' },
  { code: 'MXN', symbol: 'MX$' },
  { code: 'DKK', symbol: 'kr' },
  { code: 'NOK', symbol: 'kr' },
  { code: 'SEK', symbol: 'kr' },
  { code: 'PLN', symbol: 'zł' }
];

const emptyStandardInvoice = {
  type: 'standard',
  invoiceNumber: '',
  date: new Date().toISOString().split('T')[0],
  dueDate: '',
  companyName: '',
  companyDetails: '',
  clientName: '',
  clientDetails: '',
  currency: 'USD',
  items: [{ id: 1, description: '', quantity: 1, rate: 0 }],
  taxRate: 0,
  notes: ''
};

const emptyLogisticsInvoice = {
  type: 'logistics',
  invoiceNumber: '',
  date: new Date().toISOString().split('T')[0],
  dueDate: '',
  companyName: '',
  companyDetails: '',
  clientName: '',
  clientDetails: '',
  
  // Logistics specific
  fromLocation: '',
  toLocation: '',
  transit: '',
  containersCount: 1,
  transportMode: 'ocean',
  documentNumber: '',
  
  // Currency Settings
  baseCurrency: 'INR',
  exchangeRates: {
    USD: 1.0
  },
  
  // Charges
  freightCharge: { description: 'FREIGHT CHARGE', currency: 'USD', rate: 0, unit: 'CONTAINER(s)' },
  
  originCharges: [
    { id: 1, name: 'originThc', description: 'ORIGIN THC', currency: 'INR', rate: 0, unit: 'CONTAINER(s)' },
    { id: 2, name: 'sealFee', description: 'CONTAINER SEAL FEE', currency: 'USD', rate: 0, unit: 'CONTAINER(s)' },
    { id: 3, name: 'inlandHaulage', description: 'INLAND HAULAGE CHARGE', currency: 'INR', rate: 0, unit: 'CONTAINER(s)' },
    { id: 4, name: 'mandatoryCharges', description: 'MANDATORY USER CHARGES', currency: 'USD', rate: 0, unit: 'CONTAINER(s)' },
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
  
  notes: ''
};

export function InvoiceEditor({ initialData, onSave, onCancel }) {
  const [data, setData] = useState(initialData || emptyStandardInvoice);
  const [isPreview, setIsPreview] = useState(false);

  const handleDownloadPDF = () => {
    const element = document.getElementById('invoice-preview-capture');
    if (!element) return;
    const opt = {
      margin:       [0.4, 0.4, 0.4, 0.4],
      filename:     `Invoice-${data.invoiceNumber || 'Draft'}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, scrollY: 0, scrollX: 0 },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
  };


  // Get current currency symbols
  const getCurrencySymbol = (code) => {
    return CURRENCIES.find(c => c.code === code)?.symbol || code;
  };

  // Find unique currencies used in logistics charges (excluding baseCurrency)
  const getUniqueForeignCurrencies = () => {
    if (data.type !== 'logistics') return [];
    const list = [
      data.freightCharge?.currency,
      ...(data.originCharges || []).map(c => c.currency),
      ...(data.destinationCharges || []).map(c => c.currency)
    ];
    return Array.from(new Set(list)).filter(c => c && c !== data.baseCurrency);
  };

  const uniqueForeignCurrencies = getUniqueForeignCurrencies();

  // Auto-calculate standard totals
  const subtotal = data.type === 'standard' 
    ? data.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0)
    : 0;
  const taxAmount = data.type === 'standard'
    ? subtotal * (data.taxRate / 100)
    : 0;
  const standardTotal = subtotal + taxAmount;

  // Auto-calculate logistics totals
  const getLogisticsTotals = () => {
    if (data.type !== 'logistics') return { currencySums: {}, netTotalBase: 0 };
    
    const currencySums = {};

    // Helper for calculating multiplier
    const getMultiplier = (unit) => {
      if (unit && (unit.includes('CONTAINER') || unit.includes('KG') || unit.includes('TRIP'))) {
        return data.containersCount || 1;
      }
      return 1;
    };

    const addSum = (currency, val) => {
      currencySums[currency] = (currencySums[currency] || 0) + val;
    };

    // Freight
    const fMult = getMultiplier(data.freightCharge.unit);
    addSum(data.freightCharge.currency, data.freightCharge.rate * fMult);

    // Origin
    data.originCharges.forEach(c => {
      const mult = getMultiplier(c.unit);
      addSum(c.currency, c.rate * mult);
    });

    // Destination
    data.destinationCharges.forEach(c => {
      const mult = getMultiplier(c.unit);
      addSum(c.currency, c.rate * mult);
    });

    // Calculate Net Total in Base Currency
    let netTotalBase = 0;
    Object.entries(currencySums).forEach(([curr, sum]) => {
      if (curr === data.baseCurrency) {
        netTotalBase += sum;
      } else {
        const rate = data.exchangeRates?.[curr] || 1;
        netTotalBase += sum * rate;
      }
    });

    return { currencySums, netTotalBase };
  };

  const { currencySums, netTotalBase } = getLogisticsTotals();

  // Save handling
  const handleSave = () => {
    if (data.type === 'standard') {
      onSave({
        ...data,
        subtotal,
        taxAmount,
        total: standardTotal
      });
    } else {
      onSave({
        ...data,
        currencySums, // Save breakdown of all currency sums
        total: netTotalBase // Set main total as net base total
      });
    }
  };

  const updateField = (field, value) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleTransportModeChange = (mode) => {
    const prevMode = data.transportMode || 'ocean';
    if (prevMode === mode) return;

    let targetUnit = 'CONTAINER(s)';
    if (mode === 'air') targetUnit = 'KG(s)';
    if (mode === 'road') targetUnit = 'TRIP(s)';

    let oldUnit = 'CONTAINER(s)';
    if (prevMode === 'air') oldUnit = 'KG(s)';
    if (prevMode === 'road') oldUnit = 'TRIP(s)';

    const updateUnit = (charge) => {
      if (charge && charge.unit === oldUnit) {
        return { ...charge, unit: targetUnit };
      }
      return charge;
    };

    setData(prev => ({
      ...prev,
      transportMode: mode,
      freightCharge: updateUnit(prev.freightCharge),
      originCharges: (prev.originCharges || []).map(updateUnit),
      destinationCharges: (prev.destinationCharges || []).map(updateUnit)
    }));
  };

  const updateExchangeRate = (curr, value) => {
    setData(prev => ({
      ...prev,
      exchangeRates: {
        ...(prev.exchangeRates || {}),
        [curr]: value
      }
    }));
  };

  const toggleInvoiceType = (type) => {
    if (type === 'standard') {
      setData(emptyStandardInvoice);
    } else {
      setData(emptyLogisticsInvoice);
    }
  };

  // Standard Editor Actions
  const addStandardItem = () => {
    setData(prev => ({
      ...prev,
      items: [...prev.items, { id: Date.now(), description: '', quantity: 1, rate: 0 }]
    }));
  };

  const updateStandardItem = (id, field, value) => {
    setData(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const removeStandardItem = (id) => {
    setData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  // Logistics Editor Actions
  const updateFreightCharge = (field, value) => {
    setData(prev => ({
      ...prev,
      freightCharge: { ...prev.freightCharge, [field]: value }
    }));
  };

  const updateOriginCharge = (id, field, value) => {
    setData(prev => ({
      ...prev,
      originCharges: prev.originCharges.map(c => c.id === id ? { ...c, [field]: value } : c)
    }));
  };

  const updateDestinationCharge = (id, field, value) => {
    setData(prev => ({
      ...prev,
      destinationCharges: prev.destinationCharges.map(c => c.id === id ? { ...c, [field]: value } : c)
    }));
  };

  if (isPreview) {
    return (
      <div className="animate-fade-in">
        <div className="flex justify-between items-center mb-6 no-print">
          <button className="btn-secondary" onClick={() => setIsPreview(false)}>
            <ArrowLeft size={18} /> Back to Editor
          </button>
          <div className="flex gap-4">
            <button className="btn-secondary" onClick={handleDownloadPDF}>
              <Download size={18} /> Download PDF
            </button>
            <button className="btn-secondary" onClick={() => window.print()}>
              <Printer size={18} /> Print / Save PDF
            </button>
            <button className="btn-primary" onClick={handleSave}>
              <Save size={18} /> Save Invoice
            </button>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '3rem', overflowX: 'auto' }}>
          <div id="invoice-preview-capture" style={{ width: '720px', margin: '0 auto', background: '#ffffff', padding: '1.5rem', borderRadius: '0.5rem', color: '#0f172a' }}>
            <InvoicePreview data={data.type === 'standard' ? { ...data, subtotal, taxAmount, total: standardTotal } : { ...data, currencySums, total: netTotalBase }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <button className="btn-icon" onClick={onCancel} title="Back">
            <ArrowLeft size={20} />
          </button>
          <h2>{initialData ? 'Edit Invoice' : 'New Invoice'}</h2>
        </div>
        <div className="flex gap-4">
          <button className="btn-secondary" onClick={() => setIsPreview(true)}>
             Preview
          </button>
          <button className="btn-primary" onClick={handleSave}>
            <Save size={18} /> Save
          </button>
        </div>
      </div>

      {/* Invoice Type Toggle */}
      {!initialData && (
        <div className="flex gap-2 mb-8" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          <button 
            type="button" 
            className={`btn-${data.type === 'standard' ? 'primary' : 'secondary'}`} 
            onClick={() => toggleInvoiceType('standard')}
          >
            Standard Invoice
          </button>
          <button 
            type="button" 
            className={`btn-${data.type === 'logistics' ? 'primary' : 'secondary'}`} 
            onClick={() => toggleInvoiceType('logistics')}
          >
            Logistics (Freight) Invoice
          </button>
        </div>
      )}

      {/* Common Details */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3>Invoice Details</h3>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="form-group">
              <label>Invoice Number</label>
              <input 
                type="text" 
                value={data.invoiceNumber} 
                onChange={(e) => updateField('invoiceNumber', e.target.value)} 
                placeholder="INV-001"
              />
            </div>
            {/* Currency selector for Standard Invoices */}
            {data.type === 'standard' && (
              <div className="form-group">
                <label>Invoice Currency</label>
                <select 
                  value={data.currency} 
                  onChange={(e) => updateField('currency', e.target.value)}
                >
                  {CURRENCIES.map(c => (
                    <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
                  ))}
                </select>
              </div>
            )}
            {data.type === 'logistics' && <div className="form-group"></div>}
            <div className="form-group">
              <label>Date</label>
              <input 
                type="date" 
                value={data.date} 
                onChange={(e) => updateField('date', e.target.value)} 
              />
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input 
                type="date" 
                value={data.dueDate} 
                onChange={(e) => updateField('dueDate', e.target.value)} 
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3>From (Your Info)</h3>
          <div className="form-group mt-4">
            <label>Company/Your Name</label>
            <input 
              type="text" 
              value={data.companyName} 
              onChange={(e) => updateField('companyName', e.target.value)} 
            />
          </div>
          <div className="form-group">
            <label>Address & Contact Details</label>
            <textarea 
              rows={3}
              value={data.companyDetails} 
              onChange={(e) => updateField('companyDetails', e.target.value)} 
            />
          </div>
        </div>
        <div>
          <h3>To (Client Info)</h3>
          <div className="form-group mt-4">
            <label>Client Name</label>
            <input 
              type="text" 
              value={data.clientName} 
              onChange={(e) => updateField('clientName', e.target.value)} 
            />
          </div>
          <div className="form-group">
            <label>Client Details</label>
            <textarea 
              rows={3}
              value={data.clientDetails} 
              onChange={(e) => updateField('clientDetails', e.target.value)} 
            />
          </div>
        </div>
      </div>

      {/* STANDARD INVOICE WRAPPER */}
      {data.type === 'standard' ? (
        <>
          <div className="mb-8">
            <h3>Line Items</h3>
            <div className="mt-4" style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Description</th>
                    <th style={{ width: '100px' }}>Qty</th>
                    <th style={{ width: '150px' }}>Rate</th>
                    <th style={{ width: '150px' }}>Amount</th>
                    <th style={{ width: '50px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <input 
                          type="text" 
                          value={item.description}
                          onChange={(e) => updateStandardItem(item.id, 'description', e.target.value)}
                          placeholder="Item description"
                        />
                      </td>
                      <td>
                        <input 
                          type="number" 
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateStandardItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                        />
                      </td>
                      <td>
                        <input 
                          type="number" 
                          min="0"
                          step="0.01"
                          value={item.rate}
                          onChange={(e) => updateStandardItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                        />
                      </td>
                      <td style={{ fontWeight: '500', verticalAlign: 'middle' }}>
                        {getCurrencySymbol(data.currency)}
                        {(item.quantity * item.rate).toFixed(2)}
                      </td>
                      <td style={{ verticalAlign: 'middle', textAlign: 'center' }}>
                        <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => removeStandardItem(item.id)}>
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button className="btn-secondary mt-4" onClick={addStandardItem}>
                <Plus size={18} /> Add Item
              </button>
            </div>
          </div>

          <div className="flex justify-end mb-8">
            <div style={{ width: '300px', background: 'rgba(0,0,0,0.02)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div className="flex justify-between mb-2">
                <span>Subtotal</span>
                <span>{getCurrencySymbol(data.currency)}{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center mb-4 pb-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
                <span className="flex items-center gap-2">
                  Tax %
                  <input 
                    type="number" 
                    style={{ width: '70px', padding: '0.25rem 0.5rem' }} 
                    value={data.taxRate}
                    onChange={(e) => updateField('taxRate', parseFloat(e.target.value) || 0)}
                  />
                </span>
                <span>{getCurrencySymbol(data.currency)}{taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center" style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--primary)' }}>
                <span>Total</span>
                <span>{getCurrencySymbol(data.currency)}{standardTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* LOGISTICS INVOICE WRAPPER */
        <>
          <div className="glass-panel mb-8" style={{ background: 'rgba(0,0,0,0.01)', borderStyle: 'dashed' }}>
            <h3>Logistics Route & Exchange Settings</h3>
            
            {/* Transportation Mode Tabs */}
            <div className="flex gap-2 mb-6" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginTop: '1rem' }}>
              <span style={{ fontWeight: '500', marginRight: '1rem', alignSelf: 'center' }}>Transportation Mode:</span>
              <button 
                type="button" 
                className={`btn-${(data.transportMode || 'ocean') === 'ocean' ? 'primary' : 'secondary'}`} 
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                onClick={() => handleTransportModeChange('ocean')}
              >
                Ocean Freight
              </button>
              <button 
                type="button" 
                className={`btn-${data.transportMode === 'air' ? 'primary' : 'secondary'}`} 
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                onClick={() => handleTransportModeChange('air')}
              >
                Air Freight
              </button>
              <button 
                type="button" 
                className={`btn-${data.transportMode === 'road' ? 'primary' : 'secondary'}`} 
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                onClick={() => handleTransportModeChange('road')}
              >
                Road Freight
              </button>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="form-group">
                <label>From Location</label>
                <input 
                  type="text" 
                  value={data.fromLocation} 
                  onChange={(e) => updateField('fromLocation', e.target.value)} 
                  placeholder="e.g. TUGHLAKABAD"
                />
              </div>
              <div className="form-group">
                <label>To Location</label>
                <input 
                  type="text" 
                  value={data.toLocation} 
                  onChange={(e) => updateField('toLocation', e.target.value)} 
                  placeholder="e.g. JEBEL ALI(DUBAI)(DAP)"
                />
              </div>
              <div className="form-group">
                <label>
                  {(data.transportMode || 'ocean') === 'ocean' ? 'Vessel / Voyage' : 
                   data.transportMode === 'air' ? 'Flight No & Date' : 'Vehicle No'}
                </label>
                <input 
                  type="text" 
                  value={data.transit} 
                  onChange={(e) => updateField('transit', e.target.value)} 
                  placeholder={(data.transportMode || 'ocean') === 'ocean' ? 'e.g. MAERSK / 2301W' : 
                               data.transportMode === 'air' ? 'e.g. EK-501 / 12-Jul' : 'e.g. HR-55-A-1234'}
                />
              </div>
              <div className="form-group">
                <label>
                  {(data.transportMode || 'ocean') === 'ocean' ? 'B/L Number' : 
                   data.transportMode === 'air' ? 'AWB Number' : 'LR Number'}
                </label>
                <input 
                  type="text" 
                  value={data.documentNumber || ''} 
                  onChange={(e) => updateField('documentNumber', e.target.value)} 
                  placeholder={(data.transportMode || 'ocean') === 'ocean' ? 'e.g. BL-987654321' : 
                               data.transportMode === 'air' ? 'e.g. AWB-123-456789' : 'e.g. LR-554433'}
                />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4 mt-4">
              <div className="form-group">
                <label>
                  {(data.transportMode || 'ocean') === 'ocean' ? 'Containers Count' : 
                   data.transportMode === 'air' ? 'Chargeable Weight (kg)' : 'Trips / Vehicle Count'}
                </label>
                <input 
                  type="number" 
                  min="1"
                  value={data.containersCount} 
                  onChange={(e) => updateField('containersCount', parseInt(e.target.value) || 1)} 
                />
              </div>
              <div className="form-group">
                <label>Base Reporting Currency (e.g. INR)</label>
                <select 
                  value={data.baseCurrency}
                  onChange={(e) => updateField('baseCurrency', e.target.value)}
                >
                  {CURRENCIES.map(c => (
                    <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dynamic Exchange Rates section based on currencies used */}
            {uniqueForeignCurrencies.length > 0 && (
              <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <h4 style={{ marginBottom: '0.75rem', fontSize: '0.9rem' }}>Exchange Rates to {data.baseCurrency}</h4>
                <div className="grid grid-cols-4 gap-4">
                  {uniqueForeignCurrencies.map(curr => (
                    <div className="form-group" key={curr}>
                      <label>1 {curr} =</label>
                      <div className="flex items-center gap-2">
                        <input 
                          type="number" 
                          step="0.0001"
                          value={data.exchangeRates?.[curr] || 1} 
                          onChange={(e) => updateExchangeRate(curr, parseFloat(e.target.value) || 0)} 
                        />
                        <span>{data.baseCurrency}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Freight Charges Section */}
          <div className="mb-8">
            <h3>Freight Charges</h3>
            <table className="mt-4">
              <thead>
                <tr>
                  <th>Description</th>
                  <th style={{ width: '150px' }}>Currency</th>
                  <th style={{ width: '180px' }}>Amount per Unit</th>
                  <th style={{ width: '150px' }}>Estimated Unit</th>
                  <th style={{ width: '150px' }}>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <input 
                      type="text" 
                      value={data.freightCharge.description}
                      onChange={(e) => updateFreightCharge('description', e.target.value)}
                    />
                  </td>
                  <td>
                    <select 
                      value={data.freightCharge.currency}
                      onChange={(e) => updateFreightCharge('currency', e.target.value)}
                    >
                      {CURRENCIES.map(c => (
                        <option key={c.code} value={c.code}>{c.code}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input 
                      type="number" 
                      value={data.freightCharge.rate}
                      onChange={(e) => updateFreightCharge('rate', parseFloat(e.target.value) || 0)}
                    />
                  </td>
                  <td style={{ verticalAlign: 'middle', color: 'var(--text-muted)' }}>
                    Per {data.freightCharge.unit}
                  </td>
                  <td style={{ fontWeight: '500', verticalAlign: 'middle' }}>
                    {getCurrencySymbol(data.freightCharge.currency)}
                    {(data.freightCharge.rate * ((data.freightCharge.unit.includes('CONTAINER') || data.freightCharge.unit.includes('KG') || data.freightCharge.unit.includes('TRIP')) ? data.containersCount : 1)).toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Origin Charges Section */}
          <div className="mb-8">
            <h3>Origin Charges in {data.fromLocation || '[From Location]'}</h3>
            <table className="mt-4">
              <thead>
                <tr>
                  <th>Description</th>
                  <th style={{ width: '150px' }}>Currency</th>
                  <th style={{ width: '180px' }}>Amount per Unit</th>
                  <th style={{ width: '150px' }}>Estimated Unit</th>
                  <th style={{ width: '150px' }}>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.originCharges.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <input 
                        type="text" 
                        value={c.description}
                        onChange={(e) => updateOriginCharge(c.id, 'description', e.target.value)}
                      />
                    </td>
                    <td>
                      <select 
                        value={c.currency}
                        onChange={(e) => updateOriginCharge(c.id, 'currency', e.target.value)}
                      >
                        {CURRENCIES.map(currOption => (
                          <option key={currOption.code} value={currOption.code}>{currOption.code}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input 
                        type="number" 
                        value={c.rate}
                        onChange={(e) => updateOriginCharge(c.id, 'rate', parseFloat(e.target.value) || 0)}
                      />
                    </td>
                    <td style={{ verticalAlign: 'middle', color: 'var(--text-muted)' }}>
                      Per {c.unit}
                    </td>
                    <td style={{ fontWeight: '500', verticalAlign: 'middle' }}>
                      {getCurrencySymbol(c.currency)}
                      {(c.rate * ((c.unit.includes('CONTAINER') || c.unit.includes('KG') || c.unit.includes('TRIP')) ? data.containersCount : 1)).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Destination Charges Section */}
          <div className="mb-8">
            <h3>Destination Charges in {data.toLocation || '[To Location]'}</h3>
            <table className="mt-4">
              <thead>
                <tr>
                  <th>Description</th>
                  <th style={{ width: '150px' }}>Currency</th>
                  <th style={{ width: '180px' }}>Amount per Unit</th>
                  <th style={{ width: '150px' }}>Estimated Unit</th>
                  <th style={{ width: '150px' }}>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.destinationCharges.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <input 
                        type="text" 
                        value={c.description}
                        onChange={(e) => updateDestinationCharge(c.id, 'description', e.target.value)}
                      />
                    </td>
                    <td>
                      <select 
                        value={c.currency}
                        onChange={(e) => updateDestinationCharge(c.id, 'currency', e.target.value)}
                      >
                        {CURRENCIES.map(currOption => (
                          <option key={currOption.code} value={currOption.code}>{currOption.code}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input 
                        type="number" 
                        value={c.rate}
                        onChange={(e) => updateDestinationCharge(c.id, 'rate', parseFloat(e.target.value) || 0)}
                      />
                    </td>
                    <td style={{ verticalAlign: 'middle', color: 'var(--text-muted)' }}>
                      Per {c.unit}
                    </td>
                    <td style={{ fontWeight: '500', verticalAlign: 'middle' }}>
                      {getCurrencySymbol(c.currency)}
                      {(c.rate * ((c.unit.includes('CONTAINER') || c.unit.includes('KG') || c.unit.includes('TRIP')) ? data.containersCount : 1)).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Logistics Summary Calculation Display */}
          <div className="flex justify-end mb-8">
            <div style={{ width: '350px', background: 'rgba(0,0,0,0.02)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Summary Breakdown</h4>
              {Object.entries(currencySums).map(([curr, sum]) => (
                <div className="flex justify-between mb-2" key={curr}>
                  <span>Total in {curr}</span>
                  <span style={{ fontWeight: '500' }}>{getCurrencySymbol(curr)}{sum.toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between items-center mt-4 pt-4" style={{ borderTop: '2px solid var(--border-color)', fontSize: '1.25rem', fontWeight: '600', color: 'var(--primary)' }}>
                <span>Net Total ({data.baseCurrency})</span>
                <span>{getCurrencySymbol(data.baseCurrency)}{netTotalBase.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </>
      )}
      
      <div>
        <label>Notes / Terms</label>
        <textarea 
          rows={3}
          value={data.notes} 
          onChange={(e) => updateField('notes', e.target.value)} 
          placeholder="Thank you for your business..."
        />
      </div>

    </div>
  );
}
