import React, { useState, useEffect } from 'react';
import { trackVisit, trackSearch } from '../utils/analytics';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { SEO } from '../components/SEO';
import { Footer } from '../components/Footer';
import { Chatbot } from '../components/Chatbot';
import { motors, brandLogos } from '../data/motors';
import { Search, CheckCircle2, ChevronLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MotorDetailModal } from '../components/MotorDetailModal';
import { DPFModal } from '../components/DPFModal';
import { useCurrency } from '../context/CurrencyContext';
import type { Motor } from '../data/motors';

import { collection, query, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { getImageUrl } from '../utils/imageUtils';



export const MotorsPage: React.FC = () => {
    const { formatPrice } = useCurrency();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFuel, setSelectedFuel] = useState<string>('');
    const [selectedPower, setSelectedPower] = useState<string>('');
    const [selectedYear, setSelectedYear] = useState<string>('');
    const [selectedMotor, setSelectedMotor] = useState<Motor | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDPFModalOpen, setIsDPFModalOpen] = useState(false);
    const [motorsList, setMotorsList] = useState<Motor[]>(motors);

    useEffect(() => {
        const fetchMotors = async () => {
            try {
                const q = query(collection(db, 'motors'));
                const querySnapshot = await getDocs(q);
                let combinedMotors: Motor[] = [];

                if (!querySnapshot.empty) {
                    combinedMotors = querySnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    } as unknown as Motor));
                }

                // In-memory sort: newest first, items without createdAt at the end
                combinedMotors.sort((a, b) => {
                    const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
                    const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
                    return dateB.getTime() - dateA.getTime();
                });

                // If Firestore has motors, use them (they include seeded static ones)
                if (combinedMotors.length > 0) {
                    setMotorsList(combinedMotors);
                } else {
                    setMotorsList(motors);
                }
            } catch (err) {
                console.error("Error fetching motors:", err);
                setMotorsList(motors);
            }
        };
        fetchMotors();
        try { trackVisit('motors'); } catch (e) { console.warn("Analytics error", e); }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchTerm) trackSearch(searchTerm);
        }, 2000);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const openMotorDetail = (motor: Motor) => {
        setSelectedMotor(motor);
        setIsModalOpen(true);
    };

    const getLogoUrl = (logo: string) => {
        if (!logo) return '';
        if (logo.startsWith('http')) return logo;
        return `/${logo.replace(/^\//, '')}`;
    };

    const filteredMotors = React.useMemo(() => {
        return motorsList.filter(motor => {
            // Only show active motors
            if (motor.active === false) return false;

            const search = (searchTerm || '').toLowerCase();
            const motorName = (motor.name || '').toLowerCase();
            const motorBrand = (motor.brand || '').toLowerCase();
            const motorCode = (motor.code || '').toLowerCase();
            const motorPower = (motor.power || '').toLowerCase();
            const motorFuel = (motor.fuel || '').toLowerCase();
            const motorYear = (motor.year || '').toLowerCase();

            const matchesSearch = motorName.includes(search) ||
                motorBrand.includes(search) ||
                motorCode.includes(search) ||
                motorPower.includes(search) ||
                motorFuel.includes(search) ||
                (search === 'vw' && motorBrand.includes('volkswagen'));

            const matchesFuel = !selectedFuel || motorFuel === selectedFuel.toLowerCase();
            const matchesPower = !selectedPower || motorPower.includes(selectedPower.toLowerCase());
            const matchesYear = !selectedYear || motorYear.includes(selectedYear.toLowerCase());

            return matchesSearch && matchesFuel && matchesPower && matchesYear;
        });
    }, [motorsList, searchTerm, selectedFuel, selectedPower, selectedYear]);

    return (
        <div className="min-h-screen font-outfit bg-bg-dark">
            <SEO
                title="Katalog repasovaných a použitých motorů | Audi, BMW, Ford, VW skladem"
                description="Široký výběr prověřených motorů s písemnou zárukou až 6 měsíců. Dodávkové motory Ford Transit a Ranger, osobní motory pro vozy VW, Škoda a BMW. Nabízíme i výměnu na klíč přímo v našem servisu v YourCity."
                keywords="katalog motorů, prodej motorů, repasované motory, motory Ford Transit, výměna motoru se zárukou, použité motory Škoda, motory VW 2.0 TDI"
                canonical="https://www.yourdomain.com/motors"
            />
            <Navbar />

            <div className="pt-28 md:pt-40 pb-12 md:pb-20 container-full">
                <div className="mb-8 md:mb-12">
                    <Link to="/" className="inline-flex items-center gap-2 text-text-muted hover:text-orange transition-colors mb-6 md:mb-8 font-bold uppercase tracking-wider text-[10px] md:text-xs">
                        <ChevronLeft size={14} className="md:w-4 md:h-4" /> Zpět na hlavní stranu
                    </Link>
                    <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black uppercase tracking-tighter mb-6 md:mb-8 leading-[0.9]">
                        Katalog <span className="text-gradient">Motorů</span>
                    </h1>
                    <p className="text-text-muted text-base md:text-xl max-w-2xl leading-relaxed mb-12 md:mb-16 reveal">
                        Prověřené agregáty s dohledatelnou historií. Nabízíme kompletně repasované jednotky se zárukou i testované použité motory pro širokou škálu osobních a užitkových vozů.
                    </p>



                    {/* Renovation Process & Gallery */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 mb-20 lg:mb-32 items-start">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="space-y-10"
                        >
                            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter leading-tight">
                                Jak probíhá <br /><span className="text-orange">repase motoru</span> u nás?
                            </h2>
                            <div className="space-y-8">
                                {[
                                    { title: 'Chemické a mechanické čištění', desc: 'Odstranění karbonových usazenin v ultrazvukové lázni a dekarbonizace bloku i hlavy válců.' },
                                    { title: 'Strojní opracování', desc: 'Precizní broušení klikové hřídele, honování válců na tovární rozměry a srovnání dosedacích ploch.' },
                                    { title: 'Osazení novými komponenty', desc: 'Instalace nových pístních kladen, ložisek značek Kolbenschmidt/Glyco a kompletní sady těsnění Victor Reinz.' },
                                    { title: 'Revize ventilového rozvodu', desc: 'Broušení ventilových sedel, výměna gufer a tlaková zkouška těsnosti hlavy válců.' },
                                    { title: 'Zátěžový test a kontrola', desc: 'Kontrola průchodnosti mazacích kanálků a dynamický test tlaku oleje před expedicí.' }
                                ].map((item, idx) => (
                                    <div key={idx} className="flex gap-6 items-start group">
                                        <div className="w-10 h-10 rounded-full bg-orange/10 border border-orange/30 flex items-center justify-center text-orange font-black text-xs shrink-0 group-hover:bg-orange group-hover:text-white transition-all">
                                            {idx + 1}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-xl mb-1">{item.title}</h4>
                                            <p className="text-text-muted text-sm leading-relaxed">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 perspective-1000">
                            {[
                                '/images/service/service_1.jpeg',
                                '/images/service/service_2.jpeg',
                                '/images/service/service_3.jpeg',
                                '/images/service/service_4.jpeg',
                            ].map((img, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, scale: 0.9, rotateY: idx % 2 === 0 ? -10 : 10 }}
                                    whileInView={{ opacity: 1, scale: 1, rotateY: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.1, duration: 0.4 }}
                                    whileHover={{ scale: 1.05, z: 50 }}
                                    className={`rounded-3xl overflow-hidden border border-white/10 aspect-square shadow-2xl card-3d ${idx === 1 || idx === 2 ? 'sm:mt-8' : ''}`}
                                >
                                    <img src={img} alt="Detail práce" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-orange/20 to-transparent opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Brand Selection Panel */}
                    <div className="mb-12 md:mb-20">
                        <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight mb-6 md:mb-8">Vyberte značku</h3>
                        <div className="flex flex-wrap gap-3 md:gap-4">
                            {Object.entries(brandLogos).map(([brand, logo]) => (
                                <button
                                    key={brand}
                                    onClick={() => setSearchTerm(brand)}
                                    className={`p-3 md:p-4 rounded-xl border transition-all duration-500 flex items-center justify-center bg-white group btn-magnetic ripple logo-clamp relative ${searchTerm === brand ? 'border-orange shadow-glow-sm ring-4 ring-orange/10' : 'border-white/10'
                                        }`}
                                >
                                    <img
                                        src={getLogoUrl(logo)}
                                        alt={brand}
                                        className="w-full h-full object-contain grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500"
                                    />
                                    <div className="absolute inset-0 bg-orange/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Search & Advanced Filters */}
                    <div className="mb-12 md:mb-20 space-y-6 md:space-y-8">
                        <div className="relative max-w-4xl mx-auto group">
                            <Search className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 text-orange group-focus-within:scale-110 transition-transform w-5 h-5 md:w-7 md:h-7" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Hledat model, značku, kód motoru..."
                                className="w-full glass-morphism bg-white/5 border border-white/10 px-12 py-4 md:px-16 md:py-8 rounded-2xl md:rounded-3xl outline-none focus:border-orange/50 transition-all text-sm md:text-xl font-bold shadow-2xl"
                                autoFocus
                            />
                        </div>

                        {/* Dropdown Filters */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
                            <select
                                value={selectedFuel}
                                onChange={(e) => setSelectedFuel(e.target.value)}
                                className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none text-white font-bold transition-all focus:border-orange"
                            >
                                <option value="" className="bg-bg-dark text-white">Všechna paliva</option>
                                <option value="Diesel" className="bg-bg-dark text-white">Diesel</option>
                                <option value="Benzín" className="bg-bg-dark text-white">Benzín</option>
                                <option value="Hybrid" className="bg-bg-dark text-white">Hybrid</option>
                            </select>

                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none text-white font-bold transition-all focus:border-orange"
                            >
                                <option value="" className="bg-bg-dark text-white">Všechny roky</option>
                                <option value="2020" className="bg-bg-dark text-white">2020+</option>
                                <option value="2015" className="bg-bg-dark text-white">2015-2019</option>
                                <option value="2010" className="bg-bg-dark text-white">2010-2014</option>
                                <option value="2000" className="bg-bg-dark text-white">Před 2010</option>
                            </select>

                            <select
                                value={selectedPower}
                                onChange={(e) => setSelectedPower(e.target.value)}
                                className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none text-white font-bold transition-all focus:border-orange"
                            >
                                <option value="" className="bg-bg-dark text-white">Všechny výkony</option>
                                <option value="150kW" className="bg-bg-dark text-white">Nad 150kW</option>
                                <option value="100kW" className="bg-bg-dark text-white">100kW - 150kW</option>
                                <option value="0kW" className="bg-bg-dark text-white">Do 100kW</option>
                            </select>
                        </div>

                        <div className="flex flex-wrap justify-center gap-4">
                            {(selectedFuel || selectedPower || selectedYear) && (
                                <button
                                    onClick={() => {
                                        setSelectedFuel('');
                                        setSelectedPower('');
                                        setSelectedYear('');
                                        setSearchTerm('');
                                    }}
                                    className="px-6 py-3 rounded-full bg-orange/20 border border-orange/40 text-[10px] font-black hover:bg-orange transition-all uppercase tracking-widest text-orange hover:text-white"
                                >
                                    Zrušit všechny filtry
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    <AnimatePresence mode="popLayout">
                        {filteredMotors.length > 0 ? (
                            filteredMotors.map((motor, idx) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, scale: 0.9, y: 30 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.5, delay: idx * 0.05 }}
                                    key={`${motor.name}-${idx}`}
                                    className="glass-card p-6 md:p-8 border border-white/10 group hover:border-orange/20 transition-all duration-700 relative flex flex-col h-full card-3d shadow-glow-sm hover:shadow-glow"
                                >
                                    <div className="absolute top-6 right-6 z-10 flex flex-col items-end gap-2 px-1">
                                        {idx < 4 && (
                                            <motion.span
                                                initial={{ x: 10, opacity: 0 }}
                                                animate={{ x: 0, opacity: 1 }}
                                                className="bg-gradient-to-br from-orange to-red-600 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1 self-end"
                                            >
                                                <Sparkles size={8} className="text-white" /> Novinka
                                            </motion.span>
                                        )}
                                        <span className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full border shadow-xl backdrop-blur-md ${motor.type === 'Repasovaný' ? 'bg-orange text-white border-orange shadow-orange/20' : 'bg-black/80 text-white border-white/20'}`}>
                                            {motor.type}
                                        </span>
                                    </div>

                                    <div className="bg-white/5 rounded-3xl w-full aspect-square mb-6 flex items-center justify-center group-hover:bg-white/10 transition-all duration-700 overflow-hidden relative border border-white/5 p-4">
                                        <img
                                            src={getImageUrl(motor.image)}
                                            alt={motor.name}
                                            className="w-full h-full object-contain group-hover:scale-110 transition-all duration-700"
                                            onError={(e) => {
                                                e.currentTarget.src = '/engine-transparent-v2.jpg';
                                                e.currentTarget.onerror = null; // Prevent infinite loop
                                            }}
                                        />
                                    </div>

                                    <div className="flex items-center gap-4 mb-6">
                                        {motor.brand && brandLogos[motor.brand] && (
                                            <div className="bg-white p-2 rounded-xl w-12 h-12 flex items-center justify-center shadow-lg border border-white/10">
                                                <img
                                                    src={getLogoUrl(brandLogos[motor.brand])}
                                                    alt={motor.brand}
                                                    className="w-full h-full object-contain"
                                                    onError={(e) => (e.currentTarget.style.display = 'none')}
                                                />
                                            </div>
                                        )}
                                        <p className="text-[10px] text-orange font-black uppercase tracking-[0.2em]">{motor.brand || '---'}</p>
                                    </div>

                                    <h4 className="text-xl font-black mb-6 tracking-tight group-hover:text-orange transition-colors break-words">
                                        {motor.name}
                                    </h4>

                                    <div className="mt-auto pt-6 border-t border-white/5">
                                        <div className="flex justify-between items-end mb-6">
                                            <div>
                                                <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Cena</p>
                                                <span className="text-2xl font-black text-white group-hover:text-orange transition-colors">{formatPrice(motor.price)}</span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-xs font-bold text-green-400 flex items-center gap-1 justify-end bg-green-400/10 px-3 py-1 rounded-lg">
                                                    <CheckCircle2 size={12} /> {motor.stock}
                                                </span>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => openMotorDetail(motor)}
                                            className="w-full py-4 rounded-xl bg-white/5 border border-white/10 text-white font-black text-[10px] uppercase tracking-[0.2em] hover:bg-orange hover:border-orange transition-all duration-500 hover:shadow-glow-sm btn-magnetic ripple"
                                        >
                                            Detail Motoru
                                        </button>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="col-span-full py-32 text-center bg-white/5 rounded-[3rem] border border-dashed border-white/10">
                                <Search size={64} className="mx-auto text-white/20 mb-8" />
                                <h3 className="text-2xl font-black mb-4">Nenašli jsme žádný motor</h3>
                                <p className="text-text-muted max-w-md mx-auto">
                                    Zkuste upravit hledání nebo nás kontaktujte přímo. Mnoho motorů máme ve skladu a nejsou zatím na webu.
                                </p>
                                <button onClick={() => window.location.href = '/#contact-form'} className="mt-8 text-orange font-bold uppercase tracking-widest text-sm hover:underline">
                                    Kontaktovat nás
                                </button>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* News Badge: DPF Cleaning */}
            <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05 }}
                onClick={() => setIsDPFModalOpen(true)}
                className="fixed bottom-24 md:bottom-36 right-4 md:right-10 z-[60] cursor-pointer"
            >
                <div className="glass-morphism bg-orange/20 border border-orange/30 p-4 rounded-full flex items-center gap-4 shadow-2xl backdrop-blur-xl hover:border-orange transition-all duration-500 group">
                    <div className="w-12 h-12 bg-orange rounded-full flex items-center justify-center text-white shadow-glow group-hover:scale-110 transition-transform">
                        <Sparkles size={24} />
                    </div>
                    <div className="pr-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-orange">Novinka</p>
                        <p className="text-sm font-black text-white whitespace-nowrap">Čistíme filtry DPF</p>
                    </div>
                </div>
            </motion.div>

            {/* Motor Detail Modal */}
            <MotorDetailModal
                motor={selectedMotor}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />

            {/* DPF Detail Modal */}
            <DPFModal
                isOpen={isDPFModalOpen}
                onClose={() => setIsDPFModalOpen(false)}
            />

            {/* SEO Content Section / Word Count & Internal Links Boost */}
            <section className="py-24 bg-black/10 border-t border-white/5">
                <div className="container-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 text-sm text-text-muted/60 leading-relaxed">
                        <div className="space-y-4">
                            <h4 className="text-white font-black uppercase tracking-widest text-[10px] mb-6">Široká nabídka motorů</h4>
                            <p>
                                Náš katalog obsahuje stovky <strong>repasovaných a použitých motorů</strong> připravených k okamžité expedici. Specializujeme se na vznětové i zážehové agregáty pro osobní a užitkové vozy. Mezi nejžádanější patří motory pro <strong>Ford Transit (2.2 TDCi, 2.0 EcoBlue)</strong>, <strong>Volkswagen (2.0 TDI)</strong>, <strong>Audi (3.0 TDI)</strong> a <strong>BMW (N47, B47)</strong>.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-white font-black uppercase tracking-widest text-[10px] mb-6">Garance kvality</h4>
                            <p>
                                Každý motor v naší nabídce prošel technickou přejímkou. U repasovaných motorů garantujeme použití nových ložisek, kroužků a těsnění od renomovaných výrobců. Navíc poskytujeme <strong>písemnou záruku 6 měsíců</strong> bez omezení počtu ujetých kilometrů (při dodržení servisních podmínek).
                            </p>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-white font-black uppercase tracking-widest text-[10px] mb-6">Dostupnost a doprava</h4>
                            <p>
                                Většinu motorů držíme skladem v YourCity. Zajišťujeme bezpečnou dopravu po celé České republice i na Slovensko. Pokud hledáte konkrétní kód motoru, který v online katalogu nevidíte, neváhejte nám zaslat poptávku – naše skladové zásoby se mění denně.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-white font-black uppercase tracking-widest text-[10px] mb-6">Rychlá navigace</h4>
                            <ul className="grid grid-cols-2 gap-2 text-orange font-bold uppercase tracking-tighter text-[9px]">
                                <li><Link to="/" className="hover:text-white">Úvod</Link></li>
                                <li><Link to="/service" className="hover:text-white">Montáž</Link></li>
                                <li><Link to="/dpf" className="hover:text-white">DPF</Link></li>
                                <li><Link to="/faq" className="hover:text-white">Záruka</Link></li>
                                <li><Link to="/tech-guide" className="hover:text-white">Rádce</Link></li>
                                <li><Link to="/tech-questions" className="hover:text-white">Poradna</Link></li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
            <Chatbot />
        </div>
    );
};
