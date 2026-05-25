import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Bot, User, Loader2, AlertCircle, Trash2, ChevronDown, Brain } from 'lucide-react';
import { streamChat } from '../api';
import type { Message } from '../types';

// ─── Tipos extendidos ────────────────────────────────────────────────────────

interface ExtendedMessage extends Message {
    thinking?: string;        // razonamiento interno del modelo
    thinkingDone?: boolean;   // true cuando ya terminó de razonar
}

// ─── Avatar ──────────────────────────────────────────────────────────────────

function Avatar({ role }: { role: 'user' | 'assistant' }) {
    const isUser = role === 'user';
    return (
        <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            background: isUser ? 'var(--user-bg)' : 'var(--accent-dim)',
            border: `1px solid ${isUser ? 'var(--border-bright)' : 'var(--accent-border)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
            color: isUser ? 'var(--text-muted)' : 'var(--accent-light)',
        }}>
            {isUser ? <User size={14} /> : <Bot size={14} />}
        </div>
    );
}

// ─── Panel de Thinking (colapsable) ─────────────────────────────────────────

function ThinkingPanel({ text, streaming }: { text: string; streaming: boolean }) {
    const [open, setOpen] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);

    // Auto-scroll dentro del panel mientras llega el stream
    useEffect(() => {
        if (open && streaming && contentRef.current) {
            contentRef.current.scrollTop = contentRef.current.scrollHeight;
        }
    }, [text, open, streaming]);

    return (
        <div style={{
            marginBottom: '8px',
            border: '1px solid var(--accent-border)',
            borderRadius: '10px',
            overflow: 'hidden',
            background: 'var(--accent-dim)',
            maxWidth: '680px',
        }}>
            {/* Header del panel */}
            <button
                onClick={() => setOpen(o => !o)}
                style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '7px 12px', background: 'none', border: 'none',
                    cursor: 'pointer', color: 'var(--accent-light)', fontSize: '12px',
                    fontWeight: 500, textAlign: 'left',
                }}
            >
                <Brain size={13} />
                <span style={{ flex: 1 }}>
                    {streaming ? 'Pensando…' : 'Ver razonamiento'}
                </span>
                {/* Dots animados mientras razona */}
                {streaming && (
                    <span style={{ display: 'flex', gap: '3px', marginRight: '6px' }}>
                        {[0, 1, 2].map(i => (
                            <span key={i} style={{
                                width: '4px', height: '4px', borderRadius: '50%',
                                background: 'var(--accent-light)',
                                animation: `thinkPulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                            }} />
                        ))}
                    </span>
                )}
                <ChevronDown
                    size={13}
                    style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}
                />
            </button>

            {/* Contenido colapsable */}
            {open && (
                <div
                    ref={contentRef}
                    style={{
                        padding: '8px 12px 10px',
                        borderTop: '1px solid var(--accent-border)',
                        fontSize: '12px',
                        lineHeight: '1.65',
                        color: 'var(--text-muted)',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        maxHeight: '260px',
                        overflowY: 'auto',
                        fontFamily: 'monospace',
                    }}
                >
                    {text || '…'}
                </div>
            )}
        </div>
    );
}

// ─── MessageBubble ───────────────────────────────────────────────────────────

function MessageBubble({ msg }: { msg: ExtendedMessage }) {
    const isUser = msg.role === 'user';
    const time = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const hasThinking = !!msg.thinking;

    return (
        <div className="fade-up" style={{
            display: 'flex', gap: '12px',
            flexDirection: isUser ? 'row-reverse' : 'row',
            alignItems: 'flex-start',
            maxWidth: '820px', width: '100%',
            margin: '0 auto', padding: '0 24px',
        }}>
            <Avatar role={msg.role} />
            <div style={{
                flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column',
                alignItems: isUser ? 'flex-end' : 'flex-start',
            }}>
                {/* Nombre + hora */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px',
                    flexDirection: isUser ? 'row-reverse' : 'row',
                }}>
                    <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text)' }}>
                        {isUser ? 'Tú' : 'Asistente'}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{time}</span>
                </div>

                {/* Panel de thinking solo para el asistente */}
                {!isUser && hasThinking && (
                    <ThinkingPanel
                        text={msg.thinking!}
                        streaming={!!msg.streaming && !msg.thinkingDone}
                    />
                )}

                {/* Burbuja de contenido */}
                <div style={{
                    maxWidth: '680px',
                    background: isUser ? 'var(--user-bg)' : 'var(--assistant-bg)',
                    border: `1px solid ${isUser ? 'var(--user-border)' : 'var(--border)'}`,
                    borderRadius: isUser ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                    padding: '12px 16px',
                    fontSize: '14px', lineHeight: '1.7',
                    color: 'var(--text)', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                }}>
                    {msg.content || (msg.streaming ? (
                        <div style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '2px 0' }}>
                            <div className="typing-dot" />
                            <div className="typing-dot" />
                            <div className="typing-dot" />
                        </div>
                    ) : '…')}
                </div>
            </div>
        </div>
    );
}

// ─── ChatTab ─────────────────────────────────────────────────────────────────

export function ChatTab() {
    const [messages, setMessages] = useState<ExtendedMessage[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const bottomRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        const ta = textareaRef.current;
        if (!ta) return;
        ta.style.height = 'auto';
        ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
    }, [input]);

    const send = useCallback(async () => {
        const text = input.trim();
        if (!text || loading) return;

        const userMsg: ExtendedMessage = {
            id: crypto.randomUUID(), role: 'user', content: text, timestamp: Date.now(),
        };
        const assistantMsg: ExtendedMessage = {
            id: crypto.randomUUID(), role: 'assistant', content: '', timestamp: Date.now(),
            streaming: true, thinking: '', thinkingDone: false,
        };

        setMessages(prev => [...prev, userMsg, assistantMsg]);
        setInput('');
        setLoading(true);
        setError(null);

        try {
            for await (const chunk of streamChat(text)) {
                if (chunk.type === 'thinking') {
                    setMessages(prev => prev.map(m =>
                        m.id === assistantMsg.id
                            ? { ...m, thinking: (m.thinking ?? '') + chunk.text }
                            : m
                    ));
                } else {
                    // Cuando llega el primer chunk de content, el thinking terminó
                    setMessages(prev => prev.map(m =>
                        m.id === assistantMsg.id
                            ? { ...m, thinkingDone: true, content: m.content + chunk.text }
                            : m
                    ));
                }
            }
            setMessages(prev => prev.map(m =>
                m.id === assistantMsg.id ? { ...m, streaming: false, thinkingDone: true } : m
            ));
        } catch (e) {
            setError((e as Error).message);
            setMessages(prev => prev.filter(m => m.id !== assistantMsg.id));
        } finally {
            setLoading(false);
        }
    }, [input, loading]);

    const handleKey = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    };

    return (
        <>
            {/* Keyframes para la animación del panel de thinking */}
            <style>{`
                @keyframes thinkPulse {
                    0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
                    40% { opacity: 1; transform: scale(1); }
                }
            `}</style>

            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg)' }}>
                {/* Mensajes */}
                <div style={{ flex: 1, overflowY: 'auto', paddingTop: '24px', paddingBottom: '16px' }}>
                    {messages.length === 0 ? (
                        <div style={{
                            height: '100%', display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center', gap: '12px',
                            opacity: 0.5, padding: '40px',
                        }}>
                            <div style={{
                                width: '52px', height: '52px', borderRadius: '14px',
                                background: 'var(--accent-dim)', border: '1px solid var(--accent-border)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <Bot size={24} color="var(--accent-light)" />
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text)', marginBottom: '4px' }}>
                                    ¿En qué puedo ayudarte?
                                </p>
                                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                    Haz una pregunta sobre tus documentos indexados
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '8px' }}>
                            {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
                        </div>
                    )}

                    {error && (
                        <div className="fade-up" style={{ maxWidth: '820px', margin: '8px auto 0', padding: '0 24px' }}>
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                padding: '10px 14px', borderRadius: '8px', fontSize: '13px',
                                background: 'var(--error-dim)', border: '1px solid var(--error)', color: 'var(--error)',
                            }}>
                                <AlertCircle size={14} /> {error}
                            </div>
                        </div>
                    )}
                    <div ref={bottomRef} />
                </div>

                {/* Barra inferior */}
                <div style={{
                    borderTop: '1px solid var(--border)',
                    background: 'var(--panel)',
                    padding: '12px 24px 16px',
                }}>
                    {messages.length > 0 && (
                        <div style={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            marginBottom: '10px',
                        }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                                {messages.filter(m => m.role === 'user').length}{' '}
                                {messages.filter(m => m.role === 'user').length === 1 ? 'mensaje' : 'mensajes'} en sesión
                            </span>
                            <button
                                onClick={() => setMessages([])}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '4px',
                                    fontSize: '11px', color: 'var(--text-dim)', background: 'none', border: 'none',
                                    cursor: 'pointer', padding: '2px 4px', borderRadius: '4px',
                                }}
                                onMouseEnter={e => (e.currentTarget.style.color = 'var(--error)')}
                                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-dim)')}
                            >
                                <Trash2 size={11} /> Limpiar chat
                            </button>
                        </div>
                    )}

                    <div style={{
                        display: 'flex', alignItems: 'flex-end', gap: '10px',
                        background: 'var(--surface)',
                        border: `1px solid ${loading ? 'var(--accent-border)' : 'var(--border-bright)'}`,
                        borderRadius: '12px', padding: '10px 12px',
                        transition: 'border-color 0.2s', maxWidth: '820px', margin: '0 auto',
                    }}>
                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKey}
                            placeholder="Escribe tu pregunta… (Enter para enviar, Shift+Enter para nueva línea)"
                            rows={1}
                            disabled={loading}
                            style={{
                                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                                resize: 'none', fontFamily: 'inherit', fontSize: '14px',
                                color: 'var(--text)', lineHeight: '1.5', maxHeight: '160px', overflowY: 'auto',
                            }}
                        />
                        <button
                            onClick={send}
                            disabled={!input.trim() || loading}
                            style={{
                                width: '34px', height: '34px', borderRadius: '8px', border: 'none',
                                cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                                background: input.trim() && !loading ? 'var(--accent)' : 'var(--surface-2)',
                                color: input.trim() && !loading ? '#fff' : 'var(--text-dim)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0, transition: 'all 0.15s',
                            }}
                        >
                            {loading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}