import { useState, useEffect } from 'react';
import { Plus, FileText, Trash2, Edit, Download } from 'lucide-react';
import { InvoicePreview } from './InvoicePreview';
import html2pdf from 'html2pdf.js';

export function Dashboard({ invoices, onCreateNew, onEdit, onDelete }) {
  const [downloadingInvoice, setDownloadingInvoice] = useState(null);

  useEffect(() => {
    if (!downloadingInvoice) return;

    const timer = setTimeout(() => {
      const element = document.getElementById('temp-download-capture');
      if (element) {
        const opt = {
          margin:       [0.4, 0.4, 0.4, 0.4],
          filename:     `Invoice-${downloadingInvoice.invoiceNumber || 'Draft'}.pdf`,
          image:        { type: 'jpeg', quality: 0.98 },
          html2canvas:  { scale: 2, useCORS: true, scrollY: 0, scrollX: 0 },
          jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        html2pdf().set(opt).from(element).save().then(() => {
          setDownloadingInvoice(null);
        }).catch((err) => {
          console.error(err);
          setDownloadingInvoice(null);
        });
      } else {
        setDownloadingInvoice(null);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [downloadingInvoice]);

  // Format currency based on invoice data
  const formatCurrency = (amount, invoice) => {
    const currency = invoice.type === 'logistics' 
      ? (invoice.baseCurrency || 'INR') 
      : (invoice.currency || 'USD');
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="glass-panel animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2>Your Invoices</h2>
          <p>Manage and create your invoices</p>
        </div>
        <button className="btn-primary" onClick={onCreateNew}>
          <Plus size={20} />
          Create Invoice
        </button>
      </div>

      {invoices.length === 0 ? (
        <div className="text-center py-12" style={{ border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
          <FileText size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3>No invoices yet</h3>
          <p className="mb-4">Create your first invoice to get started.</p>
          <button className="btn-secondary" onClick={onCreateNew}>
            Get Started
          </button>
        </div>
      ) : (
        <div className="invoice-list">
          {invoices.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).map(invoice => (
            <div key={invoice.id} className="invoice-card" onClick={() => onEdit(invoice.id)}>
              <div className="flex items-center gap-4">
                <div style={{ background: 'rgba(79, 70, 229, 0.2)', padding: '1rem', borderRadius: 'var(--radius-md)', color: 'var(--primary)' }}>
                  <FileText size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 style={{ margin: 0 }}>{invoice.invoiceNumber || 'Draft'}</h3>
                    <span className={`badge ${invoice.type === 'logistics' ? 'badge-primary' : 'badge-success'}`} style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem' }}>
                      {invoice.type === 'logistics' ? 'Logistics' : 'Standard'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.875rem' }}>To: {invoice.clientName || 'Unknown Client'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-8">
                <div className="text-right">
                  <div style={{ fontWeight: '600', fontSize: '1.125rem' }}>
                    {formatCurrency(invoice.total || 0, invoice)}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {formatDate(invoice.createdAt)}
                  </div>
                </div>
                
                <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                  <button className="btn-icon" onClick={() => setDownloadingInvoice(invoice)} title="Download PDF">
                    <Download size={18} />
                  </button>
                  <button className="btn-icon" onClick={() => onEdit(invoice.id)} title="Edit">
                    <Edit size={18} />
                  </button>
                  <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => onDelete(invoice.id)} title="Delete">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {downloadingInvoice && (
        <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
          <div id="temp-download-capture" style={{ width: '720px', background: '#ffffff', padding: '1.5rem', borderRadius: '0.5rem', color: '#0f172a' }}>
            <InvoicePreview data={downloadingInvoice} />
          </div>
        </div>
      )}
    </div>
  );
}
