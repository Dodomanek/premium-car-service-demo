import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DPFModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const DPFModal: React.FC<DPFModalProps> = ({ isOpen, onClose }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/90 backdrop-blur-xl"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="relative max-w-4xl w-full flex flex-col items-center gap-8"
                    >
                        <button
                            onClick={onClose}
                            className="absolute -top-16 right-0 w-12 h-12 bg-white/10 hover:bg-orange rounded-full flex items-center justify-center text-white transition-all shadow-2xl"
                        >
                            <X size={24} />
                        </button>
                        <div className="relative group">
                            <img
                                src="/dpf_cleaning.jpg"
                                alt="Čištění DPF filtrů"
                                className="w-full h-auto rounded-[2rem] shadow-[0_0_50px_rgba(255,123,0,0.3)] border border-white/10"
                            />
                        </div>
                        <Link
                            to="/dpf"
                            onClick={onClose}
                            className="bg-orange text-white px-12 py-5 rounded-2xl font-black text-xl shadow-glow hover:scale-105 transition-transform uppercase tracking-wider"
                        >
                            Chci si nechat vyčistit DPF
                        </Link>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
