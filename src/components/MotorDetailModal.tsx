import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Phone, Wrench, ShieldCheck, Truck } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import type { Motor } from '../data/motors';
import { brandLogos } from '../data/motors';
import { getImageUrl } from '../utils/imageUtils';

interface MotorDetailModalProps {
    motor: Motor | null;
    isOpen: boolean;
    onClose: () => void;
}

export const MotorDetailModal: React.FC<MotorDetailModalProps> = ({ motor, isOpen, onClose }) => {
    const { formatPrice } = useCurrency();
    const [isZoomed, setIsZoomed] = React.useState(false);

    const handleQuoteRequest = () => {
        if (!motor) return;

        // Close modal
        onClose();

        // Scroll to contact section
        setTimeout(() => {
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
            } else {
                window.location.href = '/#contact';
            }

            // Pre-fill the motor field
            setTimeout(() => {
                const motorInput = document.querySelector('input[name="motor"]') as HTMLInputElement;
                if (motorInput) {
                    motorInput.value = `${motor.brand} ${motor.name} (${motor.type})`;
                    motorInput.focus();
                    // Trigger change event for React
                    const event = new Event('input', { bubbles: true });
                    motorInput.dispatchEvent(event);
                }
            }, 800);
        }, 300);
    };

    if (!motor) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-md"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-5xl bg-bg-dark border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl overflow-y-auto max-h-[90vh]"
                    >
                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 z-10 w-12 h-12 bg-white/5 hover:bg-orange hover:text-white rounded-full flex items-center justify-center transition-all duration-300 border border-white/10"
                        >
                            <X size={24} />
                        </button>

                        <div className="grid grid-cols-1 lg:grid-cols-2">
                            {/* Left Side: Image & Info */}
                            <div className="p-8 md:p-12 bg-white/5 flex flex-col items-center justify-center relative min-h-[400px]">
                                <div className="absolute top-8 left-8">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-white p-3 rounded-2xl w-16 h-16 flex items-center justify-center shadow-xl border border-white/10">
                                            <img src={brandLogos[motor.brand]} alt={motor.brand} className="w-full h-full object-contain" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-orange font-black uppercase tracking-[0.2em]">{motor.brand}</p>
                                            <h3 className="text-2xl font-black">{motor.name}</h3>
                                        </div>
                                    </div>
                                </div>

                                <div className="relative group cursor-zoom-in" onClick={() => setIsZoomed(true)}>
                                    <motion.img
                                        initial={{ rotate: -5, scale: 0.9 }}
                                        animate={{ rotate: 0, scale: 1 }}
                                        src={getImageUrl(motor.image)}
                                        alt={motor.name}
                                        className="w-full max-w-md object-contain drop-shadow-[0_20px_50px_rgba(255,123,0,0.2)]"
                                        onError={(e) => {
                                            e.currentTarget.src = '/engine-transparent-v2.jpg';
                                            e.currentTarget.onerror = null; // Prevent infinite loop
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-orange/0 group-hover:bg-orange/5 transition-all rounded-3xl" />
                                </div>

                                <div className="mt-12 w-full grid grid-cols-2 gap-4">
                                    <div className="glass-morphism p-4 rounded-2xl border border-white/5">
                                        <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Typ Motoru</p>
                                        <p className="font-bold text-orange">{motor.type}</p>
                                    </div>
                                    <div className="glass-morphism p-4 rounded-2xl border border-white/5">
                                        <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Dostupnost</p>
                                        <p className="font-bold text-green-400 flex items-center gap-2">
                                            <CheckCircle2 size={14} /> {motor.stock}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Right Side: Details & CTA */}
                            <div className="p-8 md:p-12 space-y-10">
                                <div>
                                    <h2 className="text-4xl font-black mb-4 uppercase tracking-tighter">Detailní <span className="text-orange">Informace</span></h2>
                                    <p className="text-text-muted leading-relaxed">
                                        Tento motor prošel kompletní inspekcí našimi experty. Garantujeme 100% funkčnost a shodu s uvedenými parametry. Součástí dodávky je veškerá potřebná dokumentace pro záruku.
                                    </p>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                                        <ShieldCheck className="text-orange shrink-0 mt-1" size={24} />
                                        <div>
                                            <p className="font-bold text-lg">Písemná Záruka</p>
                                            <p className="text-sm text-text-muted">
                                                {motor.type === 'Repasovaný'
                                                    ? 'Na generální opravy poskytujeme záruku 6 měsíců.'
                                                    : 'Na použité motory poskytujeme záruku na vyzkoušení (14-30 dní).'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                                        <Truck className="text-orange shrink-0 mt-1" size={24} />
                                        <div>
                                            <p className="font-bold text-lg">Doprava po celé ČR</p>
                                            <p className="text-sm text-text-muted">Doručíme motor vlastními vozy kamkoliv po ČR.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                                        <Wrench className="text-orange shrink-0 mt-1" size={24} />
                                        <div>
                                            <p className="font-bold text-lg">Odborná Montáž</p>
                                            <p className="text-sm text-text-muted">Možnost výměny přímo v našem specializovaném servisu.</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Tech Specs */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                        <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Výkon</p>
                                        <p className="font-bold text-white">{motor.power || 'N/A'}</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                        <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Rok výroby</p>
                                        <p className="font-bold text-white">{motor.year || 'N/A'}</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                        <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Palivo</p>
                                        <p className="font-bold text-white">{motor.fuel || 'Diesel'}</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                        <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Kód motoru</p>
                                        <p className="font-bold text-white uppercase">{motor.code || 'N/A'}</p>
                                    </div>
                                </div>

                                {/* Video Reference */}
                                <div className="p-8 rounded-[2rem] bg-orange/5 border border-orange/20 relative overflow-hidden group">
                                    <div className="relative z-10 flex flex-col items-center text-center">
                                        <div className="w-16 h-16 bg-orange rounded-full flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform cursor-pointer shadow-glow">
                                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 ml-1"><path d="M8 5v14l11-7z" /></svg>
                                        </div>
                                        <p className="font-black uppercase tracking-widest text-xs">Video: Test běhu motoru</p>
                                        <p className="text-[10px] text-text-muted mt-2">Ukázka motoru na zkušební stolici (přede jako kočka)</p>
                                    </div>
                                    <div className="absolute inset-0 opacity-10 bg-[url('/images/engine-video-bg.jpg')] bg-cover bg-center"></div>
                                </div>

                                <div className="pt-6 border-t border-white/10">
                                    <div className="flex justify-between items-end mb-8">
                                        <div>
                                            <p className="text-xs text-text-muted uppercase font-bold mb-1">Cena Bez DPH</p>
                                            <span className="text-4xl font-black text-white">{formatPrice(motor.price)}</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <button
                                            onClick={handleQuoteRequest}
                                            className="bg-orange py-5 rounded-2xl font-black text-lg hover:shadow-orange/30 hover:scale-[1.02] transform transition-all duration-300"
                                        >
                                            POPTAT MOTOR
                                        </button>
                                        <a href="tel:+15551234567" className="glass-morphism border border-white/10 py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-white/10 transition-all">
                                            <Phone size={20} /> ZAVOLAT
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Image Zoom Portal */}
            <AnimatePresence>
                {isZoomed && motor && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 p-4 md:p-12"
                        onClick={() => setIsZoomed(false)}
                    >
                        <button
                            onClick={() => setIsZoomed(false)}
                            className="absolute top-8 right-8 z-[210] w-12 h-12 bg-white/10 hover:bg-orange text-white rounded-full flex items-center justify-center transition-all border border-white/10"
                        >
                            <X size={24} />
                        </button>

                        <motion.img
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            src={getImageUrl(motor.image)}
                            alt={motor.name}
                            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl shadow-orange/20"
                            onError={(e) => {
                                e.currentTarget.src = '/engine-transparent-v2.jpg';
                                e.currentTarget.onerror = null; // Prevent infinite loop
                            }}
                        />

                        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 text-xs font-bold uppercase tracking-widest bg-white/5 px-6 py-3 rounded-full border border-white/10 backdrop-blur-md">
                            Kliknutím kamkoliv zavřete
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </AnimatePresence>
    );
};
