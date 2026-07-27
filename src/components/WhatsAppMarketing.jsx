import { useState, useEffect } from 'react';
import { MessageCircle, Settings, Key, Send, CheckCircle2, AlertCircle, RefreshCw, Trash2, Power, Globe, HelpCircle, ArrowUp, ArrowDown, Plus, Layout, Smartphone, ChevronDown, ChevronUp, Lock } from 'lucide-react';

const templatePresets = {
  promo: [
    { id: '1', type: 'text', text: "Exclusive Summer Offer!\n\nGet 40% Off Everything This Week!\n\nOur highly anticipated summer sale is officially live! For the next 7 days, enjoy massive savings across our entire catalogue." }
  ],
  newsletter: [
    { id: '1', type: 'text', text: "Product Updates & Community News\n\nWelcome to our June update! This month we have launched several powerful tools designed to simplify your workflow:\n\n• Secure WhatsApp Cloud API Relay\n• Campaign Composer Studio with Chat Simulator\n• Multi-Currency Invoicing & Logistics Consolidator\n\nRead our blog to get the full breakdown of how to use these new systems to scale your business." }
  ],
  simple: [
    { id: '1', type: 'text', text: "Important Account Update\n\nHello,\n\nThis is a notification to confirm that your WhatsApp account has been securely authenticated with Nexus CRM.\n\nYou can now send direct messages using the Campaign Composer Studio. If you did not authorize this setup, please contact administrator immediately.\n\nBest regards,\nThe Nexus Team" }
  ]
};

function compileWhatsAppText(blocks) {
  return blocks.map(block => block.text).join('\n\n');
}

export function WhatsAppMarketing({ onSend }) {
  const [activeTab, setActiveTab] = useState('send'); // 'send' or 'settings'
  const [isConnected, setIsConnected] = useState(false);
  const [connectedPhone, setConnectedPhone] = useState('');
  const [providerType, setProviderType] = useState('Twilio');
  
  // Connection choice
  const [setupMethod, setSetupMethod] = useState('twilio'); // 'twilio' or 'meta'

  // Twilio Settings Form
  const [twilioPhone, setTwilioPhone] = useState(() => localStorage.getItem('whatsapp-twilio-phone') || '');
  const [twilioSid, setTwilioSid] = useState(() => localStorage.getItem('whatsapp-twilio-sid') || '');
  const [twilioToken, setTwilioToken] = useState(() => localStorage.getItem('whatsapp-twilio-token') || '');
  const [isConnectingTwilio, setIsConnectingTwilio] = useState(false);

  // Meta API Settings Form
  const [metaPhone, setMetaPhone] = useState(() => localStorage.getItem('whatsapp-meta-phone') || '');
  const [metaToken, setMetaToken] = useState(() => localStorage.getItem('whatsapp-meta-token') || '');
  const [isConnectingMeta, setIsConnectingMeta] = useState(false);

  // Composer / Studio Form State
  const [blocks, setBlocks] = useState(templatePresets.promo);
  const [sheetUrl, setSheetUrl] = useState('');
  const [contacts, setContacts] = useState([]);
  const [isLoadingSheet, setIsLoadingSheet] = useState(false);
  const [showContactsPreview, setShowContactsPreview] = useState(true);
  const [isSending, setIsSending] = useState(false);

  // Studio UI Control State
  const [expandedBlockId, setExpandedBlockId] = useState('1'); // ID of expanded block for editing
  const [statusMessage, setStatusMessage] = useState(null);

  // Save values locally for convenience
  useEffect(() => {
    localStorage.setItem('whatsapp-twilio-phone', twilioPhone);
  }, [twilioPhone]);

  useEffect(() => {
    localStorage.setItem('whatsapp-twilio-sid', twilioSid);
  }, [twilioSid]);

  useEffect(() => {
    localStorage.setItem('whatsapp-twilio-token', twilioToken);
  }, [twilioToken]);

  useEffect(() => {
    localStorage.setItem('whatsapp-meta-phone', metaPhone);
  }, [metaPhone]);

  useEffect(() => {
    localStorage.setItem('whatsapp-meta-token', metaToken);
  }, [metaToken]);

  // Load status
  useEffect(() => {
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/auth/whatsapp/status');
      const data = await res.json();
      if (data.connected) {
        setIsConnected(true);
        setConnectedPhone(data.phone);
        setProviderType(data.provider);
      } else {
        setIsConnected(false);
        setConnectedPhone('');
        setProviderType('');
      }
    } catch (error) {
      console.error('Error checking WhatsApp connection:', error);
    }
  };

  const handleTemplateChange = (presetName) => {
    setBlocks(JSON.parse(JSON.stringify(templatePresets[presetName])));
    setStatusMessage(null);
  };

  const handleConnectTwilio = async (e) => {
    e.preventDefault();
    if (!twilioPhone || !twilioSid || !twilioToken) {
      setStatusMessage({ type: 'error', text: 'Sender Phone, Account SID, and Auth Token are required.' });
      return;
    }
    setIsConnectingTwilio(true);
    setStatusMessage(null);

    try {
      const res = await fetch('http://localhost:3001/api/auth/whatsapp/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: twilioPhone, accountSid: twilioSid, authToken: twilioToken, provider: 'Twilio' })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsConnected(true);
        setConnectedPhone(data.phone);
        setProviderType('Twilio');
        setStatusMessage({
          type: 'success',
          text: `Successfully connected Twilio WhatsApp Sender: ${data.phone}`
        });
        setActiveTab('send');
      } else {
        throw new Error(data.error || 'Connection failed.');
      }
    } catch (error) {
      setStatusMessage({ type: 'error', text: error.message });
    } finally {
      setIsConnectingTwilio(false);
    }
  };

  const handleConnectMeta = async (e) => {
    e.preventDefault();
    if (!metaPhone || !metaToken) {
      setStatusMessage({ type: 'error', text: 'Sender Phone Number and Permanent Token are required.' });
      return;
    }
    setIsConnectingMeta(true);
    setStatusMessage(null);

    try {
      const res = await fetch('http://localhost:3001/api/auth/whatsapp/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: metaPhone, accountSid: 'meta-api', authToken: metaToken, provider: 'Meta Cloud API' })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsConnected(true);
        setConnectedPhone(data.phone);
        setProviderType('Meta Cloud API');
        setStatusMessage({
          type: 'success',
          text: `Successfully connected Meta WhatsApp Cloud API: ${data.phone}`
        });
        setActiveTab('send');
      } else {
        throw new Error(data.error || 'Connection failed.');
      }
    } catch (error) {
      setStatusMessage({ type: 'error', text: error.message });
    } finally {
      setIsConnectingMeta(false);
    }
  };

  const handleDisconnectWhatsApp = async () => {
    if (!confirm('Are you sure you want to disconnect WhatsApp API?')) return;
    try {
      const res = await fetch('http://localhost:3001/api/auth/whatsapp/disconnect', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setIsConnected(false);
        setConnectedPhone('');
        setProviderType('');
        setStatusMessage({ type: 'info', text: 'WhatsApp connection revoked.' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: `Disconnect failed: ${err.message}` });
    }
  };

  const addBlock = () => {
    const id = Date.now().toString();
    const newBlock = { id, type: 'text', text: 'Click here to write message body content...' };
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
      setStatusMessage({ type: 'error', text: 'Please enter a Google Sheet URL or a comma-separated list of phone numbers.' });
      return;
    }

    const trimmedInput = sheetUrl.trim();
    const isUrl = trimmedInput.startsWith('http://') || trimmedInput.startsWith('https://');

    if (!isUrl) {
      // Manual list of phones fallback
      const phones = trimmedInput.split(',').map(e => e.trim()).filter(e => e.length > 0);
      const parsedContacts = phones.map(phone => ({
        name: 'Customer',
        phone: phone
      }));

      if (parsedContacts.length === 0) {
        setStatusMessage({ type: 'error', text: 'No valid phone numbers found.' });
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
    if (contacts.length === 0) {
      setStatusMessage({ type: 'error', text: 'Please load contacts first using a Google Sheet URL or phone list.' });
      return;
    }
    setIsSending(true);
    setStatusMessage(null);

    const messageText = compileWhatsAppText(blocks);

    try {
      const res = await fetch('http://localhost:3001/api/send-whatsapp/direct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaign: {
            content: messageText,
            contacts: contacts
          }
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage({
          type: 'success',
          text: `WhatsApp broadcast successfully sent to ${contacts.length} recipient(s)!`
        });
        
        if (onSend) onSend(contacts.length);
      } else {
        throw new Error(data.error || 'Failed to send WhatsApp broadcast.');
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: `Sending failed: ${err.message}` });
    } finally {
      setIsSending(false);
    }
  };

  const previewText = compileWhatsAppText(blocks);

  return (
    <div className="animate-fade-in">
      {/* Top Header */}
      <div className="mb-6" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: '700' }}>WhatsApp Marketing Studio</h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)' }}>Build message templates and dispatch campaigns directly using Twilio or Meta APIs.</p>
        </div>

        {/* Status Indicator */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {isConnected ? (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: '20px',
              background: 'rgba(34, 197, 94, 0.08)',
              border: '1px solid rgba(34, 197, 94, 0.2)',
              fontSize: '0.825rem',
              color: '#22c55e',
              fontWeight: '500'
            }}>
              <span className="pulse-dot" style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: '#22c55e',
                boxShadow: '0 0 8px #22c55e',
                animation: 'pulse 1.5s infinite'
              }} />
              Connected: {connectedPhone} ({providerType})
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
              WhatsApp Not Connected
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
            borderBottom: activeTab === 'send' ? '2px solid #22c55e' : '2px solid transparent',
            color: activeTab === 'send' ? '#22c55e' : 'var(--text-muted)',
            fontWeight: activeTab === 'send' ? '600' : '400',
            padding: '12px 4px',
            borderRadius: 0,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <MessageCircle size={16} />
          Composer Studio
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'settings' ? '2px solid #22c55e' : '2px solid transparent',
            color: activeTab === 'settings' ? '#22c55e' : 'var(--text-muted)',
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
            statusMessage.type === 'success' ? 'rgba(34, 197, 94, 0.08)' :
            statusMessage.type === 'error' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(34, 197, 94, 0.08)',
          border: `1px solid ${
            statusMessage.type === 'success' ? 'rgba(34, 197, 94, 0.2)' :
            statusMessage.type === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)'
          }`,
          color: 
            statusMessage.type === 'success' ? '#22c55e' :
            statusMessage.type === 'error' ? 'var(--danger)' : '#22c55e'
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
                background: 'rgba(34, 197, 94, 0.08)',
                color: '#22c55e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Key size={26} />
              </div>
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>WhatsApp Connection Required</h3>
              <p style={{ maxWidth: '440px', margin: '0 auto', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Configure your Twilio Account SID or Meta WhatsApp Credentials in the Setup tab to unlock the Composer Studio.
              </p>
              <button 
                className="btn-primary" 
                onClick={() => setActiveTab('settings')}
                style={{ background: '#22c55e' }}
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
                  <div style={{ marginBottom: '0.25rem' }}>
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
                        <MessageCircle size={14} /> Newsletter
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
                </div>

                {/* Section 2: Visual Content Blocks Stack */}
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '600', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>Message Text Paragraphs</span>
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
                            borderLeft: isExpanded ? '3px solid #22c55e' : '1px solid var(--border-color)',
                            backgroundColor: isExpanded ? 'rgba(34, 197, 94, 0.01)' : 'var(--card-bg)'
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
                                color: isExpanded ? '#22c55e' : 'var(--text-muted)',
                                letterSpacing: '0.05em'
                              }}>
                                Paragraph Block
                              </span>
                              <span style={{ 
                                fontSize: '0.85rem', 
                                color: 'var(--text-main)', 
                                whiteSpace: 'nowrap', 
                                overflow: 'hidden', 
                                textOverflow: 'ellipsis',
                                maxWidth: '240px',
                                marginLeft: '8px'
                              }}>
                                {block.text ? `- "${block.text}"` : ''}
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
                              <div style={{ marginBottom: '10px' }}>
                                <label style={{ fontSize: '0.8rem', fontWeight: '500', display: 'block', marginBottom: '4px' }}>
                                  Content Text
                                </label>
                                <textarea
                                  rows={4}
                                  value={block.text || ''}
                                  onChange={(e) => updateBlockProperty(block.id, 'text', e.target.value)}
                                  style={{ width: '100%', fontSize: '0.85rem', padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--input-bg)', color: 'var(--text-main)', outline: 'none' }}
                                />
                              </div>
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
                      <button type="button" className="btn-secondary" onClick={addBlock} style={{ padding: '6px 12px', fontSize: '0.75rem', gap: '4px' }}>
                        <Plus size={12} /> Paragraph
                      </button>
                    </div>
                  </div>
                </div>

                {/* Section 3: Delivery Controls */}
                <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(34, 197, 94, 0.01)', border: '1px solid rgba(34, 197, 94, 0.1)' }}>
                  <h4 style={{ margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem' }}>
                    <Globe size={16} style={{ color: '#22c55e' }} /> Campaign Dispatch Settings
                  </h4>
                  <p style={{ fontSize: '0.825rem', margin: '0 0 12px 0', color: 'var(--text-muted)' }}>
                    Paste a shared Google Sheet URL (Anyone with the link can view) or a comma-separated list of phone numbers.
                  </p>
                  
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <input 
                        type="text" 
                        value={sheetUrl} 
                        onChange={(e) => setSheetUrl(e.target.value)} 
                        placeholder="Google Sheet URL or phone list..." 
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
                    background: 'rgba(34, 197, 94, 0.04)', 
                    border: '1px solid rgba(34, 197, 94, 0.08)', 
                    borderRadius: 'var(--radius-md)', 
                    marginBottom: '1rem',
                    fontSize: '0.8rem',
                    color: 'var(--text-muted)'
                  }}>
                    <HelpCircle size={14} style={{ color: '#22c55e', marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      Personalization Tip: Add <strong>{"{{name}}"}</strong> to any paragraph block. It will be replaced with each contact's name automatically.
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
                            background: '#22c55e', 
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
                                <th style={{ padding: '8px 12px', fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)' }}>Contact Info</th>
                              </tr>
                            </thead>
                            <tbody>
                              {contacts.map((contact, idx) => (
                                <tr key={idx} style={{ borderBottom: idx < contacts.length - 1 ? '1px solid rgba(0,0,0,0.03)' : 'none' }}>
                                  <td style={{ padding: '8px 12px', color: 'var(--text-main)' }}>{contact.name}</td>
                                  <td style={{ padding: '8px 12px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{contact.phone || contact.email}</td>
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
                    style={{ width: '100%', padding: '12px', background: '#22c55e', boxShadow: '0 4px 6px rgba(34, 197, 94, 0.2)' }}
                  >
                    {isSending ? (
                      <><RefreshCw className="animate-spin" size={16} /> Dispatching...</>
                    ) : (
                      <><Send size={16} /> Send WhatsApp Broadcast ({contacts.length} Recipients)</>
                    )}
                  </button>
                </div>
              </div>

              {/* Right Column: Live View WhatsApp Chat Simulator */}
              <div style={{ position: 'sticky', top: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-main)' }}>WhatsApp Chat Simulator</span>
                  <div style={{ padding: '4px 10px', background: 'rgba(34, 197, 94, 0.08)', borderRadius: '12px', fontSize: '0.75rem', color: '#22c55e', fontWeight: '600' }}>
                    Live Preview
                  </div>
                </div>

                <div style={{
                  width: '320px',
                  height: '568px',
                  border: '12px solid #0f172a',
                  borderRadius: '36px',
                  background: '#efeae2', // Classic WhatsApp Chat BG Color
                  backgroundImage: 'radial-gradient(#d5ccc3 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                  boxShadow: 'var(--shadow-lg)',
                  overflow: 'hidden',
                  position: 'relative',
                  margin: '0 auto',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  {/* Phone Notch */}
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

                  {/* WhatsApp Chat Header */}
                  <div style={{
                    background: '#075e54',
                    color: '#ffffff',
                    padding: '24px 14px 10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    zIndex: 2
                  }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.85rem',
                      fontWeight: '700'
                    }}>
                      N
                    </div>
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: '600', lineHeight: 1.2 }}>Nexus CRM Broadcast</div>
                      <div style={{ fontSize: '0.65rem', opacity: 0.8 }}>online</div>
                    </div>
                  </div>

                  {/* WhatsApp Messages Chat Area */}
                  <div style={{
                    flex: 1,
                    padding: '14px',
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    justifyContent: 'flex-start'
                  }}>
                    {previewText ? (
                      <div style={{
                        alignSelf: 'flex-end',
                        background: '#d9fdd3', // WhatsApp Outgoing Bubble Color
                        color: '#111b21',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        borderTopRightRadius: '2px',
                        fontSize: '0.825rem',
                        maxWidth: '85%',
                        boxShadow: '0 1px 0.5px rgba(0,0,0,0.13)',
                        lineHeight: 1.4,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        position: 'relative'
                      }}>
                        {previewText.replace(/\{\{name\}\}/gi, contacts[0]?.name || 'Customer')}
                        <div style={{
                          textAlign: 'right',
                          fontSize: '0.6rem',
                          color: '#667781',
                          marginTop: '4px'
                        }}>
                          19:54 ✓✓
                        </div>
                      </div>
                    ) : (
                      <div style={{
                        alignSelf: 'center',
                        background: '#ffeecd',
                        color: '#5b4a32',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '0.7rem',
                        maxWidth: '85%',
                        textAlign: 'center',
                        boxShadow: '0 1px 0.5px rgba(0,0,0,0.05)'
                      }}>
                        Write some paragraphs in the composer to view the WhatsApp chat bubbles simulation.
                      </div>
                    )}
                  </div>

                  {/* WhatsApp Fake Input Footer */}
                  <div style={{
                    background: '#f0f2f5',
                    padding: '8px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <div style={{
                      flex: 1,
                      background: '#ffffff',
                      borderRadius: '20px',
                      padding: '6px 12px',
                      fontSize: '0.8rem',
                      color: '#a1a8ac',
                      border: '1px solid #e1e4e6'
                    }}>
                      Message...
                    </div>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: '#00a884',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff'
                    }}>
                      <Send size={14} />
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>
      )}

      {/* Tab: WhatsApp Connection Setup */}
      {activeTab === 'settings' && (
        <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
          {isConnected ? (
            <div style={{ background: 'rgba(34, 197, 94, 0.03)', border: '1px solid rgba(34, 197, 94, 0.15)', borderRadius: 'var(--radius-md)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={20} style={{ color: '#22c55e' }} />
                <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-main)' }}>Linked WhatsApp Service</h4>
              </div>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Your CRM workspace is linked to dispatch broadcasts via:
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
                {connectedPhone} ({providerType})
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button onClick={handleDisconnectWhatsApp} className="btn-danger" style={{ fontSize: '0.85rem' }}><Trash2 size={14} /> Revoke Connection</button>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', background: 'rgba(0,0,0,0.05)', padding: '4px', borderRadius: 'var(--radius-lg)' }}>
                  <button
                    type="button"
                    onClick={() => setSetupMethod('twilio')}
                    style={{
                      padding: '8px 16px',
                      background: setupMethod === 'twilio' ? '#ffffff' : 'none',
                      color: setupMethod === 'twilio' ? '#22c55e' : 'var(--text-muted)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.9rem',
                      fontWeight: setupMethod === 'twilio' ? '600' : '400',
                      boxShadow: setupMethod === 'twilio' ? 'var(--shadow-sm)' : 'none',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <Lock size={14} /> Twilio WhatsApp API
                  </button>
                  <button
                    type="button"
                    onClick={() => setSetupMethod('meta')}
                    style={{
                      padding: '8px 16px',
                      background: setupMethod === 'meta' ? '#ffffff' : 'none',
                      color: setupMethod === 'meta' ? '#22c55e' : 'var(--text-muted)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.9rem',
                      fontWeight: setupMethod === 'meta' ? '600' : '400',
                      boxShadow: setupMethod === 'meta' ? 'var(--shadow-sm)' : 'none',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <Key size={14} /> Meta WhatsApp Cloud API
                  </button>
                </div>
              </div>

              {setupMethod === 'twilio' && (
                <div>
                  <div style={{
                    background: 'rgba(34, 197, 94, 0.03)',
                    border: '1px solid rgba(34, 197, 94, 0.1)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.5rem',
                    marginBottom: '1.75rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                      <HelpCircle size={18} style={{ color: '#22c55e' }} />
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '600' }}>Twilio API Setup Guide</h4>
                    </div>
                    <ol style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '6px', lineHeight: '1.5' }}>
                      <li>Create or log in to your **[Twilio Console](https://www.twilio.com/console)**.</li>
                      <li>Navigate to **Develop** &rarr; **Messaging** &rarr; **Try it out** &rarr; **Send a WhatsApp message** to activate your WhatsApp Sandbox.</li>
                      <li>Copy your **Twilio WhatsApp Number** (e.g. `whatsapp:+14155238886`), **Account SID**, and **Auth Token** and paste them below.</li>
                    </ol>
                  </div>

                  <form onSubmit={handleConnectTwilio}>
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>Twilio WhatsApp Number</label>
                      <input
                        type="text"
                        value={twilioPhone}
                        onChange={(e) => setTwilioPhone(e.target.value)}
                        placeholder="e.g. whatsapp:+14155238886"
                        required
                      />
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>Twilio Account SID</label>
                      <input
                        type="text"
                        value={twilioSid}
                        onChange={(e) => setTwilioSid(e.target.value)}
                        placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                        required
                      />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>Twilio Auth Token</label>
                      <input
                        type="password"
                        value={twilioToken}
                        onChange={(e) => setTwilioToken(e.target.value)}
                        placeholder="Paste your Twilio Auth Token..."
                        required
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="submit"
                        className="btn-primary"
                        disabled={isConnectingTwilio}
                        style={{ minWidth: '180px', background: '#22c55e' }}
                      >
                        {isConnectingTwilio ? (
                          <>
                            <RefreshCw className="animate-spin" size={16} />
                            Verifying...
                          </>
                        ) : (
                          <>
                            <Lock size={16} />
                            Link Twilio Account
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {setupMethod === 'meta' && (
                <div>
                  <div style={{
                    background: 'rgba(34, 197, 94, 0.03)',
                    border: '1px solid rgba(34, 197, 94, 0.1)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.5rem',
                    marginBottom: '1.75rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                      <HelpCircle size={18} style={{ color: '#22c55e' }} />
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '600' }}>Meta WhatsApp Cloud API Guide</h4>
                    </div>
                    <ol style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '6px', lineHeight: '1.5' }}>
                      <li>Go to the **[Meta for Developers Portal](https://developers.facebook.com/)** and create a Business App.</li>
                      <li>Add the **WhatsApp product** to your App.</li>
                      <li>Copy your **WhatsApp Phone Number ID** and **Permanent Access Token** from the dashboard.</li>
                    </ol>
                  </div>

                  <form onSubmit={handleConnectMeta}>
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>WhatsApp Sender Phone ID</label>
                      <input
                        type="text"
                        value={metaPhone}
                        onChange={(e) => setMetaPhone(e.target.value)}
                        placeholder="e.g. +15550199999"
                        required
                      />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>Meta Developer Token</label>
                      <input
                        type="password"
                        value={metaToken}
                        onChange={(e) => setMetaToken(e.target.value)}
                        placeholder="EAAGxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx..."
                        required
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="submit"
                        className="btn-primary"
                        disabled={isConnectingMeta}
                        style={{ minWidth: '185px', background: '#22c55e' }}
                      >
                        {isConnectingMeta ? (
                          <>
                            <RefreshCw className="animate-spin" size={16} />
                            Initializing...
                          </>
                        ) : (
                          <>
                            <Key size={16} />
                            Connect Meta API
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

      {/* Dynamic Keyframes Animation Injection */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(34, 197, 94, 0); }
          100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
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
}
