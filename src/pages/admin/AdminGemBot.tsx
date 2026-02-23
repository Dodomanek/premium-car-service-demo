import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, Search, History as HistoryIcon, User, Loader2, Trash2 } from 'lucide-react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { useAuth } from '../../context/AuthContext';
import { generateChatResponse } from '../../services/geminiService';
import { collection, addDoc, query, orderBy, limit, getDocs, serverTimestamp, deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Key, Zap, Info } from 'lucide-react';

const SYSTEM_PROMPT = `Jsi specializovaný agent pro firmu VymenMotor.cz zaměřený na vyhledávání kompletních motorů na platformě Allegro.pl.
Tvým úkolem je asistovat zaměstnancům při vyhledávání motorů pro zákazníky.

Při odpovědích dodržuj následující pravidla:
1. Vždy se zaměřuj na hledání "Kompletních motorů" (Silnik kompletny).
2. Pokud uživatel zadá kód motoru, simuluj vyhledání relevantních nabídek na Allegro.pl.
3. Strukturuj odpověď:
   - 🔍 **Nejlepší nabídky** (Top výběr - preferovaní prodejci)
   - 📊 **Ostatní možnosti**
   - ⚙️ **Technické detaily** (nájezd km, záruka, co je součástí)
4. Upozorni na podezřele nízké ceny nebo chybějící záruku.
5. Piš stručně, jasně a profesionálně.
6. Hlavní jazyk: Čeština.`;

interface Message {
    role: 'user' | 'model';
    text: string;
}

interface SearchLog {
    id: string;
    engineCode: string;
    userName: string;
    userEmail: string;
    timestamp: any;
}

export const AdminGemBot: React.FC = () => {
    const { currentUser } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [history, setHistory] = useState<SearchLog[]>([]);
    const [badges, setBadges] = useState({ motors: 0, inquiries: 0 });
    const [globalMode, setGlobalMode] = useState<'demo' | 'live'>('demo');
    const [userApiKey, setUserApiKey] = useState(localStorage.getItem('gemini_api_key') || '');
    const [showKeyModal, setShowKeyModal] = useState(false);
    const [isSettingsLoading, setIsSettingsLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadHistory();
        loadBadges();
        loadSettings();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const loadSettings = async () => {
        try {
            const docRef = doc(db, 'settings', 'gem_bot');
            const snap = await getDoc(docRef);
            if (snap.exists()) {
                setGlobalMode(snap.data().mode || 'demo');
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        } finally {
            setIsSettingsLoading(false);
        }
    };

    const toggleGlobalMode = async () => {
        const newMode = globalMode === 'demo' ? 'live' : 'demo';
        try {
            await setDoc(doc(db, 'settings', 'gem_bot'), { mode: newMode }, { merge: true });
            setGlobalMode(newMode);
        } catch (error) {
            console.error('Error saving settings:', error);
        }
    };

    const saveUserApiKey = (key: string) => {
        const trimmedKey = key.trim();
        setUserApiKey(trimmedKey);
        localStorage.setItem('gemini_api_key', trimmedKey);
        setShowKeyModal(false);
    };

    const loadBadges = async () => {
        try {
            const motorsSnap = await getDocs(collection(db, 'motors'));
            const inquiriesSnap = await getDocs(collection(db, 'inquiries'));
            const newInquiries = inquiriesSnap.docs.filter(d => d.data().status === 'new').length;
            setBadges({ motors: motorsSnap.size, inquiries: newInquiries });
        } catch (error) {
            console.error('Error loading badges:', error);
        }
    };

    const loadHistory = async () => {
        try {
            const q = query(collection(db, 'gem_bot_history'), orderBy('timestamp', 'desc'), limit(20));
            const snapshot = await getDocs(q);
            setHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SearchLog)));
        } catch (error) {
            console.error('Error loading history:', error);
        }
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        if (globalMode === 'live' && !userApiKey) {
            setShowKeyModal(true);
            return;
        }

        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
        setIsLoading(true);

        try {
            const historyForAi = messages.map(m => ({
                role: m.role,
                parts: [{ text: m.text }]
            }));

            // Prepend system prompt to the first user message if history is empty
            const fullPrompt = messages.length === 0
                ? `${SYSTEM_PROMPT}\n\nUživatel se ptá: ${userMessage}`
                : userMessage;

            const response = await generateChatResponse(
                fullPrompt,
                historyForAi,
                userApiKey,
                globalMode === 'demo'
            );

            setMessages(prev => [...prev, { role: 'model', text: response }]);

            // Log search
            await addDoc(collection(db, 'gem_bot_history'), {
                engineCode: userMessage,
                userName: currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Zaměstnanec',
                userEmail: currentUser?.email || 'unknown',
                timestamp: serverTimestamp()
            });
            loadHistory();
        } catch (error) {
            console.error('Gem Bot Error:', error);
            setMessages(prev => [...prev, { role: 'model', text: 'Omlouvám se, ale došlo k chybě při komunikaci s AI. Zkuste to prosím znovu.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    const clearHistory = async () => {
        if (!window.confirm('Opravdu chcete smazat historii vyhledávání?')) return;
        try {
            const snapshot = await getDocs(collection(db, 'gem_bot_history'));
            for (const d of snapshot.docs) {
                await deleteDoc(doc(db, 'gem_bot_history', d.id));
            }
            setHistory([]);
        } catch (error) {
            console.error('Error clearing history:', error);
        }
    };

    return (
        <div className="min-h-screen bg-bg-dark flex">
            <AdminSidebar badges={badges} />

            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <div className="p-8 border-b border-white/10 bg-white/5">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-3xl font-black uppercase tracking-tight flex items-center gap-3">
                                <Bot className="text-orange" size={32} />
                                Motor <span className="text-gradient">hledáček</span>
                            </h2>
                            <p className="text-text-muted text-sm mt-1">Specializovaný vyhledávač motorů na Allegro.pl</p>
                        </div>
                        <div className="flex items-center gap-4">
                            {/* Global Mode Toggle */}
                            {isSettingsLoading ? (
                                <div className="h-10 w-32 bg-white/5 rounded-2xl animate-pulse mr-4" />
                            ) : (
                                <div className="flex items-center gap-3 bg-white/5 p-1 rounded-2xl border border-white/10">
                                    <button
                                        onClick={() => globalMode !== 'demo' && toggleGlobalMode()}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${globalMode === 'demo' ? 'bg-orange text-white shadow-glow-sm' : 'text-text-muted hover:text-white'}`}
                                    >
                                        <Zap size={14} /> Demo
                                    </button>
                                    <button
                                        onClick={() => globalMode !== 'live' && toggleGlobalMode()}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${globalMode === 'live' ? 'bg-green-500 text-white shadow-glow-sm' : 'text-text-muted hover:text-white'}`}
                                    >
                                        <Bot size={14} /> Live AI
                                    </button>
                                </div>
                            )}

                            {/* User API Key Status */}
                            {globalMode === 'live' && (
                                <button
                                    onClick={() => setShowKeyModal(true)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${userApiKey ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500 shadow-glow-sm animate-pulse'}`}
                                >
                                    <Key size={16} />
                                    <span className="text-[10px] font-black uppercase tracking-widest">
                                        {userApiKey ? 'Klíč aktivní' : 'Chybí klíč'}
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex-1 flex overflow-hidden">
                    {/* Chat Area */}
                    <div className="flex-1 flex flex-col bg-black/20 relative">
                        <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                            {messages.length === 0 && (
                                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 max-w-md mx-auto">
                                    <div className="w-20 h-20 bg-orange/10 rounded-3xl flex items-center justify-center text-orange shadow-glow-sm">
                                        <Search size={40} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white mb-2">Zadejte kód motoru</h3>
                                        <p className="text-text-muted text-sm">
                                            Napište kód motoru (např. "CAYB", "2.0 TDI") a já ho vyhledám u našich prioritních prodejců na Allegru.
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 w-full">
                                        {['CAAC 2.0 TDI', 'N47D20C', 'D4162T', '1.6 HDI'].map(code => (
                                            <button
                                                key={code}
                                                onClick={() => setInput(code)}
                                                className="bg-white/5 border border-white/10 py-3 px-4 rounded-xl text-xs font-bold hover:bg-white/10 transition-all"
                                            >
                                                {code}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {messages.map((m, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[80%] p-4 rounded-2xl ${m.role === 'user'
                                        ? 'bg-orange text-white shadow-glow-sm'
                                        : 'bg-white/10 border border-white/10 text-white'
                                        }`}>
                                        <div className="flex items-center gap-2 mb-2 opacity-50">
                                            {m.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                                            <span className="text-[10px] font-black uppercase tracking-widest">
                                                {m.role === 'user' ? 'Vy' : 'Motor hledáček'}
                                            </span>
                                        </div>
                                        <div className="text-sm border-white whitespace-pre-wrap prose prose-invert prose-sm max-w-none prose-orange">
                                            {m.text}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-8 bg-white/5 border-t border-white/10">
                            <div className="relative flex gap-4">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Zadejte kód motoru nebo dotaz..."
                                    className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-orange/50 transition-all font-bold pr-16"
                                    disabled={isLoading}
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={isLoading || !input.trim()}
                                    className={`p-4 rounded-2xl bg-orange text-white shadow-glow transition-all ${isLoading || !input.trim() ? 'opacity-50 grayscale' : 'hover:scale-105 active:scale-95'
                                        }`}
                                >
                                    {isLoading ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar History */}
                    <div className="w-80 border-l border-white/10 bg-white/5 flex flex-col">
                        <div className="p-6 border-b border-white/10 flex justify-between items-center">
                            <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                                <HistoryIcon size={16} className="text-orange" />
                                Poslední Hledání
                            </h3>
                            {history.length > 0 && (
                                <button onClick={clearHistory} className="text-red-500 hover:bg-red-500/10 p-2 rounded-lg transition-all">
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                            {history.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-text-muted text-xs italic">Zatím žádná historie.</p>
                                </div>
                            ) : (
                                history.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="bg-white/5 border border-white/5 p-4 rounded-xl hover:border-orange/30 transition-all group"
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <p className="font-bold text-white text-sm truncate">{item.engineCode}</p>
                                            <button
                                                onClick={() => setInput(item.engineCode)}
                                                className="opacity-0 group-hover:opacity-100 p-1 text-orange hover:bg-orange/10 rounded transition-all"
                                            >
                                                <RotateCcw size={12} />
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] text-text-muted">
                                            <User size={10} />
                                            <span className="font-bold">{item.userName}</span>
                                            <span className="opacity-30">•</span>
                                            <span>{item.timestamp?.toDate ? new Date(item.timestamp.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Teď'}</span>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* API Key Modal */}
            <AnimatePresence>
                {showKeyModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowKeyModal(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-md bg-bg-dark border border-white/10 rounded-[2rem] p-8 shadow-2xl"
                        >
                            <div className="flex flex-col items-center text-center space-y-6">
                                <div className="w-16 h-16 bg-orange/10 rounded-2xl flex items-center justify-center text-orange">
                                    <Key size={32} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black uppercase tracking-tight mb-2">Nastavení API klíče</h3>
                                    <p className="text-text-muted text-sm leading-relaxed">
                                        Pro režim <strong>Live AI</strong> je vyžadován váš osobní Gemini API klíč.
                                        Klíč je uložen pouze ve vašem prohlížeči.
                                    </p>
                                </div>
                                <div className="w-full space-y-4">
                                    <div className="relative">
                                        <input
                                            type="password"
                                            placeholder="Vložte váš Gemini API klíč..."
                                            defaultValue={userApiKey}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    saveUserApiKey((e.target as HTMLInputElement).value);
                                                }
                                            }}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-orange/50 transition-all text-sm font-mono"
                                            id="api-key-input"
                                        />
                                    </div>
                                    <button
                                        onClick={() => {
                                            const val = (document.getElementById('api-key-input') as HTMLInputElement).value;
                                            saveUserApiKey(val);
                                        }}
                                        className="w-full bg-orange text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-glow hover:scale-[1.02] active:scale-[0.98] transition-all"
                                    >
                                        Uložit a aktivovat
                                    </button>
                                    <a
                                        href="https://aistudio.google.com/app/apikey"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 text-[10px] text-text-muted hover:text-orange transition-colors font-bold uppercase tracking-widest"
                                    >
                                        <Info size={12} /> Získat klíč zdarma (AI Studio)
                                    </a>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

const RotateCcw = ({ size, className }: { size?: number, className?: string }) => (
    <svg
        width={size || 24}
        height={size || 24}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
    </svg>
);
