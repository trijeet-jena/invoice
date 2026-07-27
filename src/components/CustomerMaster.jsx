import { useState } from 'react';
import { Plus, Edit, Trash2, ArrowLeft, Save, Search, User } from 'lucide-react';

export function CustomerMaster({ customers, onAdd, onUpdate, onDelete }) {
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [form, setForm] = useState({
    companyName: '',
    address: '',
    pocName: '',
    pocEmail: '',
    pocPhone: ''
  });

  const handleCreateNew = () => {
    setForm({
      companyName: '',
      address: '',
      pocName: '',
      pocEmail: '',
      pocPhone: ''
    });
    setEditingCustomer(null);
    setIsFormOpen(true);
  };

  const handleEdit = (customer) => {
    setForm({
      companyName: customer.companyName || '',
      address: customer.address || '',
      pocName: customer.pocName || '',
      pocEmail: customer.pocEmail || '',
      pocPhone: customer.pocPhone || ''
    });
    setEditingCustomer(customer);
    setIsFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.companyName.trim()) return;

    if (editingCustomer) {
      onUpdate(editingCustomer.id, form);
    } else {
      onAdd(form);
    }
    setIsFormOpen(false);
  };

  const filteredCustomers = customers.filter(c => 
    (c.companyName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.pocName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.pocEmail || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isFormOpen) {
    return (
      <div className="glass-panel animate-fade-in">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <button className="btn-icon" onClick={() => setIsFormOpen(false)} title="Back">
              <ArrowLeft size={20} />
            </button>
            <h2>{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</h2>
          </div>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-2 gap-8">
          <div>
            <h3>Company Details</h3>
            <div className="form-group mt-4">
              <label>Company Name *</label>
              <input 
                type="text" 
                required
                value={form.companyName} 
                onChange={(e) => setForm(prev => ({ ...prev, companyName: e.target.value }))}
                placeholder="e.g. Globex Logistics"
              />
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea 
                rows={4}
                value={form.address} 
                onChange={(e) => setForm(prev => ({ ...prev, address: e.target.value }))}
                placeholder="e.g. 123 Industrial Area, Phase 1"
              />
            </div>
          </div>

          <div>
            <h3>Point of Contact (POC)</h3>
            <div className="form-group mt-4">
              <label>Contact Name</label>
              <input 
                type="text" 
                value={form.pocName} 
                onChange={(e) => setForm(prev => ({ ...prev, pocName: e.target.value }))}
                placeholder="e.g. John Doe"
              />
            </div>
            <div className="form-group">
              <label>Contact Email</label>
              <input 
                type="email" 
                value={form.pocEmail} 
                onChange={(e) => setForm(prev => ({ ...prev, pocEmail: e.target.value }))}
                placeholder="e.g. john@globex.com"
              />
            </div>
            <div className="form-group">
              <label>Contact Phone</label>
              <input 
                type="text" 
                value={form.pocPhone} 
                onChange={(e) => setForm(prev => ({ ...prev, pocPhone: e.target.value }))}
                placeholder="e.g. +91 9999999999"
              />
            </div>
          </div>

          <div className="col-span-2 flex justify-end gap-4 mt-8" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <button type="button" className="btn-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Save size={18} /> Save Customer
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="glass-panel animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2>Customer Master</h2>
          <p>Manage your client directory and key points of contact</p>
        </div>
        <button className="btn-primary" onClick={handleCreateNew}>
          <Plus size={20} /> Add Customer
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="search-bar flex-1" style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search by Company, Contact Name, or Email..." 
            style={{ paddingLeft: '40px', width: '100%' }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredCustomers.length === 0 ? (
        <div className="text-center py-12" style={{ border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
          <User size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3>No customers found</h3>
          <p className="mb-4">{searchQuery ? 'Try adjusting your search query' : 'Add your first customer to get started.'}</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Address</th>
                <th>POC Name</th>
                <th>POC Contact</th>
                <th style={{ width: '100px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map(customer => (
                <tr key={customer.id}>
                  <td style={{ fontWeight: '600', color: 'var(--text-main)' }}>{customer.companyName}</td>
                  <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)', whiteSpace: 'pre-wrap', maxWeight: '300px' }}>{customer.address || '-'}</td>
                  <td style={{ fontWeight: '500' }}>{customer.pocName || '-'}</td>
                  <td style={{ fontSize: '0.875rem' }}>
                    {customer.pocEmail && <div style={{ color: 'var(--text-muted)' }}>{customer.pocEmail}</div>}
                    {customer.pocPhone && <div style={{ color: 'var(--text-muted)', marginTop: '2px' }}>{customer.pocPhone}</div>}
                    {!customer.pocEmail && !customer.pocPhone && '-'}
                  </td>
                  <td>
                    <div className="flex justify-center gap-2">
                      <button className="btn-icon" onClick={() => handleEdit(customer)} title="Edit">
                        <Edit size={16} />
                      </button>
                      <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => onDelete(customer.id)} title="Delete">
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
  );
}
