import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Award, Microscope } from 'lucide-react';

export const QualitySection: React.FC = () => {
    const pillars = [
        {
            icon: <ShieldCheck className="w-16 h-16" />,
            title: "Protokol kvality",
            desc: "Každý motor prochází 48-bodovou inspekcí s výstupním protokolem pro vaši stoprocentní jistotu."
        },
        {
            icon: <Award className="w-16 h-16" />,
            title: "OEM Komponenty",
            desc: "Při repasi používáme výhradně komponenty výrobců OE (Original Equipment) jako Victor Reinz, Kolbenschmidt nebo Glyco."
        },
        {
            icon: <Microscope className="w-16 h-16" />,
            title: "Digitální Diagnostika",
            desc: "Tolerance měříme s přesností na 0,001 mm pomocí kalibrovaných přístrojů Mitutoyo pro dosažení továrních vůlí."
        }
    ];

    return (
        <section className="py-32 md:py-48 bg-bg-dark relative overflow-hidden flex flex-col items-center">
            {/* Architectural Connecting Line */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-32 bg-gradient-to-b from-orange/50 to-transparent" />
            {/* Background elements for depth */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1500px] h-[800px] bg-orange/5 blur-[200px] rounded-full -z-10 pointer-events-none"></div>

            {/* Moving Grid in background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-grid-orange"></div>

            <div className="container-full">
                <div className="flex flex-col items-center text-center mb-48">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1 }}
                        className="mb-8"
                    >
                        <span className="text-orange font-black tracking-[0.8em] text-[10px] uppercase block border-2 border-orange/20 px-6 py-2 rounded-full">
                            Engineering Excellence
                        </span>
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="text-6xl md:text-8xl font-black uppercase tracking-tight mb-12 leading-none text-gradient"
                    >
                        Garance <br /> <span className="text-white">Bezpečnosti</span>
                    </motion.h2>
                    <div className="w-48 h-1 bg-gradient-to-r from-transparent via-orange to-transparent opacity-50"></div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 items-stretch perspective-1000">
                    {pillars.map((pillar, idx) => (
                        <motion.div
                            key={pillar.title}
                            initial={{ opacity: 0, rotateY: idx === 0 ? 30 : idx === 2 ? -30 : 0, y: 100 }}
                            whileInView={{ opacity: 1, rotateY: 0, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, delay: idx * 0.2, ease: [0.16, 1, 0.3, 1] }}
                            className="glass-card p-14 lg:p-20 flex flex-col items-center text-center group hover:border-orange/60 transition-all duration-700 transform-3d"
                        >
                            <div className="mb-12 w-40 h-40 rounded-[3rem] bg-orange/10 flex items-center justify-center text-orange group-hover:bg-orange group-hover:text-white transition-all duration-700 shadow-2xl relative overflow-hidden ring-1 ring-orange/20 group-hover:ring-white">
                                <motion.div
                                    className="absolute inset-0 bg-white/30 skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
                                />
                                {pillar.icon}
                            </div>

                            <h3 className="text-3xl font-black mb-8 tracking-tighter uppercase italic group-hover:text-orange transition-colors">
                                {pillar.title}
                            </h3>

                            <p className="text-text-muted text-xl leading-relaxed font-medium">
                                {pillar.desc}
                            </p>

                            <div className="mt-12 h-px w-0 group-hover:w-full bg-orange transition-all duration-700 opacity-30"></div>
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    className="mt-32 flex flex-col items-center gap-4 text-white/20"
                >
                    <span className="text-[10px] font-black uppercase tracking-[0.5em]">Pokračujte níže</span>
                    <motion.div
                        animate={{ y: [0, 10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-px h-12 bg-gradient-to-b from-orange to-transparent"
                    />
                </motion.div>
            </div>
        </section>
    );
};
