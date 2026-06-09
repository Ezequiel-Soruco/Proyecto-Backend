import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Loader2, Zap } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';

interface Mensaje {
    id: number;
    texto: string;
    esMio: boolean;
}

// Renderiza texto con soporte básico de Markdown (negritas y listas)
function RenderMarkdown({ texto }: { texto: string }) {
    const lines = texto.split('\n');

    // Parsear tokens inline: **negrita**, *cursiva*, texto plano
    const parseInline = (content: string): React.ReactNode[] => {
        const tokens = content.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
        return tokens.map((token, i) => {
            if (token.startsWith('**') && token.endsWith('**')) {
                return <strong key={i}>{token.slice(2, -2)}</strong>;
            }
            if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
                return <em key={i} className="italic opacity-80">{token.slice(1, -1)}</em>;
            }
            return <span key={i}>{token}</span>;
        });
    };

    return (
        <div className="text-sm leading-relaxed">
            {lines.map((line, idx) => {
                if (!line.trim()) return <br key={idx} />;

                const isList = line.trimStart().startsWith('- ');
                const content = isList ? line.trimStart().slice(2) : line;
                const rendered = parseInline(content);

                if (isList) {
                    return (
                        <div key={idx} className="flex gap-2 my-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-current flex-shrink-0 opacity-60" style={{ marginTop: '0.45em' }} />
                            <span>{rendered}</span>
                        </div>
                    );
                }
                return <div key={idx} className="my-0.5">{rendered}</div>;
            })}
        </div>
    );
}

const SUGERENCIAS = [
    '¿Cuánto tengo disponible?',
    '¿Cuánto gané este mes?',
    '¿Cuánto gasté este mes?',
    '¿Cuánto gané este año?',
    '¿En qué se va mi plata?',
    '¿Cómo van mis finanzas?',
    '¿Cómo voy con el presupuesto?',
    '¿Cuánto he ahorrado?',
    '¿Qué cuentas tengo?',
    'Dame un consejo',
];

export default function Chatbot() {
    const { isAuthenticated } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [mensajes, setMensajes] = useState<Mensaje[]>([
        {
            id: 1,
            texto: '¡Hola! 👋 Soy tu **asistente financiero IA**.\n\nPuedes preguntarme en tus propias palabras, como:\n- *"¿cuánto gané este mes?"*\n- *"¿en qué se va mi plata?"*\n- *"dame un consejo"*\n\n¿Sobre qué te gustaría saber hoy?',
            esMio: false
        }
    ]);
    const [cargando, setCargando] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            setTimeout(scrollToBottom, 100);
        }
    }, [mensajes, isOpen]);

    if (!isAuthenticated) return null;

    const enviarMensaje = async (texto: string) => {
        if (!texto.trim() || cargando) return;

        const nuevoMsj: Mensaje = { id: Date.now(), texto, esMio: true };
        setMensajes((prev) => [...prev, nuevoMsj]);
        setMensaje('');
        setCargando(true);

        try {
            const res = await api.post('/agente/chat', { mensaje: texto });
            const respuestaBot: Mensaje = { id: Date.now() + 1, texto: res.data.respuesta, esMio: false };
            setMensajes((prev) => [...prev, respuestaBot]);
        } catch (error) {
            console.error('Error enviando mensaje:', error);
            const respuestaError: Mensaje = {
                id: Date.now() + 1,
                texto: 'Ocurrió un error al contactar con el agente. Intenta de nuevo más tarde.',
                esMio: false
            };
            setMensajes((prev) => [...prev, respuestaError]);
        } finally {
            setCargando(false);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        await enviarMensaje(mensaje);
    };

    const handleSugerencia = (sug: string) => {
        enviarMensaje(sug);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            {/* Ventana del Chat */}
            {isOpen && (
                <div className="bg-white w-80 sm:w-96 h-[560px] mb-4 rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
                    style={{ animation: 'slideUp 0.25s ease-out' }}>

                    {/* Header */}
                    <div className="bg-gradient-to-r from-brand-600 to-indigo-600 p-4 flex justify-between items-center text-white flex-shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-full">
                                <Bot className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm leading-tight">Asistente Financiero IA</h3>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                    <p className="text-xs text-white/80">En línea</p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="hover:bg-white/20 p-1.5 rounded-lg transition-colors"
                            aria-label="Cerrar chat"
                        >
                            <X className="w-5 h-5 text-white" />
                        </button>
                    </div>

                    {/* Sugerencias rápidas */}
                    <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 flex-shrink-0">
                        <div className="flex items-center gap-1 mb-1.5">
                            <Zap className="w-3 h-3 text-brand-500" />
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Accesos rápidos</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 max-h-[68px] overflow-y-auto pr-1">
                            {SUGERENCIAS.map((sug) => (
                                <button
                                    key={sug}
                                    onClick={() => handleSugerencia(sug)}
                                    disabled={cargando}
                                    className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-brand-200 text-brand-700 hover:bg-brand-50 hover:border-brand-400 transition-colors disabled:opacity-50 whitespace-nowrap font-medium shadow-sm"
                                >
                                    {sug}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Área de mensajes */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                        {mensajes.map((m) => (
                            <div key={m.id} className={`flex ${m.esMio ? 'justify-end' : 'justify-start'}`}>
                                <div className={`flex gap-2 max-w-[88%] ${m.esMio ? 'flex-row-reverse' : 'flex-row'}`}>
                                    <div className="flex-shrink-0 mt-1">
                                        {m.esMio ? (
                                            <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center">
                                                <User className="w-3.5 h-3.5 text-slate-500" />
                                            </div>
                                        ) : (
                                            <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center border border-brand-200">
                                                <Bot className="w-3.5 h-3.5 text-brand-600" />
                                            </div>
                                        )}
                                    </div>
                                    <div className={`p-3 rounded-2xl shadow-sm ${m.esMio
                                        ? 'bg-brand-600 text-white rounded-tr-sm'
                                        : 'bg-white text-slate-700 border border-slate-100 rounded-tl-sm'
                                    }`}>
                                        {m.esMio
                                            ? <span className="text-sm">{m.texto}</span>
                                            : <RenderMarkdown texto={m.texto} />
                                        }
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Indicador de carga */}
                        {cargando && (
                            <div className="flex justify-start">
                                <div className="flex gap-2 max-w-[88%] flex-row">
                                    <div className="flex-shrink-0 mt-1">
                                        <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center border border-brand-200">
                                            <Bot className="w-3.5 h-3.5 text-brand-600" />
                                        </div>
                                    </div>
                                    <div className="p-3.5 rounded-2xl text-sm bg-white text-slate-700 border border-slate-100 rounded-tl-sm flex items-center gap-1.5 shadow-sm">
                                        <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input area */}
                    <div className="p-3 bg-white border-t border-slate-100 flex-shrink-0">
                        <form onSubmit={handleSend} className="flex gap-2">
                            <input
                                type="text"
                                value={mensaje}
                                onChange={(e) => setMensaje(e.target.value)}
                                placeholder="Escribe tu pregunta..."
                                className="flex-1 border border-slate-200 rounded-xl px-4 py-2 text-sm bg-slate-50 text-slate-800 outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                                disabled={cargando}
                                autoComplete="off"
                            />
                            <button
                                type="submit"
                                disabled={!mensaje.trim() || cargando}
                                className="bg-brand-600 text-white p-2.5 rounded-xl hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                                aria-label="Enviar mensaje"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Bubble Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="group bg-gradient-to-r from-brand-600 to-indigo-600 p-4 rounded-full shadow-lg shadow-brand-500/30 hover:shadow-brand-500/50 hover:scale-110 transition-all duration-300 relative"
                    aria-label="Abrir asistente IA"
                >
                    <MessageSquare className="w-6 h-6 text-white" />
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 border-2 border-white" />
                    </span>
                    {/* Tooltip */}
                    <span className="absolute right-full top-1/2 -translate-y-1/2 mr-4 bg-slate-800 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                        Asistente Financiero IA
                        <span className="absolute right-[-4px] top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-l-4 border-l-slate-800" />
                    </span>
                </button>
            )}

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(16px) scale(0.97); }
                    to   { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
}
