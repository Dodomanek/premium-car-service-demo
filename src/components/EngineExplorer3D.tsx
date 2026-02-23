import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Activity, Microscope, Droplets, Wind, Thermometer, Layers } from 'lucide-react';

const techPoints = [
    {
        id: 'turbo',
        x: '75%',
        y: '35%',
        title: 'Turbodmychadlo',
        description: 'Repase ložisek a vyvážení rotoru na hodnoty přísnější než z výroby (0.5g/mm). Maximální plnící tlak bez ztrát.',
        icon: <Activity size={24} />
    },
    {
        id: 'injectors',
        x: '45%',
        y: '15%',
        title: 'Vstřikovače',
        description: 'Ultrazvukové čištění a testování rozprachu. Kalibrace dávkování paliva pro optimální spalování a výkon.',
        icon: <Droplets size={24} />
    },
    {
        id: 'head',
        x: '45%',
        y: '30%',
        title: 'Hlava Válců',
        description: 'Tlaková zkouška za tepla, srovnání rovinnosti s přesností 0.01mm, nové vodítka ventilů a gufera Viton.',
        icon: <Microscope size={24} />
    },
    {
        id: 'intake',
        x: '30%',
        y: '20%',
        title: 'Sání',
        description: 'Dekarbonizace sacího traktu a kontrola klapek. Zajištění dokonalého proudění vzduchu do spalovací komory.',
        icon: <Wind size={24} />
    },
    {
        id: 'block',
        x: '35%',
        y: '55%',
        title: 'Blok Motoru',
        description: 'Oceňování ovality válců, honování a kontrola rovinnosti dosedacích ploch. Základ pro dlouhou životnost.',
        icon: <Layers size={24} />
    },
    {
        id: 'manifold',
        x: '80%',
        y: '50%',
        title: 'Výfukové Svody',
        description: 'Kontrola prasklin a rovinnosti příruby. Zajištění těsnosti pro správnou funkci turba a emisního systému.',
        icon: <Thermometer size={24} />
    },
    {
        id: 'oilpan',
        x: '50%',
        y: '85%',
        title: 'Vana Motoru',
        description: 'Chemické čištění, kontrola olejového čerpadla a sacího koše. Nové těsnění pro eliminaci úniků oleje.',
        icon: <Settings size={24} />
    }
];

export const EngineExplorer3D = () => {
    const [activePoint, setActivePoint] = useState<string | null>(null);

    return (
        <section className="hidden md:flex py-32 bg-bg-dark relative overflow-hidden min-h-[900px] items-center">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[url('/premium_car_engine_hero.jpg')] bg-cover bg-center opacity-10 mix-blend-luminosity transform scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-bg-dark via-bg-dark/80 to-bg-dark/40" />
            <div className="absolute inset-0 bg-gradient-to-r from-bg-dark via-transparent to-bg-dark" />

            {/* Animated Grid */}
            <div className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                    backgroundImage: 'linear-gradient(rgba(255,123,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,123,0,0.1) 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                    maskImage: 'radial-gradient(circle at center, black 40%, transparent 80%)'
                }}
            />

            <div className="container-full relative z-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">

                    {/* Left Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4 }}
                    >
                        <div className="flex items-center gap-4 mb-8">
                            <span className="w-12 h-0.5 bg-orange shadow-[0_0_10px_#FF7B00]"></span>
                            <span className="text-orange font-black tracking-[0.3em] text-[10px] uppercase drop-shadow-glow animate-pulse">
                                TECH-CORE ANALÝZA
                            </span>
                        </div>

                        <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-8 leading-[0.9] italic">
                            Rentgenová <br /> <span className="text-gradient">Přesnost</span>
                        </h2>

                        <p className="text-text-muted text-xl leading-relaxed mb-12 max-w-xl">
                            Naše motory nejsou jen "opravené". Jsou znovuzrozené.
                            Používáme technologie z leteckého průmyslu pro detekci mikroskopických vad,
                            které lidské oko nevidí.
                        </p>

                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
                            {techPoints.map((point) => (
                                <motion.div
                                    key={point.id}
                                    className={`group flex items - start gap - 6 p - 6 rounded - 3xl border transition - all cursor - pointer ${activePoint === point.id ? 'bg-orange/10 border-orange/50 shadow-glow-sm' : 'bg-white/5 border-white/5 hover:bg-white/10'} `}
                                    onClick={() => setActivePoint(point.id)}
                                    whileHover={{ scale: 1.02 }}
                                >
                                    <div className={`w - 12 h - 12 rounded - xl flex items - center justify - center shrink - 0 transition - colors ${activePoint === point.id ? 'bg-orange text-white' : 'bg-white/10 text-white/50 group-hover:text-white'} `}>
                                        {point.icon}
                                    </div>
                                    <div>
                                        <h4 className={`text - lg font - black uppercase mb - 1 ${activePoint === point.id ? 'text-orange' : 'text-white'} `}>{point.title}</h4>
                                        <AnimatePresence>
                                            {activePoint === point.id && (
                                                <motion.p
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="text-sm text-text-muted leading-relaxed"
                                                >
                                                    {point.description}
                                                </motion.p>
                                            )}
                                        </AnimatePresence>
                                        {activePoint !== point.id && (
                                            <p className="text-[10px] text-text-muted uppercase tracking-widest mt-1">Zobrazit detail</p>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Right Interactive Visual */}
                    <div className="relative h-[700px] hidden lg:block">
                        {/* New Engine Image with Screen blending to remove black background */}
                        <div className="absolute inset-0 bg-[url('/engine-transparent-v2.jpg')] bg-contain bg-center bg-no-repeat drop-shadow-[0_20px_60px_rgba(0,0,0,0.8)] mix-blend-screen scale-125"></div>

                        {/* Interactive Hotspots */}
                        {techPoints.map((point) => (
                            <motion.div
                                key={point.id}
                                className="absolute cursor-pointer"
                                style={{ left: point.x, top: point.y }}
                                initial={{ scale: 0 }}
                                whileInView={{ scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.5 }}
                            >
                                <motion.button
                                    onClick={() => setActivePoint(point.id)}
                                    className="relative group"
                                    whileHover={{ scale: 1.2 }}
                                >
                                    <div className={`w - 8 h - 8 rounded - full border - 2 flex items - center justify - center transition - all ${activePoint === point.id ? 'bg-orange border-white shadow-[0_0_30px_#FF7B00]' : 'bg-black/50 border-orange/50 hover:border-orange'} `}>
                                        <div className={`w - 2 h - 2 rounded - full ${activePoint === point.id ? 'bg-white' : 'bg-orange'} animate - ping`} />
                                    </div>

                                    {/* Tooltip on hover/active */}
                                    <div className={`absolute left-full ml-4 top-1/2 -translate-y-1/2 w-48 bg-bg-dark/90 backdrop-blur-md border border-orange/30 p-4 rounded-xl pointer-events-none transition-all duration-300 ${activePoint === point.id ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'} `}>
                                        <h4 className="text-orange text-xs font-black uppercase tracking-widest mb-1">{point.title}</h4>
                                        <div className="h-0.5 w-8 bg-white/20"></div>
                                    </div>
                                </motion.button>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};
