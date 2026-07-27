const parseClientDetails = (detailsStr) => {
  const lines = (detailsStr || '').split('\n');
  let attn = '';
  let phone = '';
  let email = '';
  let fax = '';
  const addressLines = [];

  lines.forEach(line => {
    const lowerLine = line.toLowerCase().trim();
    if (lowerLine.startsWith('attn:') || lowerLine.startsWith('attention:')) {
      attn = line.substring(line.indexOf(':') + 1).trim();
    } else if (lowerLine.startsWith('phone:') || lowerLine.startsWith('ph:')) {
      phone = line.substring(line.indexOf(':') + 1).trim();
    } else if (lowerLine.startsWith('email:') || lowerLine.startsWith('mail:')) {
      email = line.substring(line.indexOf(':') + 1).trim();
    } else if (lowerLine.startsWith('fax:')) {
      fax = line.substring(line.indexOf(':') + 1).trim();
    } else if (lowerLine.startsWith('address:')) {
      const rest = line.substring(line.indexOf(':') + 1).trim();
      if (rest) addressLines.push(rest);
    } else {
      addressLines.push(line);
    }
  });

  return {
    attn,
    phone,
    email,
    fax,
    address: addressLines.join('\n').trim()
  };
};

export function InvoicePreview({ data }) {
  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    const day = String(d.getDate()).padStart(2, '0');
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const month = months[d.getMonth()];
    const year = String(d.getFullYear()).slice(-2);
    return `${day}-${month}-${year}`;
  };

  // Helper to determine multiplier for logistics charges
  const getMultiplier = (unit) => {
    if (unit && (unit.includes('CONTAINER') || unit.includes('KG') || unit.includes('TRIP'))) {
      return data.containersCount || 1;
    }
    return 1;
  };

  if (data.type === 'logistics') {
    const parsed = parseClientDetails(data.clientDetails);

    return (
      <div className="invoice-preview" style={{ color: '#000', background: '#fff', fontSize: '0.8rem', fontFamily: 'monospace, Courier, sans-serif' }}>
        {/* Header Info Bordered Box */}
        <div style={{ border: '1px solid #000', width: '100%', marginBottom: '1.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: 'none' }}>
            <tbody>
              <tr>
                {/* Left Column: Customer details */}
                <td style={{ width: '55%', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '0.5rem', verticalAlign: 'top' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', border: 'none' }}>
                    <tbody>
                      <tr>
                        <td style={{ width: '120px', fontWeight: 'bold', padding: '2px', border: 'none', color: '#000' }}>Customer Name</td>
                        <td style={{ padding: '2px', border: 'none', color: '#000' }}>: {data.clientName || ''}</td>
                      </tr>
                      {parsed.address && (
                        <tr>
                          <td style={{ padding: '2px', border: 'none' }}></td>
                          <td style={{ padding: '2px', border: 'none', whiteSpace: 'pre-wrap', color: '#000', fontSize: '0.75rem', lineHeight: '1.3' }}>
                            {parsed.address}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </td>
                {/* Right Column: Quotation details */}
                <td style={{ width: '45%', borderBottom: '1px solid #000', padding: '0.5rem', verticalAlign: 'top' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', border: 'none' }}>
                    <tbody>
                      <tr>
                        <td style={{ width: '110px', fontWeight: 'bold', padding: '2px', border: 'none', color: '#000' }}>Quotation No</td>
                        <td style={{ padding: '2px', border: 'none', color: '#000' }}>: {data.invoiceNumber || '-'}</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 'bold', padding: '2px', border: 'none', color: '#000' }}>Quotation Date</td>
                        <td style={{ padding: '2px', border: 'none', color: '#000' }}>: {formatDate(data.date)}</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 'bold', padding: '2px', border: 'none', color: '#000' }}>Valid From</td>
                        <td style={{ padding: '2px', border: 'none', color: '#000' }}>: {formatDate(data.date)}</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 'bold', padding: '2px', border: 'none', color: '#000' }}>Valid To</td>
                        <td style={{ padding: '2px', border: 'none', color: '#000' }}>: {formatDate(data.dueDate)}</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              {/* Bottom Row: Attention, Phone, Fax */}
              <tr>
                <td colSpan="2" style={{ padding: '0.5rem', verticalAlign: 'top' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', border: 'none' }}>
                    <tbody>
                      <tr>
                        <td style={{ width: '120px', fontWeight: 'bold', padding: '2px', border: 'none', color: '#000' }}>Attention</td>
                        <td style={{ padding: '2px', border: 'none', color: '#000' }}>: {parsed.attn || '-'}</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 'bold', padding: '2px', border: 'none', color: '#000' }}>Phone</td>
                        <td style={{ padding: '2px', border: 'none', color: '#000' }}>: {parsed.phone || '-'}</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 'bold', padding: '2px', border: 'none', color: '#000' }}>Fax</td>
                        <td style={{ padding: '2px', border: 'none', color: '#000' }}>: {parsed.fax || '-'}</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mb-4" style={{ fontWeight: '500', color: '#000' }}>
          Thank you very much for your enquiry and we are pleased to make our offer as follows:
        </div>

        <div style={{ fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.75rem', textDecoration: 'underline', color: '#000' }}>
          {data.transportMode === 'air' ? 'Air Freight Rates :' : 
           data.transportMode === 'road' ? 'Road Freight Rates :' : 'FCL Rates :'}
        </div>

        {/* Logistics Grouped Charges Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', borderTop: '1px solid #000', borderBottom: '1px solid #000', marginBottom: '1.5rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #000' }}>
              <th style={{ padding: '0.4rem 0', color: '#000', fontWeight: 'bold', textAlign: 'left' }}>Charge Description</th>
              <th style={{ padding: '0.4rem 0', color: '#000', fontWeight: 'bold', textAlign: 'center', width: '70px' }}>Currency</th>
              <th style={{ padding: '0.4rem 0', color: '#000', fontWeight: 'bold', textAlign: 'right', width: '130px' }}>Amount Per Unit</th>
              <th style={{ padding: '0.4rem 0', color: '#000', fontWeight: 'bold', textAlign: 'right', width: '100px' }}>Estimated Unit</th>
              <th style={{ padding: '0.4rem 0', color: '#000', fontWeight: 'bold', textAlign: 'right', width: '110px' }}>Total Amount</th>
            </tr>
          </thead>
          <tbody>
            {/* Section 1: Route & Freight */}
            <tr style={{ fontWeight: 'bold' }}>
              <td colSpan="5" style={{ padding: '0.5rem 0 0.25rem', textTransform: 'uppercase', color: '#000' }}>
                FROM {data.fromLocation || 'ORIGIN'} TO {data.toLocation || 'DESTINATION'}
                {data.transit && ` / ${data.transit}`}
                {data.documentNumber && ` / ${(data.transportMode === 'air' ? 'AWB' : data.transportMode === 'road' ? 'LR' : 'B/L')}: ${data.documentNumber}`}
              </td>
            </tr>
            <tr style={{ borderBottom: 'none' }}>
              <td style={{ padding: '0.3rem 0', color: '#000' }}>{data.freightCharge.description}</td>
              <td style={{ padding: '0.3rem 0', textAlign: 'center', color: '#000' }}>{data.freightCharge.currency}</td>
              <td style={{ padding: '0.3rem 0', textAlign: 'right', color: '#000' }}>
                {data.freightCharge.rate.toFixed(2)} Per {data.freightCharge.unit}
              </td>
              <td style={{ padding: '0.3rem 0', textAlign: 'right', color: '#000' }}>
                {(data.freightCharge.unit.includes('CONTAINER') || data.freightCharge.unit.includes('KG') || data.freightCharge.unit.includes('TRIP')) ? (data.containersCount || 1).toFixed(3) : '-'}
              </td>
              <td style={{ padding: '0.3rem 0', textAlign: 'right', fontWeight: 'bold', color: '#000' }}>
                {(data.freightCharge.rate * getMultiplier(data.freightCharge.unit)).toFixed(2)}
              </td>
            </tr>

            {/* Section 2: Origin Charges */}
            <tr style={{ fontWeight: 'bold' }}>
              <td colSpan="5" style={{ padding: '0.6rem 0 0.25rem', color: '#000' }}>
                Origin Charges in {data.fromLocation || 'ORIGIN'}
              </td>
            </tr>
            {data.originCharges.map((c, i) => (
              <tr key={i} style={{ borderBottom: 'none' }}>
                <td style={{ padding: '0.3rem 0', color: '#000' }}>{c.description}</td>
                <td style={{ padding: '0.3rem 0', textAlign: 'center', color: '#000' }}>{c.currency}</td>
                <td style={{ padding: '0.3rem 0', textAlign: 'right', color: '#000' }}>
                  {c.rate.toFixed(2)} Per {c.unit}
                </td>
                <td style={{ padding: '0.3rem 0', textAlign: 'right', color: '#000' }}>
                  {(c.unit.includes('CONTAINER') || c.unit.includes('KG') || c.unit.includes('TRIP')) ? (data.containersCount || 1).toFixed(3) : ''}
                </td>
                <td style={{ padding: '0.3rem 0', textAlign: 'right', fontWeight: 'bold', color: '#000' }}>
                  {(c.rate * getMultiplier(c.unit)).toFixed(2)}
                </td>
              </tr>
            ))}

            {/* Section 3: Destination Charges */}
            <tr style={{ fontWeight: 'bold' }}>
              <td colSpan="5" style={{ padding: '0.6rem 0 0.25rem', color: '#000' }}>
                Destination Charges in {data.toLocation || 'DESTINATION'}
              </td>
            </tr>
            {data.destinationCharges.map((c, i) => (
              <tr key={i} style={{ borderBottom: 'none' }}>
                <td style={{ padding: '0.3rem 0', color: '#000' }}>{c.description}</td>
                <td style={{ padding: '0.3rem 0', textAlign: 'center', color: '#000' }}>{c.currency}</td>
                <td style={{ padding: '0.3rem 0', textAlign: 'right', color: '#000' }}>
                  {c.rate.toFixed(2)} Per {c.unit}
                </td>
                <td style={{ padding: '0.3rem 0', textAlign: 'right', color: '#000' }}>
                  {(c.unit.includes('CONTAINER') || c.unit.includes('KG') || c.unit.includes('TRIP')) ? (data.containersCount || 1).toFixed(3) : ''}
                </td>
                <td style={{ padding: '0.3rem 0', textAlign: 'right', fontWeight: 'bold', color: '#000' }}>
                  {(c.rate * getMultiplier(c.unit)).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Calculation Totals footer box */}
        <div className="flex justify-end">
          <table style={{ width: '370px', borderCollapse: 'collapse', fontSize: '0.8rem', border: '1px solid #000' }}>
            <tbody>
              {Object.entries(data.currencySums || {}).map(([curr, sum]) => (
                <tr key={curr} style={{ borderBottom: '1px solid #000' }}>
                  <td style={{ padding: '0.4rem 0.6rem', fontWeight: 'bold', color: '#000', borderRight: '1px solid #000' }}>
                    Total Local Amount in {curr}
                  </td>
                  <td style={{ padding: '0.4rem 0.6rem', fontWeight: 'bold', textAlign: 'right', color: '#000' }}>
                    {sum.toFixed(2)}
                  </td>
                </tr>
              ))}
              <tr style={{ background: '#f8fafc', fontWeight: 'bold' }}>
                <td style={{ padding: '0.5rem 0.6rem', fontSize: '0.85rem', color: '#000', borderRight: '1px solid #000' }}>
                  Net Total in {data.baseCurrency || 'INR'}
                </td>
                <td style={{ padding: '0.5rem 0.6rem', fontSize: '0.9rem', color: '#000', textAlign: 'right' }}>
                  {(data.total || 0).toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Notes */}
        {data.notes && (
          <div style={{ marginTop: '2rem', padding: '1rem', background: '#f8fafc', borderRadius: '0.5rem', border: '1px solid #cbd5e1' }}>
            <h3 style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#000', marginBottom: '0.25rem' }}>Notes / Terms</h3>
            <p style={{ whiteSpace: 'pre-wrap', fontSize: '0.75rem', color: '#334155', margin: 0 }}>{data.notes}</p>
          </div>
        )}
      </div>
    );
  }

  // STANDARD INVOICE PREVIEW RENDER
  return (
    <div className="invoice-preview" style={{ color: '#0f172a', background: '#fff' }}>
      {/* Header */}
      <div className="flex justify-between items-start mb-12">
        <div>
          <h1 style={{ fontSize: '2.5rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>INVOICE</h1>
          <p style={{ fontWeight: '500', color: '#64748b' }}>#{data.invoiceNumber || 'Draft'}</p>
        </div>
        <div className="text-right">
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{data.companyName || 'Your Company'}</h2>
          <div style={{ whiteSpace: 'pre-wrap', color: '#64748b', fontSize: '0.875rem' }}>
            {data.companyDetails}
          </div>
        </div>
      </div>

      {/* Info Row */}
      <div className="flex justify-between mb-12 pb-8" style={{ borderBottom: '2px solid #e2e8f0' }}>
        <div>
          <h3 style={{ fontSize: '1rem', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Billed To:</h3>
          <div style={{ fontWeight: '600', fontSize: '1.125rem', marginBottom: '0.25rem' }}>{data.clientName}</div>
          <div style={{ whiteSpace: 'pre-wrap', color: '#475569', fontSize: '0.875rem' }}>
            {data.clientDetails}
          </div>
        </div>
        <div className="text-right flex gap-8">
          <div>
            <h3 style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Date</h3>
            <div style={{ fontWeight: '500' }}>{formatDate(data.date)}</div>
          </div>
          <div>
            <h3 style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Due Date</h3>
            <div style={{ fontWeight: '500' }}>{formatDate(data.dueDate)}</div>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <table style={{ width: '100%', marginBottom: '2rem' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
            <th style={{ padding: '0.75rem 0', color: '#64748b' }}>Description</th>
            <th style={{ padding: '0.75rem 0', textAlign: 'center', color: '#64748b' }}>Qty</th>
            <th style={{ padding: '0.75rem 0', textAlign: 'right', color: '#64748b' }}>Rate</th>
            <th style={{ padding: '0.75rem 0', textAlign: 'right', color: '#64748b' }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
              <td style={{ padding: '1rem 0', fontWeight: '500' }}>{item.description}</td>
              <td style={{ padding: '1rem 0', textAlign: 'center' }}>{item.quantity}</td>
              <td style={{ padding: '1rem 0', textAlign: 'right' }}>{formatCurrency(item.rate, data.currency)}</td>
              <td style={{ padding: '1rem 0', textAlign: 'right', fontWeight: '500' }}>
                {formatCurrency(item.quantity * item.rate, data.currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-12">
        <div style={{ width: '300px' }}>
          <div className="flex justify-between py-2" style={{ borderBottom: '1px solid #f1f5f9' }}>
            <span style={{ color: '#64748b' }}>Subtotal</span>
            <span style={{ fontWeight: '500' }}>{formatCurrency(data.subtotal || 0, data.currency)}</span>
          </div>
          <div className="flex justify-between py-2" style={{ borderBottom: '1px solid #f1f5f9' }}>
            <span style={{ color: '#64748b' }}>Tax ({data.taxRate}%)</span>
            <span style={{ fontWeight: '500' }}>{formatCurrency(data.taxAmount || 0, data.currency)}</span>
          </div>
          <div className="flex justify-between py-4 mt-2" style={{ borderTop: '2px solid #e2e8f0' }}>
            <span style={{ fontWeight: '600', fontSize: '1.25rem' }}>Total</span>
            <span style={{ fontWeight: '700', fontSize: '1.5rem', color: 'var(--primary)' }}>
              {formatCurrency(data.total || 0, data.currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {data.notes && (
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
          <h3 style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.5rem' }}>Notes / Terms</h3>
          <p style={{ whiteSpace: 'pre-wrap', fontSize: '0.875rem' }}>{data.notes}</p>
        </div>
      )}
    </div>
  );
}
