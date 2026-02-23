import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mail,
    Trash2,
    X,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Phone,
    Calendar,
    MessageSquare,
    ChevronRight,
    Filter,
    Sparkles,
    Send,
    MessageCircle,
    Printer,
    PenTool,
    Search
} from 'lucide-react';
import { generateChatResponse } from '../../services/geminiService';
import { collection, query, getDocs, doc, deleteDoc, updateDoc, orderBy, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { AdminSidebar } from '../../components/admin/AdminSidebar';

interface InquiryData {
    id: string;
    name: string;
    email: string;
    phone: string;
    motor: string;
    message: string;
    status: 'new' | 'contacted' | 'resolved';
    timestamp: any;
}

export const AdminInquiries: React.FC = () => {
    const [inquiries, setInquiries] = useState<InquiryData[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [selectedInquiry, setSelectedInquiry] = useState<InquiryData | null>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [aiResponse, setAiResponse] = useState<string | null>(null);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [replyModalOpen, setReplyModalOpen] = useState(false);
    const [replyText, setReplyText] = useState('');

    useEffect(() => {
        loadInquiries();
    }, []);

    const loadInquiries = async () => {
        try {
            setLoading(true);
            const q = query(collection(db, 'inquiries'), orderBy('timestamp', 'desc'));
            const querySnapshot = await getDocs(q);

            const docs = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as InquiryData[];

            setInquiries(docs);
        } catch (error) {
            console.error('Error loading inquiries:', error);
            setMessage({ type: 'error', text: 'Nepodařilo se načíst poptávky' });
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = (inquiry: InquiryData) => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const date = inquiry.timestamp?.toDate?.()?.toLocaleDateString('cs-CZ') || new Date().toLocaleDateString('cs-CZ');
        const time = inquiry.timestamp?.toDate?.()?.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' }) || '';

        printWindow.document.write(`
            <html>
                <head>
                    <title>Zakázkový list - ${inquiry.name}</title>

                    <style>
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body { font-family: 'Outfit', sans-serif; padding: 0; color: #1a1a1a; line-height: 1.4; font-size: 11pt; }
                        .page { padding: 40px; width: 210mm; height: 297mm; position: relative; }
                        
                        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; border-bottom: 4px solid #ff7b00; padding-bottom: 15px; }
                        .brand { display: flex; align-items: center; gap: 15px; }
                        .brand-icon { width: 40px; height: 40px; bg: #ff7b00; background: #ff7b00; border-radius: 8px; }
                        .logo-text { font-size: 24pt; font-weight: 900; text-transform: uppercase; letter-spacing: -1px; }
                        .logo-text span { color: #ff7b00; }
                        
                        .title-box { text-align: right; }
                        .title-box h1 { font-size: 18pt; font-weight: 900; text-transform: uppercase; color: #ff7b00; }
                        .id-tag { font-size: 9pt; color: #666; font-weight: bold; }

                        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
                        
                        .section { margin-bottom: 15px; }
                        .section-header { 
                            background: #f8f8f8; 
                            padding: 6px 12px; 
                            font-weight: 900; 
                            text-transform: uppercase; 
                            font-size: 9pt; 
                            letter-spacing: 1px;
                            border-left: 4px solid #ff7b00;
                            margin-bottom: 10px;
                        }

                        .data-row { margin-bottom: 8px; }
                        .label { font-size: 8pt; color: #777; font-weight: bold; text-transform: uppercase; }
                        .value { font-size: 11pt; font-weight: 700; color: #000; }

                        .note-box { 
                            border: 1px solid #eee; 
                            padding: 12px; 
                            min-height: 80px; 
                            border-radius: 8px; 
                            background: #fafafa;
                            font-size: 10pt;
                        }
                        
                        .service-notes { 
                            border: 2px dashed #ddd; 
                            min-height: 180px; 
                            margin-top: 5px;
                            border-radius: 12px;
                            position: relative;
                        }
                        .service-notes::after {
                            content: 'PROSTOR PRO ZÁZNAM TECHNIKA';
                            position: absolute;
                            top: 50%;
                            left: 50%;
                            transform: translate(-50%, -50%);
                            font-weight: 900;
                            color: #eee;
                            font-size: 20pt;
                            letter-spacing: 5px;
                            white-space: nowrap;
                        }

                        .signatures { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 40px; }
                        .sig-line { border-top: 1px solid #000; padding-top: 8px; text-align: center; }
                        .sig-label { font-size: 8pt; font-weight: bold; text-transform: uppercase; }

                        .footer { 
                            position: absolute; 
                            bottom: 40px; 
                            left: 40px; 
                            right: 40px; 
                            border-top: 1px solid #eee; 
                            padding-top: 15px; 
                            display: flex;
                            justify-content: space-between;
                            font-size: 8pt;
                            color: #666;
                        }
                        .footer span { font-weight: bold; color: #333; }

                        @media print {
                            @page { margin: 0; size: A4; }
                            body { -webkit-print-color-adjust: exact; }
                        }
                    </style>
                </head>
                <body>
                    <div class="page">
                        <div class="header">
                            <div class="brand">
                                <div class="logo-text">Auto <span>Hájek</span></div>
                            </div>
                            <div class="title-box">
                                <h1>Zakázkový list</h1>
                                <div class="id-tag">REF: ${inquiry.id.slice(0, 8).toUpperCase()} | ${date} ${time}</div>
                            </div>
                        </div>

                        <div class="grid">
                            <div>
                                <div class="section">
                                    <div class="section-header">Zákazník</div>
                                    <div class="data-row">
                                        <div class="label">Jméno / Firma</div>
                                        <div class="value">${inquiry.name}</div>
                                    </div>
                                    <div class="data-row">
                                        <div class="label">Telefon</div>
                                        <div class="value">${inquiry.phone}</div>
                                    </div>
                                    <div class="data-row">
                                        <div class="label">E-mail</div>
                                        <div class="value">${inquiry.email || 'Nespecifikováno'}</div>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <div class="section">
                                    <div class="section-header">Předmět zakázky</div>
                                    <div class="data-row">
                                        <div class="label">Motor / Vozidlo</div>
                                        <div class="value">${inquiry.motor}</div>
                                    </div>
                                    <div class="data-row">
                                        <div class="label">Status systému</div>
                                        <div class="value" style="color: #ff7b00">NOVÁ POPTÁVKA</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="section">
                            <div class="section-header">Požadavek a poznámky</div>
                            <div class="note-box">
                                ${inquiry.message || 'Bez doplňujících informací.'}
                            </div>
                        </div>

                        <div class="section" style="margin-top: 25px;">
                            <div class="section-header">Servisní protokol / Záznamy technika</div>
                            <div class="service-notes"></div>
                        </div>

                        <div class="signatures">
                            <div class="sig-line">
                                <div class="sig-label">Převzal (YourBrand)</div>
                            </div>
                            <div class="sig-line">
                                <div class="sig-label">Objednatel (Zákazník)</div>
                            </div>
                        </div>

                        <div class="footer">
                            <div>Vrbí 630, 10001 City | <span>+1 (555) 123-4567</span></div>
                            <div><span>www.yourdomain.com</span> | info@yourdomain.com</div>
                        </div>
                    </div>
                    
                    <script>
                        window.onload = function() {
                            window.print();
                        };
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    const handleStatusChange = async (id: string, newStatus: string) => {
        setActionLoading(true);
        try {
            const docRef = doc(db, 'inquiries', id);
            await updateDoc(docRef, { status: newStatus });
            setInquiries(inquiries.map(inv => inv.id === id ? { ...inv, status: newStatus as any } : inv));
            if (selectedInquiry?.id === id) {
                setSelectedInquiry({ ...selectedInquiry, status: newStatus as any });
            }
            setMessage({ type: 'success', text: 'Stav poptávky aktualizován' });
        } catch (error) {
            console.error('Error updating status:', error);
            setMessage({ type: 'error', text: 'Chyba při aktualizaci stavu' });
        } finally {
            setActionLoading(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Opravdu chcete tuto poptávku smazat?')) return;

        setActionLoading(true);
        try {
            await deleteDoc(doc(db, 'inquiries', id));
            setInquiries(inquiries.filter(inv => inv.id !== id));
            setSelectedInquiry(null);
            setMessage({ type: 'success', text: 'Poptávka byla smazána' });
        } catch (error) {
            console.error('Error deleting inquiry:', error);
            setMessage({ type: 'error', text: 'Chyba při mazání poptávky' });
        } finally {
            setActionLoading(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const handleAiSearch = async () => {
        if (!selectedInquiry) return;
        setIsAiLoading(true);
        try {
            // Check for API key (same logic as AdminGemBot for simplicity, or just try)
            const settingsRef = doc(db, 'settings', 'gem_bot');
            const settingsSnap = await getDoc(settingsRef);
            const mode = settingsSnap.exists() ? settingsSnap.data().mode : 'demo';
            const userKey = localStorage.getItem('gemini_api_key');

            const prompt = `Hledám kompletní motor pro vozidlo/kód: ${selectedInquiry.motor} [${selectedInquiry.name}]. ${selectedInquiry.message}`;
            const systemPrompt = `Jsi specializovaný agent pro VymenMotor.cz. Vyhledej motor '${selectedInquiry.motor}' na Allegro.pl a poskytni detailní analýzu dostupnosti a ceny. Formátuj v Markdown.`;

            const response = await generateChatResponse(
                `${systemPrompt}\n\n${prompt}`,
                [],
                userKey || undefined,
                mode === 'demo'
            );

            setAiResponse(response);
        } catch (error) {
            console.error("AI Search Error:", error);
            setMessage({ type: 'error', text: 'Chyba při AI vyhledávání' });
        } finally {
            setIsAiLoading(false);
        }
    };

    const openReplyModal = () => {
        if (!selectedInquiry) return;
        setReplyText(`Dobrý den, ${selectedInquiry.name.split(' ')[0]},\n\nděkujeme za Vaši poptávku motoru ${selectedInquiry.motor}.\n\n[ZDE DOPLŇTE INFORMACE O DOSTUPNOSTI A CENĚ]\n\nS pozdravem,\nTým VymenMotor.cz\nTel: +1 (555) 123-4567`);
        setReplyModalOpen(true);
    };

    const filteredInquiries = inquiries.filter(inv => {
        const matchesSearch =
            inv.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inv.motor.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inv.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inv.phone.includes(searchTerm);

        const matchesStatus = filterStatus === 'all' || inv.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'Neznámé datum';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return new Intl.DateTimeFormat('cs-CZ', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-bg-dark flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-orange animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-bg-dark flex">
            <AdminSidebar badges={{ inquiries: inquiries.filter(i => i.status === 'new').length }} />


            <main className="flex-1 p-8 overflow-y-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                    <div>
                        <h2 className="text-4xl font-black uppercase tracking-tight mb-2">
                            Správa <span className="text-gradient">Poptávek</span>
                        </h2>
                        <p className="text-text-muted">Přehled všech poptávek od zákazníků.</p>
                    </div>
                </div>

                {/* Notifications */}
                <AnimatePresence>
                    {message && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className={`mb-8 p-4 rounded-2xl border flex items-center gap-3 ${message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'
                                }`}
                        >
                            {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                            <p className="font-bold">{message.text}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
                        <input
                            type="text"
                            placeholder="Hledat jméno, motor nebo telefon..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white outline-none focus:border-orange/50 transition-all font-bold"
                        />
                    </div>
                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-4 py-2">
                        <Filter size={18} className="text-text-muted" />
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="bg-transparent text-white outline-none font-bold cursor-pointer"
                        >
                            <option value="all">Všechny stavy</option>
                            <option value="new">Nové</option>
                            <option value="contacted">Kontaktováno</option>
                            <option value="resolved">Vyřešeno</option>
                        </select>
                    </div>
                </div>

                {/* Inquiries List */}
                <div className="grid grid-cols-1 gap-4">
                    {filteredInquiries.length > 0 ? (
                        filteredInquiries.map((inquiry) => (
                            <motion.div
                                key={inquiry.id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                onClick={() => setSelectedInquiry(inquiry)}
                                className={`glass-card p-6 border transition-all cursor-pointer group btn-magnetic ${selectedInquiry?.id === inquiry.id ? 'border-orange shadow-glow-sm bg-orange/5' : 'border-white/10 hover:border-white/30'
                                    }`}
                            >
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${inquiry.status === 'new' ? 'bg-orange/20 text-orange' :
                                            inquiry.status === 'contacted' ? 'bg-blue-500/20 text-blue-500' :
                                                'bg-green-500/20 text-green-500'
                                            }`}>
                                            <Mail size={24} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg">{inquiry.name}</h4>
                                            <p className="text-sm text-text-muted">{inquiry.motor}</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-4">
                                        <div className="text-right hidden md:block">
                                            <p className="text-xs text-text-muted uppercase font-black tracking-widest mb-1">Datum</p>
                                            <p className="text-sm font-bold">{formatDate(inquiry.timestamp)}</p>
                                        </div>
                                        <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border ${inquiry.status === 'new' ? 'bg-orange/10 border-orange/20 text-orange' :
                                            inquiry.status === 'contacted' ? 'bg-blue-500/10 border-blue-500/20 text-blue-500' :
                                                'bg-green-500/10 border-green-500/20 text-green-500'
                                            }`}>
                                            {inquiry.status === 'new' ? 'Nová' :
                                                inquiry.status === 'contacted' ? 'Kontakt' :
                                                    'Vyřízeno'}
                                        </div>
                                        <ChevronRight size={20} className="text-text-muted group-hover:text-white transition-colors" />
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10">
                            <Mail size={48} className="mx-auto text-white/10 mb-4" />
                            <p className="text-xl font-bold opacity-50">Nebyly nalezeny žádné poptávky.</p>
                        </div>
                    )}
                </div>
            </main>

            {/* AI Response Modal */}
            <AnimatePresence>
                {aiResponse && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setAiResponse(null)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-3xl bg-bg-dark border border-white/10 rounded-[2rem] p-8 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
                        >
                            <div className="flex justify-between items-center mb-6 pl-2">
                                <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
                                    <Sparkles className="text-orange" size={24} />
                                    AI <span className="text-gradient">Analýza trhu</span>
                                </h3>
                                <button
                                    onClick={() => setAiResponse(null)}
                                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                                <div className="prose prose-invert prose-orange max-w-none text-sm md:text-base leading-relaxed">
                                    <div className="whitespace-pre-wrap">{aiResponse}</div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-white/10 mt-6 flex justify-end">
                                <button
                                    onClick={() => {
                                        setReplyText(prev => prev + "\n\n" + aiResponse);
                                        setAiResponse(null);
                                        setReplyModalOpen(true);
                                    }}
                                    className="bg-orange text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-glow hover:scale-105 transition-transform flex items-center gap-2"
                                >
                                    <PenTool size={16} /> Použít v odpovědi
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Reply Modal */}
            <AnimatePresence>
                {replyModalOpen && selectedInquiry && (
                    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setReplyModalOpen(false)}
                            className="absolute inset-0 bg-black/90 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-bg-dark border border-white/10 rounded-[2rem] p-8 shadow-2xl flex flex-col h-[80vh]"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="text-2xl font-black uppercase tracking-tight">Odpověď zákazníkovi</h3>
                                    <p className="text-sm text-text-muted mt-1">Odeslání odpovědi pro: <span className="text-white font-bold">{selectedInquiry.name}</span></p>
                                </div>
                                <button
                                    onClick={() => setReplyModalOpen(false)}
                                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="flex-1 flex flex-col gap-4">
                                <textarea
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Napište odpověď..."
                                    className="flex-1 w-full bg-white/5 border border-white/10 rounded-xl p-6 text-white outline-none focus:border-orange/50 transition-all font-mono text-sm resize-none leading-relaxed"
                                />

                                <div className="flex gap-3 justify-end">
                                    <button
                                        onClick={() => {
                                            const subject = encodeURIComponent(`Re: Poptávka motoru ${selectedInquiry.motor} - VymenMotor.cz`);
                                            const body = encodeURIComponent(replyText);
                                            window.open(`mailto:${selectedInquiry.email}?subject=${subject}&body=${body}`, '_blank');
                                            handleStatusChange(selectedInquiry.id, 'contacted');
                                            setReplyModalOpen(false);
                                        }}
                                        className="bg-orange text-white px-8 py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-glow hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
                                    >
                                        <Send size={16} /> Odeslat E-mailem
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Inquiry Detail Modal */}
            <AnimatePresence>
                {selectedInquiry && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedInquiry(null)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-bg-dark border border-white/10 rounded-[2.5rem] p-8 md:p-12 shadow-2xl overflow-y-auto max-h-[90vh]"
                        >
                            <button
                                onClick={() => setSelectedInquiry(null)}
                                className="absolute top-6 right-6 text-text-muted hover:text-white transition-colors"
                            >
                                <X size={24} />
                            </button>

                            <div className="mb-10">
                                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border mb-4 ${selectedInquiry.status === 'new' ? 'bg-orange/10 border-orange/20 text-orange' :
                                    selectedInquiry.status === 'contacted' ? 'bg-blue-500/10 border-blue-500/20 text-blue-500' :
                                        'bg-green-500/10 border-green-500/20 text-green-500'
                                    }`}>
                                    {selectedInquiry.status === 'new' ? 'Nová poptávka' :
                                        selectedInquiry.status === 'contacted' ? 'Zákazník kontaktován' :
                                            'Vyřízeno'}
                                </div>
                                <h3 className="text-4xl font-black uppercase tracking-tight">{selectedInquiry.name}</h3>
                                <p className="text-orange font-bold text-lg mt-1">{selectedInquiry.motor}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-text-muted shrink-0">
                                            <Phone size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-text-muted uppercase font-black tracking-widest mb-1">Telefon</p>
                                            <a href={`tel:${selectedInquiry.phone}`} className="text-lg font-bold hover:text-orange transition-colors">
                                                {selectedInquiry.phone}
                                            </a>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-text-muted shrink-0">
                                            <Mail size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-text-muted uppercase font-black tracking-widest mb-1">E-mail</p>
                                            <a href={`mailto:${selectedInquiry.email}`} className="text-lg font-bold hover:text-orange transition-colors break-all">
                                                {selectedInquiry.email}
                                            </a>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-text-muted shrink-0">
                                            <Calendar size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-text-muted uppercase font-black tracking-widest mb-1">Datum přijetí</p>
                                            <p className="text-lg font-bold">
                                                {formatDate(selectedInquiry.timestamp)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-text-muted shrink-0">
                                            <MessageSquare size={20} />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-[10px] text-text-muted uppercase font-black tracking-widest mb-1">Zpráva</p>
                                            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-sm leading-relaxed max-h-48 overflow-y-auto mb-6">
                                                {selectedInquiry.message}
                                            </div>

                                            <p className="text-[10px] text-text-muted uppercase font-black tracking-widest mb-2">Rychlá odpověď</p>
                                            <div className="flex flex-wrap gap-2">
                                                <button
                                                    onClick={() => {
                                                        const msg = `Dobrý den, ${selectedInquiry.name.split(' ')[0]}, děkujeme za poptávku na motor ${selectedInquiry.motor}. Právě prověřujeme dostupnost a brzy se vám ozveme. S pozdravem, YourBrand.`;
                                                        window.open(`https://wa.me/${selectedInquiry.phone.replace(/\s+/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
                                                    }}
                                                    className="flex items-center gap-2 bg-green-500/10 hover:bg-green-500 text-green-500 hover:text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                                >
                                                    <MessageCircle size={14} /> WhatsApp
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        const subject = encodeURIComponent(`Poptávka motoru: ${selectedInquiry.motor}`);
                                                        const body = encodeURIComponent(`Dobrý den, ${selectedInquiry.name},\n\nděkujeme za Vaši poptávku ohledně motoru ${selectedInquiry.motor}.\n\nCena za tento motor je [DOPLNIT] a doprava po celé ČR je možná do [DOPLNIT] dnů.\n\nS pozdravem,\nYourBrand\nwww.yourdomain.com`);
                                                        window.open(`mailto:${selectedInquiry.email}?subject=${subject}&body=${body}`, '_blank');
                                                    }}
                                                    className="flex items-center gap-2 bg-orange/10 hover:bg-orange text-orange hover:text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                                >
                                                    <Send size={14} /> E-mail
                                                </button>
                                            </div>

                                            <div className="mt-6 pt-6 border-t border-white/5">
                                                <p className="text-[10px] text-text-muted uppercase font-black tracking-widest mb-3">AI Asistent</p>
                                                <button
                                                    onClick={handleAiSearch}
                                                    disabled={isAiLoading}
                                                    className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30 text-purple-300 hover:text-white hover:border-purple-500/50 transition-all font-bold text-sm flex items-center justify-center gap-2 group"
                                                >
                                                    {isAiLoading ? (
                                                        <Loader2 size={18} className="animate-spin" />
                                                    ) : (
                                                        <>
                                                            <Sparkles size={18} className="group-hover:text-purple-400 transition-colors" />
                                                            Analyzovat a vyhledat motor
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row gap-4">
                                <div className="flex-1 flex gap-2">
                                    <button
                                        onClick={openReplyModal}
                                        className="flex-1 bg-white/10 border border-white/20 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                                    >
                                        <MessageSquare size={16} /> Odpovědět
                                    </button>
                                    <button
                                        onClick={() => handlePrint(selectedInquiry)}
                                        className="px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all flex items-center gap-2 group"
                                    >
                                        <Printer size={18} className="group-hover:scale-110 transition-transform" />
                                        <span className="hidden xl:inline font-black text-xs uppercase tracking-widest text-text-muted group-hover:text-white transition-colors">Tisk</span>
                                    </button>
                                    <button
                                        onClick={() => handleStatusChange(selectedInquiry.id, 'contacted')}
                                        disabled={actionLoading || selectedInquiry.status === 'contacted'}
                                        className="flex-1 bg-blue-500/10 border border-blue-500/20 text-blue-500 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-all disabled:opacity-50"
                                    >
                                        Kontaktovat
                                    </button>
                                    <button
                                        onClick={() => handleStatusChange(selectedInquiry.id, 'resolved')}
                                        disabled={actionLoading || selectedInquiry.status === 'resolved'}
                                        className="flex-1 bg-green-500/10 border border-green-500/20 text-green-500 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-green-500 hover:text-white transition-all disabled:opacity-50"
                                    >
                                        Vyřízeno
                                    </button>
                                </div>
                                <button
                                    onClick={() => handleDelete(selectedInquiry.id)}
                                    disabled={actionLoading}
                                    className="px-6 py-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all disabled:opacity-50"
                                >
                                    <Trash2 size={24} />
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
