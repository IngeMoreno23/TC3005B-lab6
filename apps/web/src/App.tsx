import { useState } from 'react';
import { MessageSquare, FileText, Layers, Database } from 'lucide-react';
import { ChatTab } from './components/ChatTab';
import { DocumentsTab } from './components/DocumentsTab';
import { ChunksTab } from './components/ChunksTab';

type Tab = 'chat' | 'documents' | 'chunks';

const tabs: { id: Tab; label: string; icon: React.ReactNode; description: string }[] = [
  { id: 'chat', label: 'Chat', icon: <MessageSquare size={16} />, description: 'Conversación RAG' },
  { id: 'documents', label: 'Documentos', icon: <FileText size={16} />, description: 'Corpus indexado' },
  { id: 'chunks', label: 'Chunks', icon: <Layers size={16} />, description: 'Vectores' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [preselectedDoc, setPreselectedDoc] = useState<string | null>(null);

  const handleSelectDoc = (id: string) => {
    setPreselectedDoc(id);
    setActiveTab('chunks');
  };

  return (
    <div style={{ height: '100vh', display: 'flex', background: 'var(--bg)', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width: '220px',
        flexShrink: 0,
        background: 'var(--sidebar)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* Logo */}
        <div style={{
          padding: '20px 16px 16px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
          <div style={{
            width: '30px',
            height: '30px',
            borderRadius: '8px',
            background: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Database size={16} color="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', lineHeight: 1.2 }}>RAG Chat</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>pgvector · ollama</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: '8px', flex: 1 }}>
          <div style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '8px 8px 6px' }}>
            Secciones
          </div>
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '9px 10px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  marginBottom: '2px',
                  background: active ? 'var(--accent-dim)' : 'transparent',
                  color: active ? 'var(--accent-light)' : 'var(--text-muted)',
                  textAlign: 'left',
                  transition: 'all 0.15s',
                  outline: active ? `1px solid var(--accent-border)` : '1px solid transparent',
                }}
                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-hover)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text)'; }}
                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)'; }}
              >
                <span style={{ flexShrink: 0 }}>{tab.icon}</span>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: active ? 500 : 400, lineHeight: 1.2 }}>{tab.label}</div>
                  <div style={{ fontSize: '10px', marginTop: '1px', opacity: 0.6 }}>{tab.description}</div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}>
          <span style={{
            width: '7px', height: '7px', borderRadius: '50%',
            background: 'var(--success)', display: 'inline-block', flexShrink: 0,
          }} />
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Local · conectado</span>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {/* Page header */}
        <header style={{
          padding: '14px 24px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--panel)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexShrink: 0,
        }}>
          <span style={{ color: 'var(--accent-light)' }}>
            {tabs.find(t => t.id === activeTab)?.icon}
          </span>
          <div>
            <h1 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.2 }}>
              {tabs.find(t => t.id === activeTab)?.label}
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>
              {tabs.find(t => t.id === activeTab)?.description}
            </p>
          </div>
        </header>

        {/* Tab content */}
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <div style={{ height: '100%', display: activeTab === 'chat' ? 'flex' : 'none', flexDirection: 'column' }}>
            <ChatTab />
          </div>
          <div style={{ height: '100%', display: activeTab === 'documents' ? 'flex' : 'none', flexDirection: 'column' }}>
            <DocumentsTab onSelectDoc={handleSelectDoc} />
          </div>
          <div style={{ height: '100%', display: activeTab === 'chunks' ? 'flex' : 'none', flexDirection: 'column' }}>
            <ChunksTab preselectedDocId={preselectedDoc} />
          </div>
        </div>
      </main>
    </div>
  );
}
