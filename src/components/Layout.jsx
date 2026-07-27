import { LayoutDashboard, FileText, Mail, MessageCircle, Users, ClipboardList } from 'lucide-react';
import '../layout.css';

export function Layout({ children, currentView, onViewChange }) {
  const navItems = [
    { id: 'home', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'customers', label: 'Customer Master', icon: Users },
    { id: 'enquiries', label: 'Enquiries / Leads', icon: ClipboardList },
    { id: 'email', label: 'Email Marketing', icon: Mail },
    { id: 'whatsapp', label: 'WhatsApp Marketing', icon: MessageCircle },
  ];

  return (
    <div className="app-layout">
      <div className="sidebar no-print">
        <div className="sidebar-logo">
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold' }}>I</span>
          </div>
          Invoice
        </div>
        
        <nav>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <div 
                key={item.id}
                className={`nav-item ${
                  currentView === item.id || 
                  (currentView === 'editor' && item.id === 'invoices') ||
                  (currentView === 'customer-editor' && item.id === 'customers') ||
                  (currentView === 'enquiry-editor' && item.id === 'enquiries')
                    ? 'active' : ''
                }`}
                onClick={() => onViewChange(item.id)}
              >
                <Icon size={20} />
                {item.label}
              </div>
            );
          })}
        </nav>
      </div>
      
      <div className="main-content">
        {children}
      </div>
    </div>
  );
}
