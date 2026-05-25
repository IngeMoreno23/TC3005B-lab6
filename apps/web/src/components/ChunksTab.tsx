import { useState, useEffect, useCallback } from 'react';
import { Layers, RefreshCw, ChevronDown, ChevronUp, AlertCircle, Hash, BarChart3 } from 'lucide-react';
import { fetchDocuments, fetchChunks } from '../api';
import type { Document, Chunk } from '../types';

function ChunkCard({ chunk, index }: { chunk: Chunk; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const preview = chunk.content.slice(0, 200);
  const hasMore = chunk.content.length > 200;
  const charCount = chunk.content.length;

  return (
    <div
      className="fade-up"
      style={{
        borderRadius: '12px', border: '1px solid var(--border)',
        background: 'var(--surface)', overflow: 'hidden',
        transition: 'border-color 0.15s',
      }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-bright)')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
    >
      {/* Chunk header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 14px', borderBottom: '1px solid var(--border)',
        background: 'var(--panel)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            fontSize: '11px', fontWeight: 600, fontFamily: 'monospace',
            padding: '2px 8px', borderRadius: '6px',
            background: 'var(--accent-dim)', color: 'var(--accent-light)',
            border: '1px solid var(--accent-border)',
          }}>
            #{String(index + 1).padStart(3, '0')}
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
            {charCount.toLocaleString()} caracteres
          </span>
        </div>
        {chunk.metadata && Object.keys(chunk.metadata).length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
            <Hash size={10} color="var(--text-dim)" />
            {Object.entries(chunk.metadata).map(([k, v]) => (
              <span key={k} style={{
                fontSize: '10px', padding: '1px 6px', borderRadius: '4px',
                background: 'var(--surface-2)', color: 'var(--text-muted)',
              }}>
                {k}: {String(v)}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: '12px 14px' }}>
        <p style={{
          fontSize: '13px', lineHeight: '1.7', color: 'var(--text-muted)',
          fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
        }}>
          {expanded ? chunk.content : preview}
          {!expanded && hasMore && <span style={{ color: 'var(--text-dim)' }}>…</span>}
        </p>

        {hasMore && (
          <button
            onClick={() => setExpanded(!expanded)}
            style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              marginTop: '10px', fontSize: '12px', color: 'var(--accent-light)',
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            }}
          >
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {expanded ? 'Ver menos' : 'Ver más'}
          </button>
        )}

        <div style={{ marginTop: '10px', fontSize: '10px', color: 'var(--text-dim)', fontFamily: 'monospace' }}>
          ID: {chunk.id}
        </div>
      </div>
    </div>
  );
}

export function ChunksTab({ preselectedDocId }: { preselectedDocId?: string | null }) {
  const [docs, setDocs] = useState<Document[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<string>('');
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [loadingChunks, setLoadingChunks] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDocs = useCallback(async () => {
    setLoadingDocs(true);
    try {
      const data = await fetchDocuments();
      setDocs(data);
      if (preselectedDocId) { setSelectedDoc(preselectedDocId); }
      else if (data.length > 0 && !selectedDoc) { setSelectedDoc(data[0].id); }
    } catch (e) { setError((e as Error).message); }
    finally { setLoadingDocs(false); }
  }, [preselectedDocId]);

  const loadChunks = useCallback(async (docId: string) => {
    if (!docId) return;
    setLoadingChunks(true); setError(null);
    try { setChunks(await fetchChunks(docId)); }
    catch (e) { setError((e as Error).message); }
    finally { setLoadingChunks(false); }
  }, []);

  useEffect(() => { loadDocs(); }, [loadDocs]);
  useEffect(() => { if (selectedDoc) loadChunks(selectedDoc); else setChunks([]); }, [selectedDoc, loadChunks]);
  useEffect(() => { if (preselectedDocId) setSelectedDoc(preselectedDocId); }, [preselectedDocId]);

  const selectedDocName = docs.find((d) => d.id === selectedDoc)?.filename;
  const totalChars = chunks.reduce((a, c) => a + c.content.length, 0);
  const avgChars = chunks.length > 0 ? Math.round(totalChars / chunks.length) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg)' }}>
      {/* Selector bar */}
      <div style={{
        padding: '12px 24px', borderBottom: '1px solid var(--border)',
        background: 'var(--panel)', display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0,
      }}>
        <Layers size={15} color="var(--accent-light)" style={{ flexShrink: 0 }} />
        <select
          value={selectedDoc}
          onChange={(e) => setSelectedDoc(e.target.value)}
          disabled={loadingDocs}
          style={{
            flex: 1, background: 'var(--surface)', border: '1px solid var(--border-bright)',
            borderRadius: '8px', padding: '7px 10px', fontSize: '13px',
            color: 'var(--text)', fontFamily: 'inherit', outline: 'none', cursor: 'pointer',
          }}
        >
          <option value="" style={{ background: 'var(--surface)' }}>— Selecciona un documento —</option>
          {docs.map((d) => (
            <option key={d.id} value={d.id} style={{ background: 'var(--surface)' }}>
              {d.filename}
            </option>
          ))}
        </select>
        <button
          onClick={() => selectedDoc && loadChunks(selectedDoc)}
          disabled={!selectedDoc || loadingChunks}
          style={{
            padding: '7px', borderRadius: '8px', border: '1px solid var(--border)',
            background: 'var(--surface)', color: 'var(--text-muted)',
            cursor: selectedDoc ? 'pointer' : 'not-allowed',
          }}
        >
          <RefreshCw size={13} className={loadingChunks ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Stats bar */}
      {selectedDoc && !loadingChunks && chunks.length > 0 && (
        <div style={{
          padding: '10px 24px', borderBottom: '1px solid var(--border)',
          background: 'var(--panel)', display: 'flex', gap: '24px', alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <BarChart3 size={13} color="var(--accent-light)" />
            <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--accent-light)' }}>{selectedDocName}</span>
          </div>
          <Stat label="Chunks" value={String(chunks.length)} />
          <Stat label="Total" value={totalChars.toLocaleString() + ' chars'} />
          <Stat label="Promedio" value={'~' + avgChars + ' chars/chunk'} />
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          margin: '12px 24px 0', display: 'flex', alignItems: 'center', gap: '8px',
          padding: '10px 14px', borderRadius: '8px', fontSize: '13px',
          background: 'var(--error-dim)', border: '1px solid var(--error)', color: 'var(--error)',
        }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* Chunks list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
        {loadingChunks && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse" style={{ height: '90px', borderRadius: '12px', background: 'var(--surface)' }} />
            ))}
          </div>
        )}

        {!selectedDoc && !loadingDocs && (
          <div style={{
            height: '100%', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: '10px', opacity: 0.4, paddingTop: '80px',
          }}>
            <Layers size={36} color="var(--text-muted)" />
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Selecciona un documento</p>
            <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Verás sus chunks vectorizados aquí</p>
          </div>
        )}

        {!loadingChunks && selectedDoc && chunks.length === 0 && (
          <div style={{ paddingTop: '80px', textAlign: 'center', opacity: 0.4 }}>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Este documento no tiene chunks aún</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {chunks.map((chunk, i) => <ChunkCard key={chunk.id} chunk={chunk} index={i} />)}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span style={{ fontSize: '10px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label} </span>
      <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{value}</span>
    </div>
  );
}
