import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Phone, X } from 'lucide-react';

export const StickyCTA: React.FC = () => {
    const [isOpen, setIsOpen] = React.useState(false);

    return (
        <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end gap-4">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 20 }}
                        className="glass-card p-6 border border-white/20 shadow-[0_0_50px_rgba(0,0,0,0.5)] mb-2"
                    >
                        <div className="flex flex-col gap-4">
                            <a
                                href="tel:+15551234567"
                                className="flex items-center gap-4 bg-orange p-4 rounded-2xl font-black text-sm hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,123,0,0.3)]"
                            >
                                <Phone size={18} /> ZAVOLAT TEĎ
                            </a>
                            <a
                                href="#contact"
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl font-black text-sm hover:bg-white/20 transition-all border border-white/10"
                            >
                                <MessageSquare size={18} /> POPTÁVKOVÝ FORMULÁŘ
                            </a>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`w-20 h-20 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(255,123,0,0.4)] transition-all duration-500 ${isOpen ? 'bg-white text-orange rotate-90' : 'bg-orange text-white'}`}
            >
                {isOpen ? <X size={32} /> : <MessageSquare size={32} />}
                <motion.div
                    className="absolute inset-0 rounded-full bg-orange/20"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                />
            </motion.button>
        </div>
    );
};
