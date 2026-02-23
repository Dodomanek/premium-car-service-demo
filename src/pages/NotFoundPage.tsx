import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SEO } from '../components/SEO';
import { Home, Search, Phone, ArrowRight, Wrench } from 'lucide-react';
import { motion } from 'framer-motion';

export const NotFoundPage: React.FC = () => {
    return (
        <div className="min-h-screen font-outfit bg-bg-dark">
            <SEO
                title="Stránka nenalezena (404) | YourBrand"
                description="Omlouváme se, ale stránka kterou hledáte neexistuje. Vraťte se na hlavní stránku nebo prohlédněte naši nabídku repasovaných motorů."
            />
            <Navbar />

            <div className="container-full py-32 min-h-[80vh] flex items-center justify-center">
                <div className="text-center max-w-4xl">
                    {/* Animated 404 */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        className="mb-12"
                    >
                        <motion.h1
                            className="text-[12rem] md:text-[18rem] font-black text-orange leading-none mb-4"
                            animate={{
                                textShadow: [
                                    "0 0 20px rgba(255,123,0,0.3)",
                                    "0 0 40px rgba(255,123,0,0.6)",
                                    "0 0 20px rgba(255,123,0,0.3)"
                                ]
                            }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            404
                        </motion.h1>

                        {/* Decorative engine icon */}
                        <motion.div
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 3, repeat: Infinity }}
                            className="inline-block mb-8"
                        >
                            <Wrench className="w-24 h-24 text-white/20" />
                        </motion.div>
                    </motion.div>

                    {/* Error message */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="mb-12"
                    >
                        <h2 className="text-4xl md:text-6xl font-black mb-6 uppercase tracking-tight">
                            Stránka <span className="text-orange">nenalezena</span>
                        </h2>
                        <p className="text-xl md:text-2xl text-text-muted mb-4 leading-relaxed max-w-2xl mx-auto">
                            Omlouváme se, ale stránka kterou hledáte neexistuje nebo byla přesunuta.
                        </p>
                        <p className="text-lg text-text-muted/70">
                            Možná jste se sem dostali přes starý odkaz nebo byla URL adresa zadána nesprávně.
                        </p>
                    </motion.div>

                    {/* Action buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="flex flex-col sm:flex-row gap-6 justify-center items-center"
                    >
                        <Link to="/">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="bg-orange px-10 py-5 rounded-2xl font-black text-lg flex items-center gap-3 shadow-[0_0_40px_rgba(255,123,0,0.4)] hover:shadow-[0_0_60px_rgba(255,123,0,0.6)] transition-all"
                            >
                                <Home size={20} /> Zpět na hlavní stránku
                            </motion.button>
                        </Link>

                        <Link to="/motors">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="glass-morphism border border-white/20 px-10 py-5 rounded-2xl font-bold text-lg flex items-center gap-3 hover:bg-white/10 hover:border-white/40 transition-all"
                            >
                                <Search size={20} /> Prohlédnout motory
                            </motion.button>
                        </Link>

                        <a href="tel:+15551234567">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="glass-morphism border border-white/20 px-10 py-5 rounded-2xl font-bold text-lg flex items-center gap-3 hover:bg-white/10 hover:border-white/40 transition-all"
                            >
                                <Phone size={20} /> Zavolat nám
                            </motion.button>
                        </a>
                    </motion.div>

                    {/* Helpful links */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="mt-20 pt-12 border-t border-white/10"
                    >
                        <h3 className="text-xl font-bold mb-6 text-white/60">Možná vás zajímá:</h3>
                        <div className="flex flex-wrap justify-center gap-4">
                            {[
                                { to: '/service', label: 'Naše služby' },
                                { to: '/dpf', label: 'Čištění DPF' },
                                { to: '/faq', label: 'Časté dotazy' },
                                { to: '/shop', label: 'E-shop' },
                            ].map((link) => (
                                <Link
                                    key={link.to}
                                    to={link.to}
                                    className="text-text-muted hover:text-orange transition-colors flex items-center gap-2 text-sm font-medium"
                                >
                                    <ArrowRight size={14} /> {link.label}
                                </Link>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            <Footer />
        </div>
    );
};
