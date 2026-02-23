import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { SEO } from '../components/SEO';
import { Footer } from '../components/Footer';
import { Chatbot } from '../components/Chatbot';
import { ChevronLeft, Package, Truck, Wrench, Info, MapPin, Car, Printer, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResponsiveImage } from '../components/ResponsiveImage';

const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.4 }
};

export const DPFPage: React.FC = () => {
    const [formData, setFormData] = useState({
        car: '',
        engine: '',
        name: '',
        phone: ''
    });
    const [showSticker, setShowSticker] = useState(false);

    const handleSticker = (e: React.FormEvent) => {
        e.preventDefault();
        setShowSticker(true);
    };

    return (
        <div className="min-h-screen font-outfit bg-bg-dark">
            <SEO
                title="Čištění a renovace DPF filtrů YourCity | Expresní služba s garancí"
                description="Profesionální hydrodynamické čištění filtrů pevných částic (DPF/FAP) technologií Air & Water. Odstraňujeme 99 % usazeného popílku a sazí bez rizika poškození. Odeslat můžete kurýrem z celé ČR, vyřízení do 24h."
                keywords="čištění DPF YourCity, renovace filtru pevných částic, oprava DPF filtru, FAP filtr čištění, mytí DPF, ucpaný filtr, dekarbonizace, DPF kurýrem"
                canonical="https://www.yourdomain.com/dpf"
            />
            <Navbar />

            <main className="pt-28 md:pt-40 pb-12 md:pb-20">
                <div className="container-full">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-12 md:mb-16"
                    >
                        <Link to="/" className="inline-flex items-center gap-2 text-text-muted hover:text-orange transition-colors mb-6 md:mb-8 font-bold uppercase tracking-wider text-[10px] md:text-xs">
                            <ChevronLeft size={14} className="md:w-4 md:h-4" /> Zpět na úvod
                        </Link>
                        <h1 className="text-4xl sm:text-5xl md:text-8xl font-black uppercase tracking-tighter mb-4 md:mb-8 leading-none">
                            Jak nám poslat <span className="text-gradient">DPF k čištění</span>
                        </h1>
                        <p className="text-text-muted text-base md:text-xl max-w-2xl leading-relaxed">
                            Obnovte plnou průchodnost vašeho filtru pevných částic pomocí hydrodynamického čištění.
                            Odstraňujeme až 99 % usazeného popílku a sazí bez narušení drahých kovů v jádru filtru.
                        </p>
                    </motion.div>

                    {/* DPF Configurator Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-12 mb-20 md:mb-32 items-start">
                        <motion.div {...fadeInUp} className="glass-card p-6 md:p-10 lg:p-14 border border-white/10">
                            <div className="flex items-center gap-4 md:gap-6 mb-6 md:mb-10">
                                <div className="w-12 h-12 md:w-16 md:h-16 bg-orange rounded-2xl flex items-center justify-center text-white shadow-glow-sm group-hover:shadow-glow transition-all">
                                    <Car size={24} className="md:w-8 md:h-8" />
                                </div>
                                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Konfigurátor <span className="text-gradient">poptávky</span></h2>
                            </div>

                            <form onSubmit={handleSticker} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">Značka a model vozu</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.car}
                                            onChange={(e) => setFormData({ ...formData, car: e.target.value })}
                                            placeholder="Např. Škoda Octavia III"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 focus:border-orange/50 outline-none transition-all font-bold"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">Motorizace (volitelné)</label>
                                        <input
                                            type="text"
                                            value={formData.engine}
                                            onChange={(e) => setFormData({ ...formData, engine: e.target.value })}
                                            placeholder="Např. 2.0 TDI 110kW"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 focus:border-orange/50 outline-none transition-all font-bold"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">Vaše jméno</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="Jméno a Příjmení"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 focus:border-orange/50 outline-none transition-all font-bold"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">Telefon</label>
                                        <input
                                            type="tel"
                                            required
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            placeholder="+420 123 456 789"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 focus:border-orange/50 outline-none transition-all font-bold"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-orange p-5 md:p-6 rounded-2xl font-black uppercase tracking-[0.2em] shadow-glow-sm hover:shadow-glow transition-all flex items-center justify-center gap-4 relative overflow-hidden btn-magnetic ripple text-sm md:text-base"
                                >
                                    <span className="relative z-10">Vygenerovat štítek pro odeslání</span> <Printer size={20} className="relative z-10 hidden md:block" />
                                </button>
                            </form>
                        </motion.div>

                        <div className="relative">
                            <AnimatePresence mode="wait">
                                {showSticker ? (
                                    <motion.div
                                        key="sticker"
                                        initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
                                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        className="bg-white text-black p-4 md:p-10 rounded-none border-[6px] md:border-[12px] border-black shadow-2xl relative font-mono"
                                    >
                                        <div className="border-b-4 border-black pb-4 md:pb-6 mb-6 md:mb-8 flex justify-between items-center">
                                            <div>
                                                <p className="text-[8px] md:text-[10px] font-black uppercase">Příjemce / Adresa pro zaslání:</p>
                                                <p className="text-lg md:text-2xl font-black">AUTO HÁJEK / VYMĚŇ MOTOR</p>
                                                <p className="text-base md:text-xl font-bold">456 Side St, 10001 City</p>
                                            </div>
                                            <div className="w-12 h-12 md:w-20 md:h-20 bg-black flex items-center justify-center text-white shrink-0">
                                                <Package size={24} className="md:w-10 md:h-10" />
                                            </div>
                                        </div>

                                        <div className="space-y-4 md:space-y-6">
                                            <div>
                                                <p className="text-[8px] md:text-[10px] font-black uppercase text-gray-500">Odesílatel / Zákazník:</p>
                                                <p className="text-lg md:text-2xl font-black">{formData.name}</p>
                                                <p className="text-base md:text-xl">{formData.phone}</p>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4 md:gap-8 border-t-2 border-black pt-4 md:pt-6">
                                                <div>
                                                    <p className="text-[8px] md:text-[10px] font-black uppercase text-gray-500">Vůz:</p>
                                                    <p className="text-base md:text-xl font-bold">{formData.car}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[8px] md:text-[10px] font-black uppercase text-gray-500">Motor:</p>
                                                    <p className="text-base md:text-xl font-bold">{formData.engine || 'Neuvedeno'}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-8 md:mt-12 pt-6 md:pt-8 border-t-4 border-dashed border-black text-center">
                                            <p className="text-[8px] md:text-[10px] font-black uppercase mb-2 md:mb-4">TENTO ŠTÍTEK NALEPTE NA KRABICI</p>
                                            <div className="bg-black text-white py-2 px-4 md:py-4 md:px-8 inline-block font-black tracking-[0.2em] md:tracking-[0.5em] text-lg md:text-xl">
                                                DPF-{Math.floor(Math.random() * 9000) + 1000}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => window.print()}
                                            className="absolute -bottom-20 left-0 w-full flex items-center justify-center gap-2 text-white font-bold hover:text-orange transition-colors"
                                        >
                                            <Download size={16} /> Stáhnout jako PDF a vytisknout
                                        </button>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="placeholder"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="h-full min-h-[300px] md:min-h-[400px] border-4 border-dashed border-white/10 rounded-[2rem] md:rounded-[3rem] flex flex-col items-center justify-center text-center p-6 md:p-12 mb-8 md:mb-0"
                                    >
                                        <Printer size={48} className="text-white/10 mb-4 md:mb-6 md:w-16 md:h-16" />
                                        <p className="text-text-muted font-bold text-sm md:text-base">Vyplňte údaje vlevo a váš štítek pro odeslání se zobrazí zde.</p>
                                        <p className="text-[10px] md:text-xs text-text-muted/50 mt-4 italic">Ušetříte čas při příjmu zakázky u nás na servisu.</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-20 md:mb-32">
                        {/* Step 1: Demontáž */}
                        <motion.div {...fadeInUp} className="glass-card p-6 md:p-10 lg:p-14 border border-white/10 group hover:border-orange/20 transition-all duration-700 card-3d shadow-glow-sm hover:shadow-glow">
                            <div className="w-12 h-12 md:w-16 md:h-16 bg-orange/10 rounded-2xl flex items-center justify-center text-orange mb-6 md:mb-8 group-hover:bg-orange group-hover:text-white transition-all shadow-[0_0_20px_rgba(255,123,0,0.1)]">
                                <Wrench size={24} className="md:w-8 md:h-8" />
                            </div>
                            <h3 className="text-2xl md:text-3xl font-black mb-4 md:mb-6 uppercase tracking-tight">1. Demontáž</h3>
                            <p className="text-text-muted leading-relaxed text-sm md:text-base">
                                Nechte si filtr demontovat ve svém oblíbeném servisu nebo svépomocí.
                                Ujistěte se, že z filtru jsou odstraněna všechna čidla a snímače tlaku (hrozí poškození při přepravě).
                            </p>
                        </motion.div>

                        {/* Step 2: Zabalení */}
                        <motion.div {...fadeInUp} transition={{ delay: 0.2 }} className="glass-card p-6 md:p-10 lg:p-14 border border-white/10 group hover:border-orange/20 transition-all duration-700 card-3d shadow-glow-sm hover:shadow-glow">
                            <div className="w-12 h-12 md:w-16 md:h-16 bg-orange/10 rounded-2xl flex items-center justify-center text-orange mb-6 md:mb-8 group-hover:bg-orange group-hover:text-white transition-all shadow-[0_0_20px_rgba(255,123,0,0.1)]">
                                <Package size={24} className="md:w-8 md:h-8" />
                            </div>
                            <h3 className="text-2xl md:text-3xl font-black mb-4 md:mb-6 uppercase tracking-tight">2. Zabalení</h3>
                            <p className="text-text-muted leading-relaxed text-sm md:text-base">
                                Filtr pečlivě zabalte do bublinkové fólie a vložte do pevné papírové krabice.
                                Volný prostor vyplňte tak, aby se filtr v krabici nehýbal. Štítek vygenerovaný výše nalepte na krabici.
                            </p>
                        </motion.div>

                        {/* Step 3: Odeslání */}
                        <motion.div {...fadeInUp} transition={{ delay: 0.4 }} className="glass-card p-6 md:p-10 lg:p-14 border border-white/10 group hover:border-orange/20 transition-all duration-700 card-3d shadow-glow-sm hover:shadow-glow">
                            <div className="w-12 h-12 md:w-16 md:h-16 bg-orange/10 rounded-2xl flex items-center justify-center text-orange mb-6 md:mb-8 group-hover:bg-orange group-hover:text-white transition-all shadow-[0_0_20px_rgba(255,123,0,0.1)]">
                                <Truck size={24} className="md:w-8 md:h-8" />
                            </div>
                            <h3 className="text-2xl md:text-3xl font-black mb-4 md:mb-6 uppercase tracking-tight">3. Odeslání</h3>
                            <p className="text-text-muted leading-relaxed text-sm md:text-base">
                                Balík zašlete jakýmkoliv přepravcem (PPL, DPD, Česká pošta, Zásilkovna) na naši adresu pro příjem zásilek.
                            </p>
                        </motion.div>
                    </div>

                    {/* Address Card */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
                        <motion.div {...fadeInUp} className="space-y-6 md:space-y-10">
                            <h2 className="text-3xl md:text-6xl font-black uppercase tracking-tighter leading-none">
                                Adresa pro <span className="text-gradient">zaslání filtru</span>
                            </h2>
                            <div className="glass-morphism p-6 md:p-12 rounded-[2rem] md:rounded-[2.5rem] border border-orange/30 bg-orange/5 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-orange/10 blur-3xl rounded-full"></div>
                                <div className="flex items-start gap-4 md:gap-8">
                                    <div className="w-12 h-12 md:w-16 md:h-16 bg-orange rounded-2xl flex items-center justify-center text-white shrink-0 shadow-glow">
                                        <MapPin size={24} className="md:w-8 md:h-8" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] md:text-xs font-black text-text-muted uppercase tracking-[0.2em] mb-2">Příjem zakázek DPF</p>
                                        <p className="text-2xl md:text-4xl font-black text-white leading-tight mb-2">Your Company Name</p>
                                        <p className="text-xl md:text-3xl font-bold text-orange">456 Side St</p>
                                        <p className="text-xl md:text-3xl font-bold text-orange">10001 City</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-6 items-center p-6 bg-white/5 rounded-2xl border border-white/10">
                                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-orange shrink-0">
                                    <Info size={24} />
                                </div>
                                <p className="text-sm text-text-muted">
                                    <strong>Důležité:</strong> Po vyčištění vám filtr zašleme zpět na dobírku (obvykle 1-3 pracovní dny u nás v servisu). O vyčištění vás budeme informovat.
                                </p>
                            </div>
                        </motion.div>

                        <motion.div
                            {...fadeInUp}
                            transition={{ delay: 0.3 }}
                            className="relative rounded-[2rem] md:rounded-[3rem] overflow-hidden border border-white/10"
                        >
                            <ResponsiveImage
                                src="https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80&w=1200"
                                alt="DPF Technology"
                                className="w-full h-[300px] md:h-[500px] object-cover opacity-60"
                                sizes="(max-width: 1024px) 100vw, 50vw"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-bg-dark via-transparent to-transparent"></div>
                            <div className="absolute bottom-6 left-6 p-6 md:bottom-10 md:left-10 md:p-10 glass-morphism rounded-3xl border border-white/10">
                                <p className="text-2xl md:text-4xl font-black text-white uppercase tracking-tight">Profi Čištění</p>
                                <p className="text-orange font-bold uppercase tracking-widest text-[10px] md:text-xs mt-2">Prémiová technologie Air&Water</p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </main>

            <Footer />
            <Chatbot />
        </div>
    );
};
