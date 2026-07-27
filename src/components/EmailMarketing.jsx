import { useState, useEffect } from 'react';
import { Mail, Settings, Key, Send, CheckCircle2, AlertCircle, RefreshCw, Trash2, Power, Globe, HelpCircle, ArrowUp, ArrowDown, Plus, Layout, Smartphone, Monitor, ChevronDown, ChevronUp, Lock } from 'lucide-react';

const templatePresets = {
  promo: [
    { id: '1', type: 'text', text: "Exclusive Summer Offer\n\nGet 40% Off Everything This Week!\n\nOur highly anticipated summer sale is officially live! For the next 7 days, enjoy massive savings across our entire catalogue." }
  ],
  newsletter: [
    { id: '1', type: 'text', text: "Product Updates & Community News\n\nWelcome to our June update! This month we have launched several powerful tools designed to simplify your workflow:\n\n• Secure Google OAuth2 Gmail Relay\n• Campaign Composer Studio with Live Simulator\n• Multi-Currency Invoicing & Logistics Consolidator\n\nRead our blog to get the full breakdown of how to use these new systems to scale your business." }
  ],
  simple: [
    { id: '1', type: 'text', text: "Important Account Update\n\nHello,\n\nThis is a notification to confirm that your Gmail account has been securely authenticated with Nexus CRM.\n\nYou can now send high-converting visual emails directly using the Campaign Composer Studio. If you did not authorize this setup, please contact administrator immediately.\n\nBest regards,\nThe Nexus Team" }
  ]
};

// Cross-client safe responsive HTML Email Compiler
function compileEmailHtml(blocks, subject, preheader = '') {
  let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 0; }
    table { border-collapse: collapse; }
    .email-container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; }
  </style>
</head>
<body style="background-color: #f8fafc; padding: 20px 10px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  ${preheader ? `<span style="display:none !important; visibility:hidden; opacity:0; color:transparent; height:0; width:0; font-size: 0px; max-height:0px; max-width:0px; overflow:hidden;">${preheader}</span>` : ''}
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc;">
    <tr>
      <td align="center">
        <table class="email-container" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
  `;

  blocks.forEach(block => {
    switch (block.type) {
      case 'header':
        html += `
          <!-- Header -->
          <tr>
            <td align="center" style="background-color: ${block.bgColor || '#4f46e5'}; padding: 32px 24px; color: ${block.textColor || '#ffffff'};">
              <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; line-height: 1.2;">${block.text}</h1>
            </td>
          </tr>
        `;
        break;
      case 'title':
        html += `
          <!-- Title -->
          <tr>
            <td style="padding: 24px 30px 8px 30px;" align="${block.align || 'left'}">
              <h2 style="margin: 0; font-size: 20px; color: #0f172a; font-weight: 700; line-height: 1.3; letter-spacing: -0.3px;">${block.text}</h2>
            </td>
          </tr>
        `;
        break;
      case 'text':
        html += `
          <!-- Text -->
          <tr>
            <td style="padding: 8px 30px; font-size: 15px; line-height: 1.6; color: #334155;">
              <p style="margin: 0; white-space: pre-line;">${block.text}</p>
            </td>
          </tr>
        `;
        break;
      case 'button':
        html += `
          <!-- Button -->
          <tr>
            <td style="padding: 18px 30px;" align="${block.align || 'center'}">
              <table border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" style="border-radius: 6px; background-color: ${block.bgColor || '#4f46e5'};">
                    <a href="${block.url || '#'}" target="_blank" style="display: inline-block; padding: 12px 24px; font-size: 15px; font-weight: 600; color: ${block.textColor || '#ffffff'}; text-decoration: none; border-radius: 6px;">${block.text}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        `;
        break;
      case 'divider':
        html += `
          <!-- Divider -->
          <tr>
            <td style="padding: 16px 30px;">
              <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 0;">
            </td>
          </tr>
        `;
        break;
      case 'footer':
        html += `
          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 24px 30px; border-top: 1px solid #f1f5f9; text-align: center; font-size: 12px; color: #64748b; line-height: 1.5;">
              <p style="margin: 0;">${block.text}</p>
            </td>
          </tr>
        `;
        break;
      default:
        break;
    }
  });

  html += `
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  return html;
}

export function EmailMarketing({ onSend }) {
  const [activeTab, setActiveTab] = useState('send'); // 'send' or 'settings'
  const [isConnected, setIsConnected] = useState(false);
  const [connectedEmail, setConnectedEmail] = useState('');
  const [connectionType, setConnectionType] = useState(''); // 'oauth' or 'direct'
  
  // Connection choice
  const [setupMethod, setSetupMethod] = useState('direct'); // 'direct' or 'oauth'

  // Direct Settings Form
  const [directEmail, setDirectEmail] = useState(() => localStorage.getItem('gmail-direct-email') || '');
  const [directPassword, setDirectPassword] = useState(() => localStorage.getItem('gmail-direct-password') || '');
  const [isConnectingDirect, setIsConnectingDirect] = useState(false);

  // OAuth Settings Form
  const [clientId, setClientId] = useState(() => localStorage.getItem('gmail-oauth-client-id') || '');
  const [clientSecret, setClientSecret] = useState(() => localStorage.getItem('gmail-oauth-client-secret') || '');
  const [isConnectingOAuth, setIsConnectingOAuth] = useState(false);

  // Composer / Studio Form State
  const [subject, setSubject] = useState('My Marketing Campaign');
  const [preheader, setPreheader] = useState('Check out this update...');
  const [blocks, setBlocks] = useState(templatePresets.promo);
  const [sheetUrl, setSheetUrl] = useState('');
  const [contacts, setContacts] = useState([]);
  const [isLoadingSheet, setIsLoadingSheet] = useState(false);
  const [showContactsPreview, setShowContactsPreview] = useState(true);
  const [isSending, setIsSending] = useState(false);

  // History State
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [selectedCampaignForModal, setSelectedCampaignForModal] = useState(null);

  // Studio UI Control State
  const [deviceMode, setDeviceMode] = useState('desktop'); // 'desktop' or 'mobile'
  const [expandedBlockId, setExpandedBlockId] = useState('1'); // ID of expanded block for editing
  const [statusMessage, setStatusMessage] = useState(null);

  // Save values locally for convenience
  useEffect(() => {
    localStorage.setItem('gmail-direct-email', directEmail);
  }, [directEmail]);

  useEffect(() => {
    localStorage.setItem('gmail-direct-password', directPassword);
  }, [directPassword]);

  useEffect(() => {
    localStorage.setItem('gmail-oauth-client-id', clientId);
  }, [clientId]);

  useEffect(() => {
    localStorage.setItem('gmail-oauth-client-secret', clientSecret);
  }, [clientSecret]);

  // Load status
  useEffect(() => {
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/auth/google/status');
      const data = await res.json();
      if (data.connected) {
        setIsConnected(true);
        setConnectedEmail(data.email);
        setConnectionType(data.type);
      } else {
        setIsConnected(false);
        setConnectedEmail('');
        setConnectionType('');
      }
    } catch (error) {
      console.error('Error checking connection:', error);
    }
  };

  // OAuth callback receiver
  useEffect(() => {
    const handleOAuthMessage = (event) => {
      if (event.data && event.data.type === 'GMAIL_AUTH_SUCCESS') {
        setIsConnected(true);
        setConnectedEmail(event.data.email);
        setConnectionType('oauth');
        setStatusMessage({
          type: 'success',
          text: `Gmail OAuth successfully authenticated: ${event.data.email}`
        });
        setActiveTab('send');
      }
    };
    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, []);

  const handleTemplateChange = (presetName) => {
    setBlocks(JSON.parse(JSON.stringify(templatePresets[presetName])));
    setStatusMessage(null);
  };

  const handleConnectDirect = async (e) => {
    e.preventDefault();
    if (!directEmail || !directPassword) {
      setStatusMessage({ type: 'error', text: 'Gmail Address and Google App Password are required.' });
      return;
    }
    setIsConnectingDirect(true);
    setStatusMessage(null);

    try {
      const res = await fetch('http://localhost:3001/api/auth/gmail-direct/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: directEmail, appPassword: directPassword })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsConnected(true);
        setConnectedEmail(data.email);
        setConnectionType('direct');
        setStatusMessage({
          type: 'success',
          text: `Successfully connected Gmail account directly: ${data.email}`
        });
        setActiveTab('send');
      } else {
        throw new Error(data.error || 'Connection failed.');
      }
    } catch (error) {
      setStatusMessage({ type: 'error', text: error.message });
    } finally {
      setIsConnectingDirect(false);
    }
  };

  const handleConnectOAuth = async (e) => {
    e.preventDefault();
    if (!clientId || !clientSecret) {
      setStatusMessage({ type: 'error', text: 'Client ID and Client Secret are required.' });
      return;
    }
    setIsConnectingOAuth(true);
    setStatusMessage(null);

    try {
      const res = await fetch('http://localhost:3001/api/auth/google/url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, clientSecret })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      if (data.url) {
        const width = 600, height = 650;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;
        window.open(
          data.url,
          'Connect Gmail',
          `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes,scrollbars=yes`
        );
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: `Failed to initiate OAuth: ${err.message}` });
    } finally {
      setIsConnectingOAuth(false);
    }
  };

  const handleDisconnectGmail = async () => {
    if (!confirm('Are you sure you want to disconnect Gmail?')) return;
    try {
      const res = await fetch('http://localhost:3001/api/auth/google/disconnect', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setIsConnected(false);
        setConnectedEmail('');
        setConnectionType('');
        setStatusMessage({ type: 'info', text: 'Gmail account disconnected.' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: `Disconnect failed: ${err.message}` });
    }
  };

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab]);

  const fetchHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const res = await fetch('http://localhost:3001/api/campaigns/history');
      const data = await res.json();
      if (res.ok && data.success) {
        setHistory(data.history);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm('Are you sure you want to clear all campaign history?')) return;
    try {
      const res = await fetch('http://localhost:3001/api/campaigns/history/clear', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setHistory([]);
        setStatusMessage({ type: 'success', text: 'Campaign history cleared successfully.' });
      }
    } catch (error) {
      console.error('Error clearing history:', error);
      setStatusMessage({ type: 'error', text: 'Failed to clear history.' });
    }
  };

  const addBlock = (type) => {
    const id = Date.now().toString();
    let newBlock = { id, type: 'text', text: 'Click here to write message body content...' };
    setBlocks([...blocks, newBlock]);
    setExpandedBlockId(id);
  };

  const updateBlockProperty = (id, prop, value) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, [prop]: value } : b));
  };

  const deleteBlock = (id) => {
    setBlocks(blocks.filter(b => b.id !== id));
    if (expandedBlockId === id) setExpandedBlockId(null);
  };

  const moveBlock = (index, direction) => {
    const list = [...blocks];
    if (direction === 'up' && index > 0) {
      [list[index], list[index - 1]] = [list[index - 1], list[index]];
    } else if (direction === 'down' && index < list.length - 1) {
      [list[index], list[index + 1]] = [list[index + 1], list[index]];
    }
    setBlocks(list);
  };

  const handleLoadContacts = async () => {
    if (!sheetUrl) {
      setStatusMessage({ type: 'error', text: 'Please enter a Google Sheet URL or a comma-separated list of emails.' });
      return;
    }

    const trimmedInput = sheetUrl.trim();
    const isUrl = trimmedInput.startsWith('http://') || trimmedInput.startsWith('https://');

    if (!isUrl) {
      // Manual list of emails fallback
      const emails = trimmedInput.split(',').map(e => e.trim()).filter(e => e.length > 0);
      const parsedContacts = emails.map(email => ({
        name: 'Customer',
        email: email
      }));

      if (parsedContacts.length === 0) {
        setStatusMessage({ type: 'error', text: 'No valid email addresses found.' });
        return;
      }

      setContacts(parsedContacts);
      setStatusMessage({
        type: 'success',
        text: `Loaded ${parsedContacts.length} manual contact(s) successfully.`
      });
      return;
    }

    setIsLoadingSheet(true);
    setStatusMessage(null);

    try {
      const res = await fetch('http://localhost:3001/api/sheets/load', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sheetUrl: trimmedInput })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setContacts(data.contacts);
        setStatusMessage({
          type: 'success',
          text: `Successfully loaded ${data.count} contact(s) from Google Sheet.`
        });
      } else {
        throw new Error(data.error || 'Failed to load contacts.');
      }
    } catch (error) {
      setStatusMessage({ type: 'error', text: error.message });
    } finally {
      setIsLoadingSheet(false);
    }
  };

  const handleSendMail = async (e) => {
    e.preventDefault();
    if (!subject) {
      setStatusMessage({ type: 'error', text: 'Email Subject is required.' });
      return;
    }
    if (contacts.length === 0) {
      setStatusMessage({ type: 'error', text: 'Please load contacts first using a Google Sheet URL or email list.' });
      return;
    }
    setIsSending(true);
    setStatusMessage(null);

    const emailHtml = compileEmailHtml(blocks, subject, preheader);
    const endpoint = connectionType === 'direct'
      ? 'http://localhost:3001/api/send-email/gmail-direct'
      : 'http://localhost:3001/api/send-email/gmail';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaign: {
            subject,
            content: emailHtml,
            contacts: contacts
          }
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage({
          type: 'success',
          text: `Campaign successfully sent to ${contacts.length} recipient(s)!`
        });
        
        if (onSend) onSend(contacts.length);
      } else {
        throw new Error(data.error || 'Failed to send campaign.');
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: `Sending failed: ${err.message}` });
    } finally {
      setIsSending(false);
    }
  };

  const previewHtml = compileEmailHtml(blocks, subject, preheader);

  return (
    <div className="animate-fade-in">
      {/* Top Header */}
      <div className="mb-6" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: '700' }}>Email Marketing Studio</h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)' }}>Build templates and dispatch campaigns directly from your Gmail account.</p>
        </div>

        {/* Gmail Status Indicator */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {isConnected ? (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: '20px',
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              fontSize: '0.825rem',
              color: 'var(--success)',
              fontWeight: '500'
            }}>
              <span className="pulse-dot" style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: 'var(--success)',
                boxShadow: '0 0 8px var(--success)',
                animation: 'pulse 1.5s infinite'
              }} />
              Connected: {connectedEmail} ({connectionType === 'direct' ? 'Direct App Pass' : 'Google OAuth2'})
            </div>
          ) : (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: '20px',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              fontSize: '0.825rem',
              color: 'var(--danger)',
              fontWeight: '500'
            }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--danger)' }} />
              Gmail Not Connected
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '1.5rem',
        gap: '24px'
      }}>
        <button
          onClick={() => setActiveTab('send')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'send' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'send' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: activeTab === 'send' ? '600' : '400',
            padding: '12px 4px',
            borderRadius: 0,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Mail size={16} />
          Composer Studio
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'settings' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'settings' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: activeTab === 'settings' ? '600' : '400',
            padding: '12px 4px',
            borderRadius: 0,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Settings size={16} />
          Connection Setup
        </button>
        <button
          onClick={() => setActiveTab('history')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'history' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'history' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: activeTab === 'history' ? '600' : '400',
            padding: '12px 4px',
            borderRadius: 0,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Globe size={16} />
          Campaign History
        </button>
      </div>

      {/* Status Messages */}
      {statusMessage && (
        <div style={{
          padding: '12px 16px',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          fontSize: '0.9rem',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          backgroundColor: 
            statusMessage.type === 'success' ? 'rgba(16, 185, 129, 0.08)' :
            statusMessage.type === 'error' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(79, 70, 229, 0.08)',
          border: `1px solid ${
            statusMessage.type === 'success' ? 'rgba(16, 185, 129, 0.2)' :
            statusMessage.type === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(79, 70, 229, 0.2)'
          }`,
          color: 
            statusMessage.type === 'success' ? 'var(--success)' :
            statusMessage.type === 'error' ? 'var(--danger)' : 'var(--primary)'
        }}>
          {statusMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <div>{statusMessage.text}</div>
        </div>
      )}

      {/* Tab: Studio Composer */}
      {activeTab === 'send' && (
        <div>
          {!isConnected ? (
            <div className="glass-panel" style={{
              textAlign: 'center',
              padding: '4rem 2rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1.25rem'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'rgba(79, 70, 229, 0.08)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Key size={26} />
              </div>
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Gmail Account Required</h3>
              <p style={{ maxWidth: '440px', margin: '0 auto', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Add your Gmail address directly or configure OAuth2 in the Setup tab to unlock the Composer Studio.
              </p>
              <button 
                className="btn-primary" 
                onClick={() => setActiveTab('settings')}
              >
                Go to Connection Setup
              </button>
            </div>
          ) : (
            /* Composer Workspace Split Grid */
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1.25fr 1fr',
              gap: '30px',
              alignItems: 'start'
            }}>
              
              {/* Left Column: Visual Editor Controls */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Section 1: Template and Metadata */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label style={{ fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>
                      Select Template Preset
                    </label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button 
                        type="button" 
                        className="btn-secondary" 
                        onClick={() => handleTemplateChange('promo')}
                        style={{ flex: 1, gap: '6px', fontSize: '0.85rem', padding: '10px' }}
                      >
                        <Layout size={14} /> Promotion
                      </button>
                      <button 
                        type="button" 
                        className="btn-secondary" 
                        onClick={() => handleTemplateChange('newsletter')}
                        style={{ flex: 1, gap: '6px', fontSize: '0.85rem', padding: '10px' }}
                      >
                        <Mail size={14} /> Newsletter
                      </button>
                      <button 
                        type="button" 
                        className="btn-secondary" 
                        onClick={() => handleTemplateChange('simple')}
                        style={{ flex: 1, gap: '6px', fontSize: '0.85rem', padding: '10px' }}
                      >
                        <Globe size={14} /> Standard Text
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div>
                      <label style={{ fontWeight: '500', marginBottom: '4px', fontSize: '0.85rem', display: 'block' }}>Email Subject</label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="e.g., Summer Discount Campaign"
                        required
                        style={{ padding: '8px 12px', fontSize: '0.9rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontWeight: '500', marginBottom: '4px', fontSize: '0.85rem', display: 'block' }}>Preheader Text</label>
                      <input
                        type="text"
                        value={preheader}
                        onChange={(e) => setPreheader(e.target.value)}
                        placeholder="Visible snippet text in inbox"
                        style={{ padding: '8px 12px', fontSize: '0.9rem' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Visual Content Blocks Stack */}
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '600', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>Email Content Blocks</span>
                    <span style={{ fontSize: '0.8rem', background: 'rgba(0,0,0,0.05)', padding: '2px 8px', borderRadius: '10px', fontWeight: 'normal' }}>
                      {blocks.length} elements
                    </span>
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                    {blocks.map((block, index) => {
                      const isExpanded = expandedBlockId === block.id;
                      return (
                        <div 
                          key={block.id} 
                          className="glass-panel" 
                          style={{ 
                            padding: '10px 15px', 
                            borderLeft: isExpanded ? '3px solid var(--primary)' : '1px solid var(--border-color)',
                            backgroundColor: isExpanded ? 'rgba(79, 70, 229, 0.01)' : 'var(--card-bg)'
                          }}
                        >
                          {/* Accordion Block Header */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div 
                              onClick={() => setExpandedBlockId(isExpanded ? null : block.id)}
                              style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', flex: 1 }}
                            >
                              {isExpanded ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
                              <span style={{ 
                                textTransform: 'uppercase', 
                                fontSize: '0.75rem', 
                                fontWeight: '700', 
                                color: isExpanded ? 'var(--primary)' : 'var(--text-muted)',
                                letterSpacing: '0.05em'
                              }}>
                                {block.type} Block
                              </span>
                              <span style={{ 
                                fontSize: '0.85rem', 
                                color: 'var(--text-main)', 
                                whiteSpace: 'nowrap', 
                                overflow: 'hidden', 
                                textOverflow: 'ellipsis',
                                maxWidth: '180px'
                              }}>
                                {block.text ? `- "${block.text}"` : block.type === 'divider' ? '- (line)' : ''}
                              </span>
                            </div>

                            {/* Block Action Buttons */}
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <button 
                                type="button" 
                                className="btn-icon" 
                                onClick={() => moveBlock(index, 'up')}
                                disabled={index === 0}
                                style={{ padding: '4px' }}
                                title="Move Up"
                              >
                                <ArrowUp size={14} />
                              </button>
                              <button 
                                type="button" 
                                className="btn-icon" 
                                onClick={() => moveBlock(index, 'down')}
                                disabled={index === blocks.length - 1}
                                style={{ padding: '4px' }}
                                title="Move Down"
                              >
                                <ArrowDown size={14} />
                              </button>
                              <button 
                                type="button" 
                                className="btn-icon" 
                                onClick={() => deleteBlock(block.id)}
                                style={{ padding: '4px', color: 'var(--danger)' }}
                                title="Delete Block"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>

                          {/* Accordion Block Expanded Settings */}
                          {isExpanded && (
                            <div style={{ marginTop: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                              {block.type !== 'divider' && (
                                <div style={{ marginBottom: '10px' }}>
                                  <label style={{ fontSize: '0.8rem', fontWeight: '500', display: 'block', marginBottom: '4px' }}>
                                    {block.type === 'button' ? 'Button Label' : 'Content Text'}
                                  </label>
                                  {block.type === 'text' || block.type === 'footer' ? (
                                    <textarea
                                      rows={3}
                                      value={block.text || ''}
                                      onChange={(e) => updateBlockProperty(block.id, 'text', e.target.value)}
                                      style={{ width: '100%', fontSize: '0.85rem', padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--input-bg)', color: 'var(--text-main)', outline: 'none' }}
                                    />
                                  ) : (
                                    <input
                                      type="text"
                                      value={block.text || ''}
                                      onChange={(e) => updateBlockProperty(block.id, 'text', e.target.value)}
                                      style={{ fontSize: '0.85rem', padding: '6px 10px' }}
                                    />
                                  )}
                                </div>
                              )}

                              {/* Button block settings */}
                              {block.type === 'button' && (
                                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                                  <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '2px' }}>Button Link URL</label>
                                    <input
                                      type="text"
                                      value={block.url || ''}
                                      onChange={(e) => updateBlockProperty(block.id, 'url', e.target.value)}
                                      placeholder="https://..."
                                      style={{ fontSize: '0.85rem', padding: '6px 10px' }}
                                    />
                                  </div>
                                  <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '2px' }}>BG Color</label>
                                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                      <input
                                        type="color"
                                        value={block.bgColor || '#4f46e5'}
                                        onChange={(e) => updateBlockProperty(block.id, 'bgColor', e.target.value)}
                                        style={{ width: '28px', height: '28px', padding: 0, border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                                      />
                                      <span style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>{block.bgColor || '#4f46e5'}</span>
                                    </div>
                                  </div>
                                  <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '2px' }}>Alignment</label>
                                    <select
                                      value={block.align || 'center'}
                                      onChange={(e) => updateBlockProperty(block.id, 'align', e.target.value)}
                                      style={{ fontSize: '0.85rem', padding: '6px' }}
                                    >
                                      <option value="left">Left</option>
                                      <option value="center">Center</option>
                                      <option value="right">Right</option>
                                    </select>
                                  </div>
                                </div>
                              )}

                              {/* Header block settings */}
                              {block.type === 'header' && (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                                  <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '2px' }}>Header Background</label>
                                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                      <input
                                        type="color"
                                        value={block.bgColor || '#4f46e5'}
                                        onChange={(e) => updateBlockProperty(block.id, 'bgColor', e.target.value)}
                                        style={{ width: '28px', height: '28px', padding: 0, border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                                      />
                                      <span style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>{block.bgColor || '#4f46e5'}</span>
                                    </div>
                                  </div>
                                  <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '2px' }}>Header Text Color</label>
                                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                      <input
                                        type="color"
                                        value={block.textColor || '#ffffff'}
                                        onChange={(e) => updateBlockProperty(block.id, 'textColor', e.target.value)}
                                        style={{ width: '28px', height: '28px', padding: 0, border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                                      />
                                      <span style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>{block.textColor || '#ffffff'}</span>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Title block alignment settings */}
                              {block.type === 'title' && (
                                <div style={{ marginBottom: '10px' }}>
                                  <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '2px' }}>Title Alignment</label>
                                  <select
                                    value={block.align || 'left'}
                                    onChange={(e) => updateBlockProperty(block.id, 'align', e.target.value)}
                                    style={{ fontSize: '0.85rem', padding: '6px', width: '120px' }}
                                  >
                                    <option value="left">Left</option>
                                    <option value="center">Center</option>
                                    <option value="right">Right</option>
                                  </select>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Add Block Selector Grid */}
                  <div style={{ 
                    border: '1px dashed var(--border-color)', 
                    borderRadius: 'var(--radius-lg)', 
                    padding: '1.25rem',
                    backgroundColor: 'rgba(0,0,0,0.01)',
                    textAlign: 'center'
                  }}>
                    <p style={{ margin: '0 0 10px 0', fontSize: '0.8rem', fontWeight: '500', color: 'var(--text-muted)' }}>
                      Insert Content Elements
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                      <button type="button" className="btn-secondary" onClick={() => addBlock('text')} style={{ padding: '6px 12px', fontSize: '0.75rem', gap: '4px' }}>
                        <Plus size={12} /> Paragraph
                      </button>
                    </div>
                  </div>
                </div>

                {/* Section 3: Delivery Controls */}
                <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(79, 70, 229, 0.02)', border: '1px solid rgba(79, 70, 229, 0.1)' }}>
                  <h4 style={{ margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem' }}>
                    <Globe size={16} style={{ color: 'var(--primary)' }} /> Campaign Dispatch Settings
                  </h4>
                  <p style={{ fontSize: '0.825rem', margin: '0 0 12px 0', color: 'var(--text-muted)' }}>
                    Paste a shared Google Sheet URL (Anyone with the link can view) or a comma-separated list of emails.
                  </p>
                  
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <input 
                        type="text" 
                        value={sheetUrl} 
                        onChange={(e) => setSheetUrl(e.target.value)} 
                        placeholder="Google Sheet URL or email list..." 
                        style={{ fontSize: '0.9rem', padding: '10px 12px' }}
                      />
                    </div>
                    <button 
                      type="button" 
                      className="btn-secondary" 
                      onClick={handleLoadContacts} 
                      disabled={isLoadingSheet || !sheetUrl}
                      style={{ padding: '10px 16px', fontSize: '0.9rem', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      {isLoadingSheet ? <RefreshCw className="animate-spin" size={14} /> : <RefreshCw size={14} />}
                      Load Contacts
                    </button>
                  </div>

                  {/* Informative Helper Tip */}
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'flex-start', 
                    gap: '8px', 
                    padding: '10px 12px', 
                    background: 'rgba(79, 70, 229, 0.04)', 
                    border: '1px solid rgba(79, 70, 229, 0.08)', 
                    borderRadius: 'var(--radius-md)', 
                    marginBottom: '1rem',
                    fontSize: '0.8rem',
                    color: 'var(--text-muted)'
                  }}>
                    <HelpCircle size={14} style={{ color: 'var(--primary)', marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      Personalization Tip: Add <strong>{"{{name}}"}</strong> to any heading or text block. It will be replaced with each contact's name automatically.
                    </div>
                  </div>

                  {/* Collapsible Contacts Preview */}
                  {contacts.length > 0 && (
                    <div style={{ 
                      border: '1px solid var(--border-color)', 
                      borderRadius: 'var(--radius-md)', 
                      overflow: 'hidden', 
                      marginBottom: '1.25rem',
                      backgroundColor: 'var(--card-bg)'
                    }}>
                      <div 
                        onClick={() => setShowContactsPreview(!showContactsPreview)}
                        style={{ 
                          padding: '10px 14px', 
                          background: 'rgba(0,0,0,0.02)', 
                          borderBottom: showContactsPreview ? '1px solid var(--border-color)' : 'none',
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          cursor: 'pointer',
                          userSelect: 'none'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ 
                            fontSize: '0.75rem', 
                            background: 'var(--primary)', 
                            color: '#ffffff', 
                            padding: '2px 8px', 
                            borderRadius: '12px', 
                            fontWeight: '600' 
                          }}>
                            {contacts.length}
                          </span>
                          <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-main)' }}>
                            Loaded Contacts
                          </span>
                        </div>
                        {showContactsPreview ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
                      </div>

                      {showContactsPreview && (
                        <div style={{ 
                          maxHeight: '180px', 
                          overflowY: 'auto',
                          fontSize: '0.8rem'
                        }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                              <tr style={{ background: 'rgba(0,0,0,0.01)' }}>
                                <th style={{ padding: '8px 12px', fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)' }}>Name</th>
                                <th style={{ padding: '8px 12px', fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)' }}>Email</th>
                              </tr>
                            </thead>
                            <tbody>
                              {contacts.map((contact, idx) => (
                                <tr key={idx} style={{ borderBottom: idx < contacts.length - 1 ? '1px solid rgba(0,0,0,0.03)' : 'none' }}>
                                  <td style={{ padding: '8px 12px', color: 'var(--text-main)' }}>{contact.name}</td>
                                  <td style={{ padding: '8px 12px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{contact.email}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  <button 
                    type="button" 
                    className="btn-primary" 
                    onClick={handleSendMail} 
                    disabled={isSending || contacts.length === 0} 
                    style={{ width: '100%', padding: '12px' }}
                  >
                    {isSending ? (
                      <><RefreshCw className="animate-spin" size={16} /> Dispatching...</>
                    ) : (
                      <><Send size={16} /> Send Campaign Email ({contacts.length} Recipients)</>
                    )}
                  </button>
                </div>
              </div>

              {/* Right Column: Live View Device Preview */}
              <div style={{ position: 'sticky', top: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-main)' }}>Live View Simulator</span>
                  <div style={{ display: 'flex', background: 'rgba(0,0,0,0.05)', borderRadius: '8px', padding: '3px' }}>
                    <button
                      type="button"
                      onClick={() => setDeviceMode('desktop')}
                      style={{
                        padding: '6px 12px',
                        background: deviceMode === 'desktop' ? '#ffffff' : 'none',
                        color: deviceMode === 'desktop' ? 'var(--primary)' : 'var(--text-muted)',
                        borderRadius: '6px',
                        border: 'none',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        boxShadow: deviceMode === 'desktop' ? 'var(--shadow-sm)' : 'none'
                      }}
                    >
                      <Monitor size={12} /> Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeviceMode('mobile')}
                      style={{
                        padding: '6px 12px',
                        background: deviceMode === 'mobile' ? '#ffffff' : 'none',
                        color: deviceMode === 'mobile' ? 'var(--primary)' : 'var(--text-muted)',
                        borderRadius: '6px',
                        border: 'none',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        boxShadow: deviceMode === 'mobile' ? 'var(--shadow-sm)' : 'none'
                      }}
                    >
                      <Smartphone size={12} /> Mobile
                    </button>
                  </div>
                </div>

                {deviceMode === 'mobile' ? (
                  <div style={{
                    width: '320px',
                    height: '568px',
                    border: '12px solid #0f172a',
                    borderRadius: '36px',
                    background: '#ffffff',
                    boxShadow: 'var(--shadow-lg)',
                    overflow: 'hidden',
                    position: 'relative',
                    margin: '0 auto'
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: '110px',
                      height: '18px',
                      background: '#0f172a',
                      borderBottomLeftRadius: '10px',
                      borderBottomRightRadius: '10px',
                      zIndex: 10
                    }} />
                    <div style={{ height: '18px', background: '#ffffff' }} />
                    <iframe srcDoc={previewHtml} title="Mobile View" style={{ width: '100%', height: '538px', border: 'none' }} />
                  </div>
                ) : (
                  <div style={{
                    background: '#f8fafc',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '10px',
                    boxShadow: 'var(--shadow-sm)',
                    width: '100%',
                    height: '568px',
                    display: 'flex'
                  }}>
                    <iframe srcDoc={previewHtml} title="Desktop View" style={{ width: '100%', height: '100%', border: 'none', background: '#ffffff', borderRadius: 'var(--radius-md)' }} />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Gmail Connection Setup */}
      {activeTab === 'settings' && (
        <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
          {isConnected ? (
            <div style={{ background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.15)', borderRadius: 'var(--radius-md)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={20} style={{ color: 'var(--success)' }} />
                <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-main)' }}>Linked Gmail Account</h4>
              </div>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Your workspace is authorized to dispatch campaigns using:
              </p>
              <div style={{ 
                background: 'rgba(0,0,0,0.02)', 
                padding: '10px 14px', 
                borderRadius: '6px',
                fontWeight: '600',
                fontFamily: 'monospace',
                fontSize: '0.95rem',
                border: '1px solid var(--border-color)',
                alignSelf: 'flex-start'
              }}>
                {connectedEmail} ({connectionType === 'direct' ? 'Direct App Pass' : 'Google OAuth2'})
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button onClick={handleDisconnectGmail} className="btn-danger" style={{ fontSize: '0.85rem' }}><Trash2 size={14} /> Revoke Connection</button>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', background: 'rgba(0,0,0,0.05)', padding: '4px', borderRadius: 'var(--radius-lg)' }}>
                  <button
                    type="button"
                    onClick={() => setSetupMethod('direct')}
                    style={{
                      padding: '8px 16px',
                      background: setupMethod === 'direct' ? '#ffffff' : 'none',
                      color: setupMethod === 'direct' ? 'var(--primary)' : 'var(--text-muted)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.9rem',
                      fontWeight: setupMethod === 'direct' ? '600' : '400',
                      boxShadow: setupMethod === 'direct' ? 'var(--shadow-sm)' : 'none',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <Lock size={14} /> Direct App Password (Easy)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSetupMethod('oauth')}
                    style={{
                      padding: '8px 16px',
                      background: setupMethod === 'oauth' ? '#ffffff' : 'none',
                      color: setupMethod === 'oauth' ? 'var(--primary)' : 'var(--text-muted)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.9rem',
                      fontWeight: setupMethod === 'oauth' ? '600' : '400',
                      boxShadow: setupMethod === 'oauth' ? 'var(--shadow-sm)' : 'none',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <Key size={14} /> Google OAuth2 Credentials
                  </button>
                </div>
              </div>

              {setupMethod === 'direct' && (
                <div>
                  <div style={{
                    background: 'rgba(79, 70, 229, 0.03)',
                    border: '1px solid rgba(79, 70, 229, 0.1)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.5rem',
                    marginBottom: '1.75rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                      <HelpCircle size={18} style={{ color: 'var(--primary)' }} />
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '600' }}>Quick App Password Guide</h4>
                    </div>
                    <ol style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '6px', lineHeight: '1.5' }}>
                      <li>Go to your **<a href="https://myaccount.google.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>Google Account settings</a>**.</li>
                      <li>Enable **2-Step Verification** (required by Google to generate App Passwords).</li>
                      <li>Search for **App Passwords** in the search bar.</li>
                      <li>Create a new App Password (e.g. name it "Nexus CRM").</li>
                      <li>Copy the generated 16-character code (e.g. `abcd efgh ijkl mnop`) and paste it below with your email. No Cloud project needed!</li>
                    </ol>
                  </div>

                  <form onSubmit={handleConnectDirect}>
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>Gmail Address</label>
                      <input
                        type="email"
                        value={directEmail}
                        onChange={(e) => setDirectEmail(e.target.value)}
                        placeholder="e.g. myaccount@gmail.com"
                        required
                      />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>Google App Password</label>
                      <input
                        type="password"
                        value={directPassword}
                        onChange={(e) => setDirectPassword(e.target.value)}
                        placeholder="16-character app password (e.g. abcd efgh ijkl mnop)..."
                        required
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="submit"
                        className="btn-primary"
                        disabled={isConnectingDirect}
                        style={{ minWidth: '180px' }}
                      >
                        {isConnectingDirect ? (
                          <>
                            <RefreshCw className="animate-spin" size={16} />
                            Verifying...
                          </>
                        ) : (
                          <>
                            <Lock size={16} />
                            Link Gmail Account
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {setupMethod === 'oauth' && (
                <div>
                  <div style={{
                    background: 'rgba(79, 70, 229, 0.03)',
                    border: '1px solid rgba(79, 70, 229, 0.1)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.5rem',
                    marginBottom: '1.75rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                      <HelpCircle size={18} style={{ color: 'var(--primary)' }} />
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '600' }}>Google OAuth2 Setup Guide</h4>
                    </div>
                    <ol style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '6px', lineHeight: '1.5' }}>
                      <li>Go to **<a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>Google Cloud Console</a>**.</li>
                      <li>Enable the **Gmail API** in your project's API Library.</li>
                      <li>Configure the **OAuth Consent Screen** and add your address as a **Test User**.</li>
                      <li>Create an **OAuth Client ID** for a **Web Application**.</li>
                      <li>Set the **Authorized redirect URI** to:
                        <div style={{ display: 'inline-block', background: 'rgba(0,0,0,0.04)', padding: '2px 6px', fontFamily: 'monospace', borderRadius: '4px', fontSize: '0.8rem', marginLeft: '4px' }}>
                          http://localhost:3001/api/auth/google/callback
                        </div>
                      </li>
                      <li>Copy client credentials, paste them below, and click Connect.</li>
                    </ol>
                  </div>

                  <form onSubmit={handleConnectOAuth}>
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>Google Client ID</label>
                      <input
                        type="text"
                        value={clientId}
                        onChange={(e) => setClientId(e.target.value)}
                        placeholder="Paste your OAuth Client ID..."
                        required
                      />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>Google Client Secret</label>
                      <input
                        type="password"
                        value={clientSecret}
                        onChange={(e) => setClientSecret(e.target.value)}
                        placeholder="Paste your OAuth Client Secret..."
                        required
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="submit"
                        className="btn-primary"
                        disabled={isConnectingOAuth}
                        style={{ minWidth: '185px' }}
                      >
                        {isConnectingOAuth ? (
                          <>
                            <RefreshCw className="animate-spin" size={16} />
                            Initializing...
                          </>
                        ) : (
                          <>
                            <Key size={16} />
                            Connect Gmail Account
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab: Campaign History */}
      {activeTab === 'history' && (
        <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Campaign Dispatch History</h3>
            {history.length > 0 && (
              <button 
                type="button" 
                className="btn-danger" 
                onClick={handleClearHistory} 
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                <Trash2 size={14} /> Clear History
              </button>
            )}
          </div>

          {isLoadingHistory ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '3rem' }}>
              <RefreshCw className="animate-spin" size={24} style={{ color: 'var(--primary)' }} />
              <span style={{ marginLeft: '8px', color: 'var(--text-muted)' }}>Loading history...</span>
            </div>
          ) : history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              No marketing campaigns have been dispatched yet. Send your first campaign from the Composer Studio!
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                    <th style={{ padding: '12px' }}>Date / Time</th>
                    <th style={{ padding: '12px' }}>Subject</th>
                    <th style={{ padding: '12px' }}>Sender</th>
                    <th style={{ padding: '12px', textAlign: 'center' }}>Recipients</th>
                    <th style={{ padding: '12px', textAlign: 'center' }}>Connection</th>
                    <th style={{ padding: '12px', textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((record) => (
                    <tr key={record.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                      <td style={{ padding: '12px', color: 'var(--text-muted)' }}>
                        {new Date(record.timestamp).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td style={{ padding: '12px', fontWeight: '500', color: 'var(--text-main)' }}>{record.subject}</td>
                      <td style={{ padding: '12px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{record.sender}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => setSelectedCampaignForModal(record)}
                          style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '12px' }}
                        >
                          {record.recipientCount} Contact(s)
                        </button>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          background: record.connectionType === 'direct' ? 'rgba(79, 70, 229, 0.08)' : 'rgba(16, 185, 129, 0.08)',
                          color: record.connectionType === 'direct' ? 'var(--primary)' : 'var(--success)',
                          border: `1px solid ${record.connectionType === 'direct' ? 'rgba(79, 70, 229, 0.15)' : 'rgba(16, 185, 129, 0.15)'}`
                        }}>
                          {record.connectionType === 'direct' ? 'Direct SMTP' : 'Google OAuth2'}
                        </span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          background: 'rgba(16, 185, 129, 0.08)',
                          color: 'var(--success)',
                          border: '1px solid rgba(16, 185, 129, 0.15)'
                        }}>
                          Sent
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Recipients Detail Modal Overlay */}
      {selectedCampaignForModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div className="glass-panel animate-fade-in" style={{
            width: '90%',
            maxWidth: '500px',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '15px' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Recipients List</h3>
              <button 
                type="button" 
                className="btn-secondary" 
                onClick={() => setSelectedCampaignForModal(null)}
                style={{ padding: '4px 10px', fontSize: '0.85rem' }}
              >
                Close
              </button>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', fontSize: '0.85rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.01)' }}>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Name</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Email</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedCampaignForModal.recipients || []).map((recipient, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(0, 0, 0, 0.02)' }}>
                      <td style={{ padding: '8px', color: 'var(--text-main)' }}>{recipient.name}</td>
                      <td style={{ padding: '8px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{recipient.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Keyframes Animation Injection */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); }
          100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );

  function setSecretPassword(value) {
    setClientSecret(value);
  }
}
