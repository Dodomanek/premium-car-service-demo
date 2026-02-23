import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { SEO } from '../components/SEO';
import { Footer } from '../components/Footer';
import { MessageSquare, Send, User, Clock, CheckCircle2, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, updateDoc, doc, arrayUnion } from 'firebase/firestore';
import { db } from '../config/firebase';

interface Reply {
    author: string;
    text: string;
    timestamp: any;
    isAdmin: boolean;
}

interface Question {
    id: string;
    name: string;
    email: string;
    motor: string;
    question: string;
    status: 'pending' | 'answered' | 'closed';
    timestamp: any;
    replies: Reply[];
}

export const TechQuestionsPage: React.FC = () => {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        motor: '',
        question: ''
    });
    const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());
    const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const q = query(collection(db, 'techQuestions'), orderBy('timestamp', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const questionsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Question));
            setQuestions(questionsData);
        });

        return () => unsubscribe();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await addDoc(collection(db, 'techQuestions'), {
                ...formData,
                status: 'pending',
                timestamp: serverTimestamp(),
                replies: []
            });

            // Email notification via Wedos (PHP)
            try {
                await fetch("/send-mail-new.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        ...formData,
                        subject: `Technický dotaz: ${formData.motor}`,
                        message: formData.question
                    }),
                });
            } catch (emailError) {
                console.warn('Wedos email notification failed:', emailError);
            }

            // Backup to Netlify forms
            try {
                await fetch("/", {
                    method: "POST",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: new URLSearchParams({
                        ...formData,
                        'form-name': 'tech-questions',
                        'subject': `Technický dotaz (Netlify): ${formData.motor}`
                    } as any).toString(),
                });
            } catch (netlifyError) {
                console.warn('Netlify backup failed:', netlifyError);
            }

            setFormData({ name: '', email: '', motor: '', question: '' });
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 5000);
        } catch (error) {
            console.error('Error submitting question:', error);
            alert('Chyba při odesílání dotazu. Zkuste to prosím znovu.');
        } finally {
            setSubmitting(false);
        }
    };

    const toggleQuestion = (id: string) => {
        const newExpanded = new Set(expandedQuestions);
        if (newExpanded.has(id)) {
            newExpanded.delete(id);
        } else {
            newExpanded.add(id);
        }
        setExpandedQuestions(newExpanded);
    };

    const handleReply = async (questionId: string) => {
        const replyText = replyTexts[questionId]?.trim();
        if (!replyText) return;

        try {
            const questionRef = doc(db, 'techQuestions', questionId);
            await updateDoc(questionRef, {
                replies: arrayUnion({
                    author: 'Návštěvník',
                    text: replyText,
                    timestamp: new Date(),
                    isAdmin: false
                }),
                status: 'answered'
            });

            setReplyTexts({ ...replyTexts, [questionId]: '' });
        } catch (error) {
            console.error('Error adding reply:', error);
        }
    };

    const getStatusBadge = (status: string) => {
        const badges = {
            pending: { text: 'Čeká na odpověď', color: 'bg-orange/10 text-orange border-orange/20', icon: AlertCircle },
            answered: { text: 'Zodpovězeno', color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: CheckCircle2 },
            closed: { text: 'Uzavřeno', color: 'bg-white/5 text-text-muted border-white/10', icon: CheckCircle2 }
        };
        const badge = badges[status as keyof typeof badges] || badges.pending;
        const Icon = badge.icon;

        return (
            <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${badge.color}`}>
                <Icon size={12} /> {badge.text}
            </span>
        );
    };

    return (
        <div className="min-h-screen font-outfit bg-bg-dark text-white">
            <SEO
                title="Technické dotazy | YourBrand"
                description="Máte technický dotaz k vašemu motoru? Zeptejte se našich specialistů a získejte odbornou radu zdarma."
            />
            <Navbar />

            <div className="pt-32 pb-20 container-full">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-16"
                >
                    <h1 className="text-4xl sm:text-6xl md:text-8xl font-black uppercase tracking-tighter mb-8 leading-[0.9]">
                        Technické <span className="text-gradient">Dotazy</span>
                    </h1>
                    <p className="text-text-muted text-lg md:text-2xl max-w-3xl leading-relaxed">
                        Položte nám svůj technický dotaz a získejte odpověď od našich specialistů.
                        Diskuze je veřejná, takže vaše otázka může pomoci i ostatním.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-20">
                    {/* Question Form */}
                    <div className="lg:col-span-2">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass-card p-10 md:p-12 border border-white/10"
                        >
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 bg-orange/20 rounded-2xl flex items-center justify-center">
                                    <MessageSquare size={24} className="text-orange" />
                                </div>
                                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Položit dotaz</h2>
                            </div>

                            {showSuccess && (
                                <div className="mb-8 p-6 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-4">
                                    <CheckCircle2 size={24} className="text-green-400" />
                                    <p className="text-green-400 font-bold">Váš dotaz byl úspěšně odeslán! Odpovíme co nejdříve.</p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-black uppercase tracking-widest mb-3 text-text-muted">
                                            Vaše jméno *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl focus:border-orange focus:outline-none transition-colors"
                                            placeholder="Jan Novák"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-black uppercase tracking-widest mb-3 text-text-muted">
                                            Email *
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl focus:border-orange focus:outline-none transition-colors"
                                            placeholder="jan@email.cz"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-black uppercase tracking-widest mb-3 text-text-muted">
                                        Motor (značka, model, kód) *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.motor}
                                        onChange={(e) => setFormData({ ...formData, motor: e.target.value })}
                                        className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl focus:border-orange focus:outline-none transition-colors"
                                        placeholder="např. VW 2.0 TDI EA288, BMW N47, Škoda 1.2 TSI"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-black uppercase tracking-widest mb-3 text-text-muted">
                                        Váš dotaz *
                                    </label>
                                    <textarea
                                        required
                                        value={formData.question}
                                        onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                                        rows={6}
                                        className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl focus:border-orange focus:outline-none transition-colors resize-none"
                                        placeholder="Popište váš technický problém nebo dotaz co nejpodrobněji..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-5 bg-orange text-white font-black uppercase tracking-widest text-xs rounded-xl hover:bg-orange/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-glow flex items-center justify-center gap-3"
                                >
                                    {submitting ? 'Odesílám...' : (
                                        <>
                                            <Send size={18} />
                                            Odeslat dotaz
                                        </>
                                    )}
                                </button>
                            </form>
                        </motion.div>
                    </div>

                    {/* Info Sidebar */}
                    <div className="space-y-6">
                        <div className="glass-card p-8 border border-white/10 bg-gradient-to-br from-white/5 to-transparent">
                            <h3 className="text-xl font-black uppercase tracking-tight mb-6">Jak to funguje?</h3>
                            <div className="space-y-4">
                                {[
                                    { num: '1', text: 'Vyplňte formulář s vaším dotazem' },
                                    { num: '2', text: 'Náš technik vám odpoví do 24 hodin' },
                                    { num: '3', text: 'Můžete pokládat doplňující otázky' },
                                    { num: '4', text: 'Diskuze je veřejná pro všechny' }
                                ].map((step, i) => (
                                    <div key={i} className="flex items-start gap-4">
                                        <div className="w-8 h-8 bg-orange/20 rounded-full flex items-center justify-center text-orange font-black text-sm shrink-0">
                                            {step.num}
                                        </div>
                                        <p className="text-sm text-text-muted leading-relaxed pt-1">{step.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="glass-card p-8 border border-orange/20 bg-orange/5">
                            <h3 className="text-xl font-black uppercase tracking-tight mb-4">Potřebujete rychlou pomoc?</h3>
                            <p className="text-sm text-text-muted mb-6 leading-relaxed">
                                Pro naléhavé případy nás kontaktujte telefonicky nebo emailem.
                            </p>
                            <a href="/#contact-form" className="block w-full py-4 bg-orange text-center rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform">
                                Kontaktovat přímo
                            </a>
                        </div>
                    </div>
                </div>

                {/* Questions List */}
                <div>
                    <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-12">
                        Veřejné <span className="text-orange">diskuze</span>
                    </h2>

                    <div className="space-y-6">
                        {questions.length === 0 ? (
                            <div className="glass-card p-12 text-center border border-white/10">
                                <MessageSquare size={48} className="mx-auto mb-4 text-text-muted" />
                                <p className="text-text-muted text-lg">Zatím zde nejsou žádné dotazy. Buďte první!</p>
                            </div>
                        ) : (
                            questions.map((q) => (
                                <motion.div
                                    key={q.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="glass-card border border-white/10 overflow-hidden"
                                >
                                    <div
                                        className="p-8 cursor-pointer hover:bg-white/5 transition-colors"
                                        onClick={() => toggleQuestion(q.id)}
                                    >
                                        <div className="flex items-start justify-between gap-4 mb-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-3">
                                                    {getStatusBadge(q.status)}
                                                    <span className="text-xs text-text-muted font-bold uppercase tracking-widest flex items-center gap-2">
                                                        <Clock size={12} />
                                                        {q.timestamp?.toDate?.()?.toLocaleDateString('cs-CZ') || 'Právě teď'}
                                                    </span>
                                                </div>
                                                <h3 className="text-xl font-black mb-2">{q.motor}</h3>
                                                <p className="text-text-muted leading-relaxed">{q.question}</p>
                                            </div>
                                            <button className="text-orange">
                                                {expandedQuestions.has(q.id) ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                                            </button>
                                        </div>

                                        <div className="flex items-center gap-3 text-sm">
                                            <div className="w-8 h-8 bg-orange/10 rounded-full flex items-center justify-center">
                                                <User size={14} className="text-orange" />
                                            </div>
                                            <span className="font-bold">{q.name}</span>
                                            {q.replies?.length > 0 && (
                                                <span className="text-text-muted">• {q.replies.length} {q.replies.length === 1 ? 'odpověď' : 'odpovědi'}</span>
                                            )}
                                        </div>
                                    </div>

                                    {expandedQuestions.has(q.id) && (
                                        <div className="border-t border-white/10 bg-white/5 p-8">
                                            {/* Replies */}
                                            {q.replies?.length > 0 && (
                                                <div className="space-y-4 mb-6">
                                                    {q.replies.map((reply, idx) => (
                                                        <div key={idx} className={`p-6 rounded-2xl ${reply.isAdmin ? 'bg-orange/10 border border-orange/20' : 'bg-white/5 border border-white/10'}`}>
                                                            <div className="flex items-center gap-3 mb-3">
                                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${reply.isAdmin ? 'bg-orange/20' : 'bg-white/10'}`}>
                                                                    <User size={14} className={reply.isAdmin ? 'text-orange' : 'text-white'} />
                                                                </div>
                                                                <span className="font-bold text-sm">{reply.author}</span>
                                                                {reply.isAdmin && (
                                                                    <span className="text-[8px] font-black uppercase tracking-widest bg-orange px-2 py-1 rounded">Technik</span>
                                                                )}
                                                                <span className="text-xs text-text-muted ml-auto">
                                                                    {reply.timestamp?.toDate?.()?.toLocaleString('cs-CZ') || 'Právě teď'}
                                                                </span>
                                                            </div>
                                                            <p className="text-sm leading-relaxed">{reply.text}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Reply Form */}
                                            {q.status !== 'closed' && (
                                                <div className="flex gap-3">
                                                    <input
                                                        type="text"
                                                        value={replyTexts[q.id] || ''}
                                                        onChange={(e) => setReplyTexts({ ...replyTexts, [q.id]: e.target.value })}
                                                        placeholder="Napište doplňující otázku..."
                                                        className="flex-1 px-6 py-4 bg-white/5 border border-white/10 rounded-xl focus:border-orange focus:outline-none transition-colors"
                                                        onKeyPress={(e) => {
                                                            if (e.key === 'Enter') {
                                                                handleReply(q.id);
                                                            }
                                                        }}
                                                    />
                                                    <button
                                                        onClick={() => handleReply(q.id)}
                                                        className="px-6 py-4 bg-orange rounded-xl hover:bg-orange/80 transition-colors"
                                                    >
                                                        <Send size={18} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Hidden Netlify Form definition for Tech Questions */}
            <form name="tech-questions" data-netlify="true" hidden>
                <input type="text" name="name" />
                <input type="email" name="email" />
                <input type="text" name="motor" />
                <textarea name="question"></textarea>
                <input type="text" name="subject" />
            </form>

            <Footer />
        </div>
    );
};
