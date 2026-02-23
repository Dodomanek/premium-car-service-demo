import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, Cog, Wrench, Wind, BookOpen, HelpCircle, ShoppingBag, MessageSquare, Info } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

const LOGO_URL = "/your-brand-logo.png";

export const Navbar: React.FC = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { currency, setCurrency } = useCurrency();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navItems = [
        { label: 'DOMŮ', id: '/' },
        { label: 'MOTORY', id: '/motors' },
        { label: 'SERVIS', id: '/service' },
        { label: 'RÁDCE', id: '/tech-guide' },
        { label: 'KONTAKT', id: '/#contact' },
    ];

    return (
        <header className="fixed top-0 w-full z-50 transition-all duration-700">
            <motion.div
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className={`w-full transition-all duration-700 ${isScrolled ? 'py-4' : 'py-8'}`}
            >
                <nav className={`container-full mx-auto px-6 transition-all duration-700 ${isScrolled ? 'max-w-[1200px]' : 'max-w-full'}`}>
                    <div className={`relative flex justify-between items-center px-10 py-3 md:py-4 transition-all duration-700 ${isScrolled ? 'glass-card rounded-[2.5rem] border-white/10 bg-black/60 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-[40px]' : 'bg-transparent border-transparent'}`}>
                        <motion.a
                            href="/"
                            className="flex items-center gap-2 group relative z-10"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <img
                                src={LOGO_URL}
                                alt="YourBrand"
                                className={`w-auto transition-all duration-700 filter drop-shadow-[0_0_15px_rgba(255,123,0,0.2)] group-hover:drop-shadow-[0_0_25px_rgba(255,123,0,0.5)] ${isScrolled ? 'h-14 md:h-16' : 'h-18 md:h-22'}`}
                            />
                        </motion.a>

                        {/* Desktop Nav */}
                        <div className="hidden lg:flex items-center gap-10">
                            {navItems.map((item) => (
                                <a
                                    key={item.id}
                                    href={item.id}
                                    className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60 hover:text-white transition-colors duration-300 relative group py-2"
                                >
                                    {item.label}
                                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-orange group-hover:w-full transition-all duration-300 ease-out shadow-[0_0_10px_#FF7B00]"></span>
                                </a>
                            ))}

                            <div className="w-px h-6 bg-white/10 mx-2"></div>

                            <motion.button
                                onClick={() => setCurrency(currency === 'CZK' ? 'EUR' : 'CZK')}
                                className="bg-white/5 border border-white/10 px-5 py-2.5 rounded-full font-black text-[9px] tracking-[0.2em] uppercase hover:border-orange hover:text-orange transition-all shadow-inner"
                                whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,123,0,0.1)' }}
                                whileTap={{ scale: 0.9 }}
                            >
                                {currency}
                            </motion.button>

                            <motion.a
                                href="/#contact"
                                className="bg-orange px-10 py-5 rounded-full font-black text-[10px] tracking-[0.25em] flex items-center gap-3 shadow-[0_10px_40px_rgba(255,123,0,0.5)] group overflow-hidden relative"
                                whileHover={{ scale: 1.05, shadow: '0 15px 50px rgba(255,123,0,0.7)' }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <span className="relative z-10 text-white">POPTAT MOTOR</span>
                                <ArrowRight size={16} className="relative z-10 text-white group-hover:translate-x-1.5 transition-transform" />
                                <motion.div
                                    className="absolute inset-0 bg-white/30 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"
                                />
                                <div className="absolute inset-x-0 bottom-0 h-1 bg-black/20" />
                            </motion.a>
                        </div>

                        {/* Mobile Toggle */}
                        <button
                            className="lg:hidden text-white p-2 glass-card rounded-xl border border-white/10 hover:bg-white/10 active:scale-95 transition-all"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            aria-label="Toggle menu"
                        >
                            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </nav>
            </motion.div>

            {/* Mobile Menu - Portaled to body to escape parent transforms */}
            {typeof document !== 'undefined' && mobileMenuOpen && (
                <MobileMenu
                    isOpen={mobileMenuOpen}
                    onClose={() => setMobileMenuOpen(false)}
                    items={navItems}
                    currency={currency}
                    setCurrency={setCurrency}
                />
            )}
        </header>
    );
};

// Extracted Mobile Menu Component
import { createPortal } from 'react-dom';

const MobileMenu = ({ isOpen, onClose, currency, setCurrency }: any) => {
    // Comprehensive links replacing the former BottomNav
    const mobileLinks = [
        { label: 'Katalog motorů', id: '/motors', icon: Cog },
        { label: 'Servis a výměna', id: '/service', icon: Wrench },
        { label: 'Čištění DPF', id: '/dpf', icon: Wind },
        { label: 'Technický rádce', id: '/tech-guide', icon: BookOpen },
        { label: 'Časté dotazy', id: '/faq', icon: HelpCircle },
        { label: 'Náš e-shop', id: '/shop', icon: ShoppingBag },
        { label: 'Poradna', id: '/tech-questions', icon: MessageSquare },
        { label: 'O nás', id: '/', icon: Info },
    ];

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, x: '100%' }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: '100%' }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="fixed inset-0 z-[100] bg-bg-dark/95 backdrop-blur-2xl p-6 sm:p-8 flex flex-col pt-20"
                    style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
                >
                    {/* Header bar of mobile menu */}
                    <div className="absolute top-0 left-0 w-full p-6 sm:p-8 flex justify-between items-center bg-transparent border-b border-white/5">
                        <span className="text-white text-lg font-black tracking-widest uppercase">Menu</span>
                        <button
                            className="text-white p-3 glass-card rounded-full hover:bg-white/10 active:scale-90 transition-all shadow-[0_0_15px_rgba(255,123,0,0.1)]"
                            onClick={onClose}
                        >
                            <X size={24} />
                        </button>
                    </div>

                    <div className="flex-1 w-full max-w-sm mx-auto overflow-y-auto no-scrollbar mt-4 flex flex-col justify-start">
                        <div className="grid grid-cols-1 gap-2 w-full mt-4">
                            {mobileLinks.map((item: any, idx: number) => (
                                <motion.a
                                    key={item.id}
                                    href={item.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    onClick={onClose}
                                    className="flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 active:bg-white/10 transition-colors border border-transparent hover:border-white/10 group"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-orange group-hover:scale-110 transition-transform">
                                        <item.icon size={20} />
                                    </div>
                                    <span className="text-xl font-bold tracking-tight text-white/90 group-hover:text-white transition-colors">
                                        {item.label}
                                    </span>
                                </motion.a>
                            ))}
                        </div>

                        {/* Extraneous Controls */}
                        <div className="mt-8 pt-6 border-t border-white/10">
                            <span className="text-[10px] font-black uppercase text-text-muted tracking-[0.2em] block mb-4">Zvolte měnu</span>
                            <div className="flex gap-4">
                                <button onClick={() => setCurrency('CZK')} className={`flex-1 py-3 rounded-xl font-black transition-colors ${currency === 'CZK' ? 'bg-orange text-white' : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'}`}>CZK</button>
                                <button onClick={() => setCurrency('EUR')} className={`flex-1 py-3 rounded-xl font-black transition-colors ${currency === 'EUR' ? 'bg-orange text-white' : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'}`}>EUR</button>
                            </div>
                        </div>

                        <a href="/#contact" onClick={onClose} className="mt-8 mb-8 flex justify-center items-center gap-3 bg-orange w-full py-5 rounded-2xl font-black text-lg shadow-[0_10px_30px_rgba(255,123,0,0.3)] uppercase tracking-widest hover:scale-105 transition-transform active:scale-95 text-white">
                            Poptat Motor <ArrowRight size={20} />
                        </a>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
};
