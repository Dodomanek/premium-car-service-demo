import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, X } from 'lucide-react';

export const CookieConsent: React.FC = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('cookie-consent');
        if (!consent) {
            const timer = setTimeout(() => setIsVisible(true), 2000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem('cookie-consent', 'accepted');
        setIsVisible(false);
    };

    const handleDecline = () => {
        localStorage.setItem('cookie-consent', 'declined');
        setIsVisible(false);
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="fixed bottom-6 left-6 right-6 md:left-auto md:right-32 md:w-[450px] z-[200]"
                >
                    <div className="glass-card p-8 border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] bg-black/60 backdrop-blur-3xl rounded-[2rem]">
                        <div className="flex gap-6 items-start mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-orange/20 flex items-center justify-center text-orange shrink-0 border border-orange/20">
                                <ShieldCheck size={24} />
                            </div>
                            <div>
                                <h4 className="text-white font-black uppercase tracking-tight text-lg mb-2">Nastavení soukromí</h4>
                                <p className="text-text-muted text-sm leading-relaxed">
                                    Používáme soubory cookie, abychom zajistili nejlepší zážitek z našich webových stránek a pro analytické účely.
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={handleAccept}
                                className="flex-1 bg-orange text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform shadow-glow-sm"
                            >
                                Přijmout vše
                            </button>
                            <button
                                onClick={handleDecline}
                                className="flex-1 bg-white/5 border border-white/10 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-colors"
                            >
                                Pouze nezbytné
                            </button>
                        </div>
                        <button
                            onClick={() => setIsVisible(false)}
                            className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
