import { useState, useEffect, useCallback } from 'react';
import { FileText, Upload, RefreshCw, ChevronRight, AlertCircle, CheckCircle2, X, Clock } from 'lucide-react';
import { fetchDocuments, ingestDocument } from '../api';
import type { Document } from '../types';

function UploadModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [filename, setFilename] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (f: File) => {
    setFilename(f.name);
    const reader = new FileReader();
    reader.onload = (ev) => setContent(ev.target?.result as string);
    reader.readAsText(f);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const submit = async () => {
    if (!filename || !content) return;
    setLoading(true);
    setError(null);
    try {
      await ingestDocument(filename, content);
      onSuccess();
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        width: '480px', borderRadius: '16px', padding: '24px',
        background: 'var(--surface)', border: '1px solid var(--border-bright)',
        boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text)' }}>Ingestar documento</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>Soporta .txt, .md, .csv, .json</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px', borderRadius: '6px' }}>
            <X size={18} />
          </button>
        </div>

        {/* Drop zone */}
        <label
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            padding: '28px', borderRadius: '12px', cursor: 'pointer',
            border: `2px dashed ${dragging ? 'var(--accent)' : 'var(--border-bright)'}`,
            background: dragging ? 'var(--accent-dim)' : 'var(--bg)',
            transition: 'all 0.15s', marginBottom: '16px',
          }}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
        >
          <Upload size={22} color={dragging ? 'var(--accent-light)' : 'var(--text-muted)'} style={{ marginBottom: '8px' }} />
          <span style={{ fontSize: '13px', color: 'var(--text)', fontWeight: 500 }}>
            {filename || 'Arrastra un archivo o haz clic'}
          </span>
          {filename && (
            <span style={{ fontSize: '11px', color: 'var(--success)', marginTop: '3px' }}>✓ Archivo cargado</span>
          )}
          <input type="file" accept=".txt,.md,.csv,.json" style={{ display: 'none' }} onChange={handleInputChange} />
        </label>

        {/* Filename */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 500 }}>
            Nombre del archivo
          </label>
          <input
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            style={{
              width: '100%', borderRadius: '8px', padding: '9px 12px',
              fontSize: '13px', background: 'var(--bg)', outline: 'none',
              border: '1px solid var(--border-bright)', color: 'var(--text)', fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Content preview */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 500 }}>
            Contenido
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            style={{
              width: '100%', borderRadius: '8px', padding: '9px 12px',
              fontSize: '12px', background: 'var(--bg)', outline: 'none', resize: 'none',
              border: '1px solid var(--border-bright)', color: 'var(--text-muted)', fontFamily: 'monospace',
            }}
            placeholder="El contenido aparecerá aquí…"
          />
        </div>

        {error && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px',
            padding: '10px 12px', borderRadius: '8px', marginBottom: '12px',
            background: 'var(--error-dim)', border: '1px solid var(--error)', color: 'var(--error)',
          }}>
            <AlertCircle size={14} /> {error}
          </div>
        )}

        <button
          onClick={submit}
          disabled={!filename || !content || loading}
          style={{
            width: '100%', borderRadius: '10px', padding: '11px',
            fontSize: '14px', fontWeight: 500, border: 'none',
            cursor: filename && content && !loading ? 'pointer' : 'not-allowed',
            background: filename && content && !loading ? 'var(--accent)' : 'var(--surface-2)',
            color: filename && content && !loading ? '#fff' : 'var(--text-dim)',
            transition: 'all 0.15s',
          }}
        >
          {loading ? 'Ingestando…' : 'Ingestar documento'}
        </button>
      </div>
    </div>
  );
}

export function DocumentsTab({ onSelectDoc }: { onSelectDoc?: (id: string, name: string) => void }) {
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [justIngested, setJustIngested] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setDocs(await fetchDocuments()); }
    catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSuccess = () => {
    setJustIngested('documento');
    load();
    setTimeout(() => setJustIngested(null), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg)' }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 24px', borderBottom: '1px solid var(--border)',
        background: 'var(--panel)', flexShrink: 0,
      }}>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          {loading ? 'Cargando…' : `${docs.length} documento${docs.length !== 1 ? 's' : ''} indexado${docs.length !== 1 ? 's' : ''}`}
        </span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={load}
            disabled={loading}
            style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              fontSize: '12px', padding: '6px 12px', borderRadius: '8px',
              background: 'var(--surface)', border: '1px solid var(--border)',
              color: 'var(--text-muted)', cursor: 'pointer',
            }}
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Actualizar
          </button>
          <button
            onClick={() => setShowUpload(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              fontSize: '12px', padding: '6px 14px', borderRadius: '8px',
              background: 'var(--accent)', border: 'none',
              color: '#fff', cursor: 'pointer', fontWeight: 500,
            }}
          >
            <Upload size={12} /> Ingestar
          </button>
        </div>
      </div>

      {/* Success banner */}
      {justIngested && (
        <div className="fade-up" style={{
          margin: '12px 24px 0',
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '10px 14px', borderRadius: '8px', fontSize: '13px',
          background: 'var(--success-dim)', border: '1px solid var(--success)', color: 'var(--success)',
        }}>
          <CheckCircle2 size={14} /> Documento ingestado exitosamente
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div style={{
          margin: '12px 24px 0',
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '10px 14px', borderRadius: '8px', fontSize: '13px',
          background: 'var(--error-dim)', border: '1px solid var(--error)', color: 'var(--error)',
        }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
        {loading && docs.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse" style={{ height: '76px', borderRadius: '12px', background: 'var(--surface)' }} />
            ))}
          </div>
        )}

        {!loading && docs.length === 0 && !error && (
          <div style={{
            height: '100%', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: '10px', opacity: 0.4, paddingTop: '80px',
          }}>
            <FileText size={36} color="var(--text-muted)" />
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Ningún documento ingestado aún</p>
            <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Usa el botón "Ingestar" para agregar documentos</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {docs.map((doc) => (
            <button
              key={doc.id}
              onClick={() => onSelectDoc?.(doc.id, doc.filename)}
              className="fade-up"
              style={{
                width: '100%', textAlign: 'left', padding: '14px 16px',
                borderRadius: '12px', border: '1px solid var(--border)',
                background: 'var(--surface)', cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-bright)'; e.currentTarget.style.background = 'var(--surface-hover)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)'; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '8px',
                    background: 'var(--accent-dim)', border: '1px solid var(--accent-border)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <FileText size={16} color="var(--accent-light)" />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text)', marginBottom: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {doc.filename}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-dim)' }}>
                      <Clock size={10} />
                      {new Date(doc.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
                <ChevronRight size={16} color="var(--text-dim)" style={{ flexShrink: 0 }} />
              </div>
              {doc.content && (
                <p style={{
                  fontSize: '12px', color: 'var(--text-dim)', marginTop: '10px',
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                  overflow: 'hidden', lineHeight: '1.5',
                }}>
                  {doc.content.slice(0, 150)}…
                </p>
              )}
            </button>
          ))}
        </div>
      </div>

      {showUpload && (
        <UploadModal onClose={() => setShowUpload(false)} onSuccess={handleSuccess} />
      )}
    </div>
  );
}
