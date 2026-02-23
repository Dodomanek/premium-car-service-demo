import React, { useState, useEffect, lazy, Suspense } from 'react';
import { trackVisit } from '../utils/analytics';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { SEO } from '../components/SEO';
import { Footer } from '../components/Footer';
import { FordServiceSection } from '../components/FordServiceSection';
import { QualitySection } from '../components/QualitySection';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { CaseStudiesSection } from '../components/CaseStudiesSection';
import { SocialFeedSection } from '../components/SocialFeedSection';
// Lazy loaded heavy components
const Chatbot = lazy(() => import('../components/Chatbot').then(m => ({ default: m.Chatbot })));
import { motors, brandLogos } from '../data/motors';
import {
    Wrench,
    ShieldCheck,
    Truck,
    Phone,
    Mail,
    Search,
    CheckCircle2,
    Clock,
    Briefcase,
    ArrowRight,
    Sparkles,
    MapPin
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { MotorDetailModal } from '../components/MotorDetailModal';
import { DPFModal } from '../components/DPFModal';
// Lazy loaded heavy components
const EngineExplorer3D = lazy(() => import('../components/EngineExplorer3D').then(m => ({ default: m.EngineExplorer3D })));
import type { Motor } from '../data/motors';
import { collection, query, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { getImageUrl } from '../utils/imageUtils';
import { HeroVideoBackground } from '../components/HeroVideoBackground';
import { WorkshopReality } from '../components/WorkshopReality';
import { SmartFilter } from '../components/SmartFilter';
import { ServiceInquiryWizard } from '../components/ServiceInquiryWizard';
import { StructuredData } from '../components/StructuredData';
import { ResponsiveImage, SimpleResponsiveImage } from '../components/ResponsiveImage';

const HERO_IMAGE = '/premium_car_engine_hero.jpg';
const ENGINE_PRODUCT_IMAGE = '/engine-product.jpg';

// Scroll Reveal Component
const ScrollReveal: React.FC<{ children: React.ReactNode, delay?: number }> = ({ children, delay = 0 }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
        >
            {children}
        </motion.div>
    );
};

export const Home: React.FC = () => {
    const { formatPrice } = useCurrency();
    const { scrollY } = useScroll();


    const [selectedMotor, setSelectedMotor] = useState<Motor | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDPFModalOpen, setIsDPFModalOpen] = useState(false);
    const [motorsList, setMotorsList] = useState<Motor[]>(motors);
    const [displayMotors, setDisplayMotors] = useState<Motor[]>(motors);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        const fetchMotors = async () => {
            try {
                const q = query(collection(db, 'motors'));
                const querySnapshot = await getDocs(q);
                if (!querySnapshot.empty) {
                    const dbMotors = querySnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    } as unknown as Motor));
                    setMotorsList(dbMotors);
                }
            } catch (err) {
                console.error("Error fetching homepage motors:", err);
            }
        };
        fetchMotors();
    }, []);

    const openMotorDetail = (motor: Motor) => {
        setSelectedMotor(motor);
        setIsModalOpen(true);
    };

    useEffect(() => {
        trackVisit('home');
    }, []);

    const activeMotors = React.useMemo(() => motorsList.filter(m => m.active !== false), [motorsList]);

    // Parallax effects for Hero - Improved for cleaner transition
    // Disable completely fading out on mobile to prevent the page from darkening.
    const heroY = useTransform(scrollY, [0, 500], isMobile ? [0, 0] : [0, 250]);
    const heroOpacity = useTransform(scrollY, [0, 500], [1, isMobile ? 1 : 0]);
    const heroScale = useTransform(scrollY, [0, 500], [1, isMobile ? 1 : 0.98]);
    const textY = useTransform(scrollY, [0, 600], isMobile ? [0, 0] : [0, -150]);

    const team = [
        { name: 'John Doe', role: 'Majitel', phone: '+1 (555) 123-4567', image: '/images/team/davidhajek.jpg' },
        { name: 'Jane Smith', role: 'Obchodní zástupce', phone: '+1 (555) 234-5678', image: '/images/team/adamhajek.jpg' },
        { name: 'Robert Johnson', role: 'Obchodní zástupce', phone: '+1 (555) 345-6789', image: '/images/team/janfilip.jpg' },
        { name: 'Michael Brown', role: 'Obchodní zástupce', phone: '+1 (555) 456-7890', image: '/images/team/ondrejmoudry.jpg' },
        { name: 'William Davis', role: 'Obchodní zástupce Ford specialista', phone: '+1 (555) 567-8901', image: '/images/team/danielkainek.jpg' },
    ];

    const fadeInUp = {
        initial: { opacity: 0, y: 30 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.6 }
    };

    return (
        <div className="min-h-screen font-outfit">
            <SEO
                title="Repasované motory, Prodej motorů & Výměna | YourBrand"
                description="Specialisté na prodej a repase motorů. Nabízíme ověřené použité i repasované motory pro Audi, BMW, Ford, VW, Škoda. Zajišťujeme odbornou montáž a dopravu po celé ČR."
            />
            <StructuredData />
            <Navbar />

            {/* Hero Section */}
            <section id="home" className="relative min-h-screen flex flex-col justify-center overflow-hidden py-20">
                {/* Video Background (Desktop) */}
                <HeroVideoBackground />

                <motion.div
                    className="absolute inset-0 z-0 md:hidden"
                    style={{ opacity: heroOpacity }}
                >
                    <ResponsiveImage
                        src={HERO_IMAGE}
                        alt="Engine Hero"
                        className="w-full h-full object-cover opacity-30"
                        fetchPriority="high"
                        loading="eager"
                        sizes="100vw"
                        width={800}
                        height={600}
                        maxOptimizedSize={1024}
                    />
                </motion.div>

                <motion.div
                    className="absolute inset-0 z-[-1] hidden md:block"
                    style={{ y: heroY, opacity: heroOpacity }}
                >
                    <ResponsiveImage
                        src={HERO_IMAGE}
                        alt="Engine Hero Fallback"
                        className="w-full h-full object-cover opacity-20"
                        fetchPriority="high"
                        loading="eager"
                        sizes="100vw"
                        width={1920}
                        height={1080}
                        maxOptimizedSize={1024}
                    />
                </motion.div>

                <div className="absolute inset-0 bg-gradient-to-t from-bg-dark via-bg-dark/70 to-transparent z-0"></div>

                {/* High-tech grid overlay */}
                <div className="absolute inset-0 opacity-10 pointer-events-none bg-grid-orange-large"></div>

                {/* Glowing Orbs */}
                <motion.div
                    animate={{
                        x: [0, 50, 0],
                        y: [0, -50, 0],
                        scale: [1, 1.2, 1]
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-orange/10 blur-[120px] rounded-full"
                />
                <motion.div
                    animate={{
                        x: [0, -40, 0],
                        y: [0, 60, 0],
                        scale: [1, 1.1, 1]
                    }}
                    transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                    className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-500/5 blur-[120px] rounded-full"
                />

                <div className="container-full relative z-10 pt-32 md:pt-40">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                        style={{ y: textY, opacity: heroOpacity, scale: heroScale }}
                        className="max-w-6xl mx-auto text-center"
                    >
                        <motion.div
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            className="flex items-center justify-center gap-4 mb-8 md:mb-12"
                        >
                            <span className="h-px w-8 md:w-16 bg-gradient-to-r from-transparent to-orange shadow-glow-sm"></span>
                            <span className="text-orange font-bold tracking-[0.2em] md:tracking-[0.3em] text-[9px] md:text-xs uppercase drop-shadow-glow break-words text-center leading-relaxed">
                                SPECIALISTÉ NA VÝMĚNU A REPASI MOTORŮ OD ROKU 2015
                            </span>
                            <span className="h-px w-8 md:w-16 bg-gradient-to-l from-transparent to-orange shadow-glow-sm"></span>
                        </motion.div>

                        <h1 className="text-4xl min-[375px]:text-5xl sm:text-7xl md:text-[8rem] lg:text-[10rem] font-black mb-8 md:mb-12 leading-[0.85] tracking-[-0.05em] pb-4 perspective-1000 break-words">
                            <motion.span
                                className="block text-white mb-2 relative"
                                initial={{ opacity: 0, rotateX: 90, y: 100 }}
                                animate={{ opacity: 1, rotateX: 0, y: 0 }}
                                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                            >
                                <span className="relative z-10">REPASOVANÉ</span>
                                <span className="absolute inset-0 text-white/10 blur-2xl z-0 select-none">REPASOVANÉ</span>
                            </motion.span>
                            <motion.span
                                className="text-gradient-orange block italic transform-3d"
                                initial={{ opacity: 0, scale: 0.8, rotateY: -30, y: 100 }}
                                animate={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
                                transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
                            >
                                MOTORY
                            </motion.span>
                            <motion.div
                                className="flex flex-wrap justify-center gap-4 md:gap-8 mt-6 md:mt-10"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.2 }}
                            >
                                <span className="text-xl md:text-3xl font-black text-white/20 uppercase tracking-[0.5em] hover:text-orange/40 transition-colors cursor-default">PRODEJ</span>
                                <span className="text-xl md:text-3xl font-black text-white/20 uppercase tracking-[0.5em] hover:text-orange/40 transition-colors cursor-default">•</span>
                                <span className="text-xl md:text-3xl font-black text-white/20 uppercase tracking-[0.5em] hover:text-orange/40 transition-colors cursor-default">VÝMĚNA</span>
                                <span className="text-xl md:text-3xl font-black text-white/20 uppercase tracking-[0.5em] hover:text-orange/40 transition-colors cursor-default">•</span>
                                <span className="text-xl md:text-3xl font-black text-white/20 uppercase tracking-[0.5em] hover:text-orange/40 transition-colors cursor-default">MONTÁŽ</span>
                            </motion.div>
                        </h1>


                        <motion.div
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mb-16 md:mb-20"
                            initial="hidden"
                            animate="visible"
                            variants={{
                                visible: { transition: { staggerChildren: 0.12, delayChildren: 0.8 } }
                            }}
                        >
                            {[
                                {
                                    text: "Záruka na motory i převodovky — repasované: 6 měsíců, použité: 14 dní",
                                    icon: <ShieldCheck className="w-5 h-5" />,
                                    highlight: "Písemná Záruka"
                                },
                                {
                                    text: "Svoz a dovoz ve spolupráci s Via Assist kdekoliv v ČR",
                                    icon: <Truck className="w-5 h-5" />,
                                    highlight: "Svoz po ČR"
                                },
                                {
                                    text: "Kompletní výměna 'na klíč' od 20 – 50 000 Kč dle typu vozu",
                                    icon: <Wrench className="w-5 h-5" />,
                                    highlight: "Servis na Klíč"
                                },
                                {
                                    text: "Skladem 100+ motorů k okamžité expedici",
                                    icon: <Sparkles className="w-5 h-5" />,
                                    highlight: "Skladové Zásoby"
                                }
                            ].map((item, i) => (
                                <motion.div
                                    key={i}
                                    variants={{
                                        hidden: { opacity: 0, y: 20 },
                                        visible: { opacity: 1, y: 0 }
                                    }}
                                    whileHover={{ y: -5 }}
                                    className="glass-card group p-6 border border-white/[0.03] hover:border-orange/30 transition-all duration-500 cursor-default flex flex-col items-center text-center"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center text-orange group-hover:bg-orange group-hover:text-white transition-all duration-500 shadow-glow-sm mb-5">
                                        {item.icon}
                                    </div>
                                    <h3 className="text-[9px] font-black uppercase tracking-[0.25em] text-orange/80 group-hover:text-orange mb-3 transition-colors">{item.highlight}</h3>
                                    <p className="text-sm font-bold text-white/70 group-hover:text-white leading-relaxed transition-colors">
                                        {item.text}
                                    </p>
                                    <div className="mt-4 w-4 h-0.5 bg-orange/0 group-hover:w-8 group-hover:bg-orange/50 transition-all duration-500" />
                                </motion.div>
                            ))}
                        </motion.div>

                        <motion.div
                            className="flex flex-col sm:flex-row gap-4 md:gap-8 items-center justify-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, delay: 1.4 }}
                        >
                            <motion.a
                                href="#contact"
                                className="bg-orange px-8 py-5 md:px-12 md:py-6 rounded-xl md:rounded-2xl font-black text-lg md:text-xl flex items-center justify-center gap-4 shadow-[0_0_40px_rgba(255,123,0,0.4)] hover:shadow-[0_0_60px_rgba(255,123,0,0.6)] group relative overflow-hidden"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <span className="relative z-10 flex items-center gap-3">POPTAT MOTOR <ArrowRight className="group-hover:translate-x-2 transition-transform size-6" /></span>
                                <motion.div
                                    className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0"
                                    animate={{ x: ['-100%', '200%'] }}
                                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
                                />
                            </motion.a>

                            <a
                                href="#motors"
                                className="glass-morphism border border-white/20 px-8 py-5 md:px-12 md:py-6 rounded-xl md:rounded-2xl font-bold text-lg md:text-xl flex items-center justify-center gap-3 hover:bg-white/10 hover:border-white/40 transition-all text-white/80 hover:text-white"
                            >
                                <Search className="size-5" /> Vstoupit do katalogu
                            </a>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Smooth gradient mask - no hard cut between hero and content */}
            <div className="relative z-20 h-40 -mt-40 bg-gradient-to-b from-transparent to-bg-dark pointer-events-none" />

            {/* Main Benefits - compact horizontal strip */}
            <section className="pb-24 md:pb-32 relative z-20 bg-bg-dark">
                <div className="container-full">
                    {/* Section label */}
                    <div className="flex items-center gap-6 mb-20">
                        <div className="h-px flex-1 bg-white/5" />
                        <span className="text-[9px] font-black text-orange uppercase tracking-[0.5em]">Co získáte</span>
                        <div className="h-px flex-1 bg-white/5" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                        {[
                            { icon: <ShieldCheck className="w-7 h-7" />, title: 'Písemná Záruka', desc: 'Vztahuje se na všechny motory i převodovky. Použité zboží: 14 dní. Repasované motory: 6 měsíců bez omezení kilometrů.', num: '01' },
                            { icon: <Truck className="w-7 h-7" />, title: 'Svoz a Dovoz', desc: 'Ve spolupráci s Via Assist zajistíme vyzvednutí nepojízdného vozu kdekoliv v ČR a po opravě vám ho doručíme zpět.', num: '02' },
                            { icon: <Wrench className="w-7 h-7" />, title: 'Montáž na Klíč', desc: 'Kompletní výměna motoru v našem servisu od 20 – 50 000 Kč dle typu vozu.', num: '03' },
                        ].map((stat, idx) => (
                            <motion.div
                                key={stat.title}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: idx * 0.15, ease: [0.16, 1, 0.3, 1] }}
                                className="group relative flex gap-8 p-10 bg-white/[0.02] border border-white/[0.06] rounded-[2.5rem] hover:border-orange/30 hover:bg-white/[0.04] transition-all duration-500"
                            >
                                {/* Number accent */}
                                <span className="absolute top-6 right-6 text-[11px] font-black text-white/10 tracking-widest group-hover:text-orange/30 transition-colors">{stat.num}</span>

                                <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-orange/10 flex items-center justify-center text-orange group-hover:bg-orange group-hover:text-white transition-all duration-500 border border-orange/20 shadow-lg">
                                    {stat.icon}
                                </div>
                                <div className="flex flex-col justify-center">
                                    <h3 className="text-lg font-black mb-2 tracking-tight group-hover:text-orange transition-colors">{stat.title}</h3>
                                    <p className="text-text-muted text-sm leading-relaxed">{stat.desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Reality / Workshop Section */}
            <WorkshopReality />

            {/* Featured Motors Catalog */}
            <section id="motors" className="py-32 md:py-48 bg-bg-dark relative overflow-hidden flex flex-col items-center">
                {/* Dynamic background lighting */}
                <motion.div
                    animate={{
                        opacity: [0.3, 0.5, 0.3],
                        scale: [1, 1.2, 1]
                    }}
                    transition={{ duration: 10, repeat: Infinity }}
                    className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-orange/5 blur-[180px] rounded-full -mr-96"
                />

                <div className="container-full relative z-10">
                    <ScrollReveal>
                        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-12">
                            <div className="max-w-3xl">
                                <h2 className="text-4xl md:text-6xl lg:text-8xl font-black mb-4 md:mb-8 uppercase tracking-tighter italic">
                                    Skladové <span className="text-orange">Zásoby</span>
                                </h2>
                                <p className="text-text-muted text-2xl leading-relaxed">
                                    Aktuální nabídka nejžádanějších motorů připravených k montáži.
                                    Všechny agregáty prošly technickou kontrolou a jsou připraveny k expedici.
                                </p>
                            </div>

                        </div>

                        <SmartFilter
                            motors={activeMotors}
                            onFilterChange={setDisplayMotors}
                        />
                    </ScrollReveal>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 perspective-1000">
                        <AnimatePresence mode="popLayout">
                            {displayMotors.length > 0 ? (
                                displayMotors.slice(0, 6).map((motor, idx) => (
                                    <motion.div
                                        layout
                                        key={motor.name + idx}
                                        initial={{ opacity: 0, scale: 0.9, y: 50 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.9, y: -50 }}
                                        transition={{
                                            duration: 0.6,
                                            delay: idx * 0.08,
                                            ease: [0.16, 1, 0.3, 1]
                                        }}
                                        whileHover={{
                                            y: -15,
                                            rotateY: 4,
                                            rotateX: -4,
                                            transition: { duration: 0.4 }
                                        }}
                                        className="glass-card p-10 lg:p-12 border border-white/[0.08] group hover:border-orange/50 transition-all duration-500 relative flex flex-col h-full transform-3d cursor-pointer shadow-[0_20px_50px_rgba(0,0,0,0.4)]"
                                        onClick={() => openMotorDetail(motor)}
                                    >
                                        <div className="absolute top-10 right-10 z-10 flex flex-col items-end gap-3 px-2">
                                            {(idx === 0 || idx === 1) && (
                                                <motion.span
                                                    className="bg-orange text-white text-[8px] font-black uppercase tracking-[0.3em] px-5 py-2.5 rounded-full shadow-[0_0_20px_rgba(255,123,0,0.4)] flex items-center gap-2 self-end"
                                                >
                                                    <Sparkles size={12} className="text-white" /> NOVINKA
                                                </motion.span>
                                            )}
                                        </div>

                                        <motion.div
                                            className="bg-black/40 rounded-[2.5rem] h-96 mb-10 flex items-center justify-center group-hover:bg-black/60 transition-all duration-700 overflow-hidden relative border border-white/5 shadow-inner"
                                            whileHover={{ scale: 1.02 }}
                                        >
                                            <motion.img
                                                src={getImageUrl(motor.image) || ENGINE_PRODUCT_IMAGE}
                                                alt={motor.name}
                                                loading="lazy"
                                                className="w-full h-full object-contain filter contrast-[1.1] brightness-[1.1] drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)] p-10"
                                                whileHover={{ scale: 1.1, rotate: -2 }}
                                                transition={{ duration: 0.8, ease: "easeOut" }}
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-orange/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                            <div className="absolute bottom-6 left-6 flex gap-2">
                                                <span className="bg-white/5 backdrop-blur-md px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 border border-white/5 tracking-tighter italic">VÝMĚNNÝ SYSTÉM</span>
                                            </div>
                                        </motion.div>

                                        <div className="flex items-center gap-6 mb-8">
                                            <motion.div
                                                className="bg-white p-3 rounded-xl w-16 h-16 flex items-center justify-center shadow-lg border border-white/10"
                                                whileHover={{ rotate: 360, scale: 1.1 }}
                                                transition={{ duration: 0.6 }}
                                            >
                                                <img src={brandLogos[motor.brand]} alt={motor.brand} width={64} height={64} className="w-full h-full object-contain" />
                                            </motion.div>
                                            <p className="text-[10px] text-orange font-black uppercase tracking-[0.2em]">{motor.brand}</p>
                                        </div>

                                        <h4 className="text-2xl font-black mb-8 tracking-tight group-hover:text-orange transition-colors break-words">{motor.name}</h4>

                                        <div className="flex justify-between items-center mb-10 mt-auto flex-wrap gap-4">
                                            <div>
                                                <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Cena</p>
                                                <motion.span
                                                    className="text-2xl font-black text-white group-hover:text-orange transition-colors"
                                                    whileHover={{ scale: 1.1 }}
                                                >
                                                    {formatPrice(motor.price)}
                                                </motion.span>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Dostupnost</p>
                                                <span className="text-xs font-bold text-green-400 flex items-center gap-1 justify-end">
                                                    <motion.div
                                                        animate={{ scale: [1, 1.2, 1] }}
                                                        transition={{ duration: 2, repeat: Infinity }}
                                                    >
                                                        <CheckCircle2 size={12} />
                                                    </motion.div>
                                                    {motor.stock}
                                                </span>
                                            </div>
                                        </div>

                                        <motion.button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                openMotorDetail(motor);
                                            }}
                                            className="w-full py-5 rounded-2xl bg-white/5 border border-white/10 text-white font-black text-sm hover:bg-orange hover:border-orange transition-all duration-300 ripple"
                                            whileHover={{ scale: 1.02, boxShadow: "0 10px 30px rgba(255,123,0,0.3)" }}
                                            whileTap={{ scale: 0.98 }}
                                        >
                                            ZOBRAZIT DETAIL
                                        </motion.button>
                                    </motion.div>
                                ))
                            ) : (
                                <div className="col-span-full py-20 text-center">
                                    <Search size={48} className="mx-auto text-white/10 mb-6" />
                                    <p className="text-xl font-bold opacity-50">Nebyl nalezen žádný motor odpovídající vašemu hledání.</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="mt-20 text-center">
                        <Link to="/motors">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="bg-white/5 border border-white/10 px-12 py-5 rounded-full font-black text-lg hover:bg-orange hover:border-orange transition-all uppercase tracking-wider shadow-2xl"
                            >
                                Zobrazit všechny motory
                            </motion.button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* Trusted Brands Section */}
            <section className="py-24 bg-black/20">
                <div className="container-full">
                    <div className="text-center mb-32">
                        <h3 className="text-4xl font-black uppercase tracking-tighter mb-8">Pracujeme se <span className="text-orange">špičkovými značkami</span></h3>
                        <p className="text-text-muted text-xl">Motory pro všechny prémiové automobilky</p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-12 items-center">
                        {Object.keys(brandLogos).slice(0, 14).map((brand) => (
                            <motion.div
                                key={brand}
                                whileHover={{ scale: 1.1, y: -5 }}
                                className="group flex flex-col items-center gap-6 p-8 bg-white rounded-3xl border border-white/5 hover:border-orange/30 transition-all w-48 h-48 justify-center cursor-pointer shadow-xl"
                            >
                                <img src={brandLogos[brand]} alt={brand} className="w-20 h-20 object-contain filter grayscale group-hover:grayscale-0 transition-all duration-500" />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Services Section */}
            <section id="services" className="py-32 bg-black/40">
                <div className="container-full">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <ScrollReveal>
                            <div className="space-y-12">
                                <div>
                                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 uppercase tracking-tighter">Proč zvolit <br /><span className="text-orange">YourBrand?</span></h2>
                                    <p className="text-text-muted text-lg md:text-xl leading-relaxed">
                                        Jsme specializovaný servis na prodej, repase a výměny motorů s více než 10 lety zkušeností.
                                        Naším cílem je vyřešit vaši situaci komplexně, rychle a s plnou zárukou kvality.
                                    </p>
                                </div>

                                <div className="space-y-8">
                                    {[
                                        { icon: <Clock />, title: 'Rychlá Expedice', text: 'Většinu motorů držíme skladem. Expedujeme do 24 hodin, nebo naplánujeme okamžitý svoz vašeho vozu.' },
                                        { icon: <Briefcase />, title: 'Špičková Diagnostika', text: 'Používáme originální diagnostické nástroje pro správné kódování vstřikovačů a nastavení systémů po výměně.' },
                                        { icon: <ShieldCheck />, title: 'Transparentní Přístup', text: 'Vždy znáte přesný rozsah prací a cenu předem. Starý motor vracíte až po úspěšném oživení vašeho vozu.' },
                                    ].map((item) => (
                                        <div key={item.title} className="flex gap-6 group">
                                            <div className="w-14 h-14 rounded-2xl bg-orange/10 flex items-center justify-center text-orange group-hover:bg-orange group-hover:text-white transition-all duration-500 flex-shrink-0">
                                                {item.icon}
                                            </div>
                                            <div>
                                                <h4 className="text-xl font-bold mb-1">{item.title}</h4>
                                                <p className="text-text-muted leading-relaxed">{item.text}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-8">
                                    <Link to="/service" className="inline-flex items-center gap-4 bg-white/5 border border-white/10 px-10 py-5 rounded-2xl font-black text-sm hover:bg-orange hover:border-orange transition-all uppercase tracking-widest shadow-xl">
                                        Vše o našem servisu <ArrowRight size={20} />
                                    </Link>
                                </div>
                            </div>
                        </ScrollReveal>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            className="relative"
                        >
                            <div className="absolute -inset-10 bg-orange/10 blur-[100px] rounded-full opacity-50 animate-pulse"></div>
                            <ResponsiveImage
                                src="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&q=80&w=800&h=588"
                                alt="Modern business workshop"
                                className="rounded-[3rem] shadow-2xl relative z-10 border border-white/5 object-cover h-[500px] w-full"
                                sizes="(max-width: 1024px) 100vw, 50vw"
                            />
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Ford Service Section */}
            <FordServiceSection />

            <QualitySection />

            <Suspense fallback={<div className="h-[600px] bg-bg-dark/50 flex items-center justify-center">Načítání 3D modelu...</div>}>
                <EngineExplorer3D />
            </Suspense>

            <TestimonialsSection />

            <CaseStudiesSection />

            <SocialFeedSection />

            {/* Team Section */}
            <section id="team" className="py-20 md:py-32 bg-gradient-to-b from-bg-dark to-black/20">
                <div className="container-full text-center mb-16 md:mb-32">
                    <h2 className="text-4xl md:text-5xl lg:text-7xl font-black uppercase tracking-tighter mb-6 md:mb-8">Naši <span className="text-orange">Experti</span></h2>
                    <p className="text-text-muted text-xl max-w-2xl mx-auto leading-relaxed">Vždy připraveni vám odborně poradit a najít nejlepší řešení pro váš vůz.</p>
                </div>

                <div className="container-full">
                    <div className="flex flex-col md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                        {team.map((member, idx) => (
                            <motion.div
                                key={member.name}
                                {...fadeInUp}
                                transition={{ delay: idx * 0.1 }}
                                whileHover={{ y: -10 }}
                                className="glass-card p-8 flex flex-col items-center text-center group hover:border-orange/40 transition-all duration-500 relative overflow-hidden h-full"
                            >
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                                <div className="w-24 h-24 mx-auto mb-8 relative">
                                    <div className="absolute inset-0 bg-orange/20 rounded-full blur-xl group-hover:blur-2xl transition-all duration-500 opacity-50"></div>
                                    <div className="w-full h-full bg-gradient-to-br from-white/10 to-white/5 rounded-full border border-white/10 flex items-center justify-center relative z-10 text-xl font-black text-white/40 group-hover:text-white transition-colors overflow-hidden">
                                        {(member as any).image ? (
                                            <SimpleResponsiveImage src={(member as any).image} alt={member.name} className="w-full h-full object-cover" />
                                        ) : (
                                            member.name.split(' ').map(n => n[0]).join('')
                                        )}
                                    </div>
                                    <div className="absolute bottom-0 right-0 bg-green-500 border-4 border-bg-dark w-6 h-6 rounded-full z-20" title="Online / Ověřený expert"></div>
                                </div>

                                <h4 className="font-black text-xl mb-2 group-hover:text-orange transition-colors">{member.name}</h4>
                                <div className="min-h-[3rem] flex items-center justify-center mb-8 pb-8 border-b border-white/5 w-full">
                                    <p className="text-xs font-bold uppercase tracking-widest text-text-muted">{member.role}</p>
                                </div>

                                <div className="space-y-4">
                                    <a href={`tel:${member.phone.replace(/\s/g, '')}`} className="flex items-center justify-center gap-3 text-sm font-bold bg-white/5 hover:bg-orange hover:text-white py-3 px-4 rounded-xl transition-all group-hover:shadow-lg group-hover:shadow-orange/20 whitespace-nowrap">
                                        <Phone size={14} /> {member.phone}
                                    </a>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Section */}
            <section id="contact" className="py-20 md:py-32 bg-bg-dark border-t border-white/5 relative overflow-hidden">
                <div className="container-full">
                    <div className="flex flex-col-reverse lg:grid lg:grid-cols-2 gap-12 lg:gap-16">
                        <ScrollReveal>
                            <div className="space-y-8 md:space-y-12 px-6 lg:px-0">
                                <div>
                                    <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6 md:mb-8">Poptat <span className="text-orange">Motor</span></h2>
                                    <p className="text-xl text-text-muted leading-relaxed">
                                        Máte dotaz k motoru nebo potřebujete odbornou konzultaci?
                                        Stačí vyplnit formulář nebo nás kontaktovat přímo.
                                        Naši experti se vám ozvou v nejkratším možném čase.
                                    </p>
                                </div>

                                <div className="space-y-10">
                                    <a href="tel:+15551234567" className="flex gap-6 md:gap-8 items-center group">
                                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-3xl bg-orange/10 flex items-center justify-center text-orange group-hover:bg-orange group-hover:text-white transition-all duration-500">
                                            <Phone className="w-8 h-8 md:w-10 md:h-10" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] md:text-xs font-black text-text-muted uppercase tracking-[0.2em] mb-1">Rychlá linka</p>
                                            <p className="text-2xl md:text-3xl font-black group-hover:text-orange transition-colors tracking-tight">+1 (555) 123-4567</p>
                                        </div>
                                    </a>
                                    <a href="mailto:info@yourdomain.com?cc=admin@yourdomain.com" className="flex gap-6 md:gap-8 items-center group">
                                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-3xl bg-orange/10 flex items-center justify-center text-orange group-hover:bg-orange group-hover:text-white transition-all duration-500">
                                            <Mail className="w-8 h-8 md:w-10 md:h-10" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] md:text-xs font-black text-text-muted uppercase tracking-[0.2em] mb-1">Napište nám</p>
                                            <p className="text-2xl md:text-3xl font-black group-hover:text-orange transition-colors tracking-tight">info@yourdomain.com</p>
                                        </div>
                                    </a>
                                    <div className="flex gap-6 md:gap-8 items-center group">
                                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-3xl bg-orange/10 flex items-center justify-center text-orange group-hover:bg-orange group-hover:text-white transition-all duration-500">
                                            <MapPin className="w-8 h-8 md:w-10 md:h-10" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] md:text-xs font-black text-text-muted uppercase tracking-[0.2em] mb-1">Náš servis</p>
                                            <p className="text-2xl md:text-3xl font-black hover:text-orange transition-colors tracking-tight">123 Main St, City</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </ScrollReveal>

                        <motion.div
                            {...fadeInUp}
                            className="w-[100vw] relative left-1/2 -translate-x-1/2 lg:w-full lg:left-0 lg:translate-x-0"
                        >
                            <ServiceInquiryWizard />
                        </motion.div>

                    </div>
                </div>
            </section>

            {/* SEO Content Section / Atmospheric Transition */}
            <section className="relative pt-40 pb-24 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/40 -z-10" />

                {/* Subtle top separator */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4/5 h-px bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                <div className="container-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 text-sm text-text-muted/60 leading-relaxed">
                        <div className="space-y-4">
                            <h4 className="text-white font-black uppercase tracking-widest text-[10px] mb-6">Expertíza a kvalita</h4>
                            <p>
                                YourBrand je předním specialistou na <strong>repasované motory</strong> v České republice. Naše dlouholeté zkušenosti v oboru nám umožňují poskytovat špičkový servis pro značky jako <strong>Audi, BMW, Ford, Volkswagen, Škoda</strong> a mnoho dalších. Každý motor, který projde našima rukama, podléhá přísné kontrole kvality.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-white font-black uppercase tracking-widest text-[10px] mb-6">Komplexní služby</h4>
                            <p>
                                Nenabízíme pouze prodej, ale kompletní řešení "na klíč". Naše služby zahrnují <strong>výměnu motoru</strong> v našem certifikovaném servisu v YourCity, odbornou diagnostiku, <strong>čištění DPF filtrů</strong> a odtah poškozených vozidel z celé ČR i Slovenska. Vše s důrazem na rychlost a profesionalitu.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-white font-black uppercase tracking-widest text-[10px] mb-6">Záruka a důvěra</h4>
                            <p>
                                Na všechny naše repasované motory poskytujeme <strong>písemnou záruku 6 měsíců</strong>. Transparentnost je pro nás klíčová – vždy znáte přesný stav a původ motoru. Díky rozsáhlým skladovým zásobám jsme schopni expedovat většinu pohonných jednotek do 24 hodin od objednání.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-white font-black uppercase tracking-widest text-[10px] mb-6">Podporované značky</h4>
                            <p className="text-[9px]">
                                Zajišťujeme vysoce kvalitní <strong>repase motorů</strong> pro širokou škálu osobních a užitkových vozů. Mezi naše nejčastější realizace patří:
                                <span className="block mt-2 opacity-80 italic">
                                    Audi (A4, A6, Q7), BMW (320d, 530d, X5), Ford (Transit, Ranger, Custom, Mondeo), Volkswagen (Crafter, Transporter, Tiguan, Passat),
                                    Škoda (Octavia, Superb, Kodiaq), Mercedes-Benz (Sprinter, Vito), Iveco Daily, Renault Master, Opel Vivaro, Fiat Ducato a další.
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <Suspense fallback={null}>
                <Chatbot />
            </Suspense>
            <Footer />

            <AnimatePresence>
                {selectedMotor && (
                    <MotorDetailModal
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                        motor={selectedMotor}
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                <DPFModal
                    isOpen={isDPFModalOpen}
                    onClose={() => setIsDPFModalOpen(false)}
                />
            </AnimatePresence>

            {/* Floating WhatsApp Button */}
            <motion.a
                href="https://wa.me/420608184846"
                target="_blank"
                rel="noopener noreferrer"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="fixed bottom-8 left-8 z-[60] bg-[#25D366] text-white p-4 rounded-full shadow-[0_10px_30px_rgba(37,211,102,0.4)] flex items-center justify-center group"
            >
                <svg viewBox="0 0 24 24" className="w-8 h-8 fill-current">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-4.752 5.37h-.013c-1.61 0-3.188-.432-4.576-1.25l-.328-.196-3.414.896.912-3.328-.216-.343c-.901-1.433-1.378-3.097-1.378-4.809 0-4.94 4.026-8.966 8.971-8.966 2.394 0 4.643.933 6.335 2.628 1.691 1.693 2.623 3.943 2.623 6.336 0 4.942-4.027 8.97-8.974 8.97m8.975-19C19.141 1.201 16.591 0 13.903 0 8.354 0 3.843 4.512 3.84 10.063c0 1.774.463 3.504 1.341 5.025l-1.42 5.188 5.304-1.391c1.478.807 3.14 1.232 4.836 1.232h.013c5.548 0 10.059-4.513 10.063-10.065 0-2.69-.1044-5.217-2.633-6.918" />
                </svg>
                <span className="absolute left-full ml-4 bg-white text-black px-4 py-2 rounded-xl text-sm font-black whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-xl pointer-events-none">
                    Máte dotaz? Napište nám
                </span>
            </motion.a>
        </div >
    );
};
