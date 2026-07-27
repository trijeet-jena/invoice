import { useState } from 'react';
import { Plus, Edit, Trash2, Search, FileText, Ship, Plane, Truck, ClipboardList, CheckCircle } from 'lucide-react';

export function EnquiryDashboard({ enquiries, customers, onCreateNew, onEdit, onDelete, onConvertToInvoice }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');

  // Helper to resolve customer company name
  const getCustomerName = (custId) => {
    const cust = customers.find(c => c.id === custId);
    return cust ? cust.companyName : 'Unknown Customer';
  };

  // Metrics calculations
  const totalCount = enquiries.length;
  const newCount = enquiries.filter(e => e.status === 'New').length;
  const quotedCount = enquiries.filter(e => e.status === 'Quoted').length;
  const convertedCount = enquiries.filter(e => e.status === 'Converted').length;

  const filteredEnquiries = enquiries.filter(e => {
    const custName = getCustomerName(e.customerId).toLowerCase();
    const enqNo = (e.enquiryNumber || '').toLowerCase();
    const fromLoc = (e.fromLocation || '').toLowerCase();
    const toLoc = (e.toLocation || '').toLowerCase();
    const searchLower = searchQuery.toLowerCase();

    const matchesSearch = custName.includes(searchLower) || enqNo.includes(searchLower) || fromLoc.includes(searchLower) || toLoc.includes(searchLower);
    const matchesStatus = statusFilter === 'All' || e.status === statusFilter;
    const matchesMode = modeFilter === 'All' || e.transportMode === modeFilter;

    return matchesSearch && matchesStatus && matchesMode;
  });

  const getModeIcon = (mode) => {
    switch (mode) {
      case 'air': return <Plane size={16} />;
      case 'road': return <Truck size={16} />;
      default: return <Ship size={16} />;
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Quoted': return 'badge-warning';
      case 'Converted': return 'badge-success';
      case 'Lost': return 'badge-danger';
      default: return 'badge-primary'; // New
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2>Enquiry & Lead Dashboard</h2>
          <p>Manage quotations and customer freight enquiries</p>
        </div>
        <button className="btn-primary" onClick={onCreateNew}>
          <Plus size={20} /> Create Enquiry
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="stat-card">
          <div className="icon-wrapper" style={{ background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)' }}>
            <ClipboardList size={20} />
          </div>
          <div className="stat-value">{totalCount}</div>
          <div className="stat-label">TOTAL ENQUIRIES</div>
        </div>

        <div className="stat-card">
          <div className="icon-wrapper" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
            <Search size={20} />
          </div>
          <div className="stat-value">{newCount}</div>
          <div className="stat-label">NEW LEADS</div>
        </div>

        <div className="stat-card">
          <div className="icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
            <Plus size={20} />
          </div>
          <div className="stat-value">{quotedCount}</div>
          <div className="stat-label">QUOTED RATES</div>
        </div>

        <div className="stat-card">
          <div className="icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <CheckCircle size={20} />
          </div>
          <div className="stat-value">{convertedCount}</div>
          <div className="stat-label">CONVERTED TO INVOICE</div>
        </div>
      </div>

      <div className="glass-panel">
        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <div className="search-bar flex-1" style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search by Enquiry No, Customer Name, Route..." 
              style={{ paddingLeft: '40px', width: '100%' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-dropdown" style={{ width: '180px' }}>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="New">New / Lead</option>
              <option value="Quoted">Quoted</option>
              <option value="Converted">Converted</option>
              <option value="Lost">Lost / Closed</option>
            </select>
          </div>

          <div className="filter-dropdown" style={{ width: '180px' }}>
            <select value={modeFilter} onChange={(e) => setModeFilter(e.target.value)}>
              <option value="All">All Modes</option>
              <option value="ocean">Ocean Freight</option>
              <option value="air">Air Freight</option>
              <option value="road">Road Freight</option>
            </select>
          </div>
        </div>

        {/* Enquiries List Table */}
        {filteredEnquiries.length === 0 ? (
          <div className="text-center py-12" style={{ border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
            <ClipboardList size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem', opacity: 0.5 }} />
            <h3>No enquiries found</h3>
            <p>Add quote requests or adjust filters</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Enquiry ID</th>
                  <th>Customer</th>
                  <th>Mode / Sub-type</th>
                  <th>Route</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th style={{ width: '180px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEnquiries.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).map(e => (
                  <tr key={e.id}>
                    <td style={{ fontWeight: '600' }}>{e.enquiryNumber}</td>
                    <td style={{ fontWeight: '500' }}>{getCustomerName(e.customerId)}</td>
                    <td>
                      <div className="flex items-center gap-2" style={{ textTransform: 'capitalize' }}>
                        <span style={{ color: 'var(--primary)' }}>{getModeIcon(e.transportMode)}</span>
                        <span>{e.transportMode} ({e.serviceType})</span>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>
                      <div style={{ fontWeight: '500' }}>{e.fromLocation || '-'}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '2px' }}>to {e.toLocation || '-'}</div>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(e.status)}`}>
                        {e.status === 'New' ? 'Lead' : e.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {new Date(e.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="flex justify-center gap-2" onClick={e => e.stopPropagation()}>
                        {e.status !== 'Converted' && (
                          <button 
                            className="btn-icon" 
                            style={{ color: 'var(--success)' }} 
                            onClick={() => onConvertToInvoice(e)}
                            title="Convert to Invoice"
                          >
                            <FileText size={16} />
                          </button>
                        )}
                        <button className="btn-icon" onClick={() => onEdit(e.id)} title="Edit">
                          <Edit size={16} />
                        </button>
                        <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => onDelete(e.id)} title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
