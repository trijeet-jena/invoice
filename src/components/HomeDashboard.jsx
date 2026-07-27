import { DollarSign, Users, Mail, MessageCircle, TrendingUp, FileText } from 'lucide-react';

export function HomeDashboard({ invoices, emailsSent, whatsAppSent }) {
  // Calculate total revenue from invoices (converting Standard USD to INR using rate 83.5)
  const totalRevenue = invoices.reduce((sum, inv) => {
    const amount = inv.total || 0;
    return sum + (inv.type === 'logistics' ? amount : amount * 83.5);
  }, 0);
  
  // Format currency in INR
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  // Format list item currency based on invoice data
  const formatInvoiceAmount = (amount, inv) => {
    const currency = inv.type === 'logistics' 
      ? (inv.baseCurrency || 'INR') 
      : (inv.currency || 'USD');
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1>Welcome back</h1>
        <p>Here's an overview of your business today.</p>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="stat-card">
          <div className="icon-wrapper" style={{ background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)' }}>
            <DollarSign size={20} />
          </div>
          <div className="stat-value">{formatCurrency(totalRevenue)}</div>
          <div className="stat-label flex justify-between items-center">
            TOTAL BILL
            <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', fontSize: '0.75rem' }}>
              <TrendingUp size={14} style={{ marginRight: '2px' }}/> +12%
            </span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <FileText size={20} />
          </div>
          <div className="stat-value">{invoices.length}</div>
          <div className="stat-label">TOTAL INVOICE SENT</div>
        </div>

        <div className="stat-card">
          <div className="icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
            <Mail size={20} />
          </div>
          <div className="stat-value">{emailsSent.toLocaleString()}</div>
          <div className="stat-label">TOTAL EMAIL SENT</div>
        </div>

        <div className="stat-card">
          <div className="icon-wrapper" style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }}>
            <MessageCircle size={20} />
          </div>
          <div className="stat-value">{whatsAppSent.toLocaleString()}</div>
          <div className="stat-label">TOTAL WHATSAPP SENT</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="glass-panel">
          <h3>Recent Invoices</h3>
          {invoices.length === 0 ? (
            <p className="text-sm">No invoices created yet.</p>
          ) : (
            <div className="mt-4">
              {invoices.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3).map(inv => (
                <div key={inv.id} className="flex justify-between items-center py-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <div style={{ fontWeight: '500' }}>{inv.clientName || 'Unknown Client'}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{inv.invoiceNumber}</div>
                  </div>
                  <div style={{ fontWeight: '600' }}>
                    {formatInvoiceAmount(inv.total || 0, inv)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel">
          <h3>Active Campaigns</h3>
          <div className="mt-4">
            <div className="flex justify-between items-center py-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontWeight: '500' }}>Summer Sale Announcement</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Email • Sent to 840 contacts</div>
              </div>
              <span className="badge badge-success">Completed</span>
            </div>
            <div className="flex justify-between items-center py-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontWeight: '500' }}>VIP Discount Code</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>WhatsApp • Sending...</div>
              </div>
              <span className="badge badge-primary">In Progress</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
