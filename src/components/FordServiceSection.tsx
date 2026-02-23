import React from 'react';
import { motion } from 'framer-motion';
import { Truck, Wrench, Phone, Search, CheckCircle2, ArrowRight } from 'lucide-react';

const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
};

const services = [
    {
        id: 'dodavky',
        badge: 'Ford Dodávky',
        subtitle: 'Transit · Transit Custom · Transit Connect',
        icon: Truck,
        color: 'from-blue-500/10 to-orange/5',
        items: [
            {
                title: 'Výměna motorů',
                desc: 'Kompletní výměna motoru včetně demontáže starého a montáže nového agregátu. Pouze ověřené a kvalitní motory.'
            },
            {
                title: 'Generální opravy',
                desc: 'Repase motoru ve vašem vozidle — výměna pístů, ložisek, těsnění a dalších komponentů. S písemnou zárukou.'
            },
            {
                title: 'Diagnostika a servis',
                desc: 'Profesionální diagnostika originálním vybavením. Servis turbodmychadel a vstřikovacích systémů.'
            }
        ],
        price: '20 000 – 50 000',
        priceNote: 'cena dle rozsahu a typu opravy'
    },
    {
        id: 'ranger',
        badge: 'Ford Ranger',
        subtitle: 'Všechny generace · 2.2 TDCi · 3.2 TDCi',
        icon: Wrench,
        color: 'from-orange/10 to-orange/5',
        items: [
            {
                title: 'Specialita na 2.2 a 3.2 TDCi',
                desc: 'Máme skladem repasované i použité motory pro Ford Ranger s garancí kvality a funkčnosti.'
            },
            {
                title: 'Montáž na klíč',
                desc: 'Kompletní servis včetně výměny oleje, filtrů, těsnění. Po montáži provedeme kontrolu a testovací jízdu.'
            },
            {
                title: 'Záruka a podpora',
                desc: 'Na všechny naše práce poskytujeme písemnou záruku. Jsme vám k dispozici při jakýchkoliv potřebách.'
            }
        ],
        price: '20 000 – 50 000',
        priceNote: 'cena dle rozsahu a typu opravy'
    }
];

const steps = [
    { step: '01', title: 'Konzultace', description: 'Telefonicky nebo emailem — probereme vaši situaci a navrhneme řešení.', icon: Phone },
    { step: '02', title: 'Odtah', description: 'Zajistíme odvoz nepojízdného vozidla přímo do servisu.', icon: Truck },
    { step: '03', title: 'Diagnostika', description: 'Důkladná diagnostika a přesné nacenění prací.', icon: Search },
    { step: '04', title: 'Realizace', description: 'Výměna nebo oprava s použitím kvalitních dílů.', icon: Wrench },
    { step: '05', title: 'Předání', description: 'Kontrola, testovací jízda a předání s dokumentací.', icon: CheckCircle2 }
];

export const FordServiceSection: React.FC = () => {
    return (
        <section id="ford-specialist" className="py-32 relative overflow-hidden bg-black/30">
            {/* Soft Top Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4/5 h-px bg-gradient-to-r from-transparent via-orange/10 to-transparent" />
            <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/5 to-transparent" />

            <div className="container-full">
                {/* Header */}
                <motion.div {...fadeInUp} className="mb-24">
                    <span className="text-[10px] font-black text-orange uppercase tracking-[0.5em] mb-6 block">Ford Specialist</span>
                    <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none mb-6">
                        Servis <span className="text-orange">Ford</span>
                    </h2>
                    <p className="text-text-muted text-xl max-w-2xl leading-relaxed">
                        Specializujeme se na kompletní výměny a opravy motorů pro Ford dodávky a Ford Ranger.
                        Profesionální přístup, transparentní ceny, písemná záruka.
                    </p>
                </motion.div>

                {/* Service Cards — new readable layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-24">
                    {services.map((service, sIdx) => (
                        <motion.div
                            key={service.id}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: sIdx * 0.15 }}
                            className="relative bg-white/[0.03] border border-white/10 rounded-[2.5rem] overflow-hidden hover:border-orange/30 transition-all duration-500"
                        >
                            {/* Card top accent */}
                            <div className={`h-1 w-full bg-gradient-to-r ${sIdx === 0 ? 'from-blue-500/50 via-orange to-orange/20' : 'from-orange via-orange/70 to-orange/20'}`} />

                            {/* Card header */}
                            <div className="p-10 pb-0 flex items-start gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-orange/10 border border-orange/20 flex items-center justify-center text-orange flex-shrink-0">
                                    <service.icon size={28} />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-black uppercase tracking-tight text-white">{service.badge}</h3>
                                    <p className="text-text-muted text-sm font-bold tracking-widest uppercase mt-1">{service.subtitle}</p>
                                </div>
                            </div>

                            {/* Feature rows */}
                            <div className="p-10 space-y-6">
                                {service.items.map((item, iIdx) => (
                                    <div key={iIdx} className="flex gap-5 group">
                                        <div className="w-8 h-8 rounded-xl bg-orange/10 flex items-center justify-center flex-shrink-0 mt-1 group-hover:bg-orange transition-colors duration-300">
                                            <div className="w-2 h-2 rounded-full bg-orange group-hover:bg-white transition-colors" />
                                        </div>
                                        <div>
                                            <h4 className="text-base font-black text-white mb-1.5 uppercase tracking-tight">{item.title}</h4>
                                            <p className="text-text-muted text-sm leading-relaxed">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Price bar */}
                            <div className="mx-6 md:mx-10 mb-8 md:mb-10 p-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                                <div>
                                    <p className="text-[9px] font-black text-text-muted uppercase tracking-[0.4em] mb-1">Cena realizace</p>
                                    <p className="text-[9px] text-white/20 uppercase tracking-widest leading-relaxed">{service.priceNote}</p>
                                </div>
                                <div className="mt-2 md:mt-0 pt-4 md:pt-0 border-t border-white/5 md:border-0 w-full md:w-auto text-left md:text-right">
                                    <span className="text-3xl md:text-4xl font-black text-orange tracking-tighter whitespace-nowrap">
                                        <span className="text-base text-orange/80 mr-1 tracking-widest uppercase">od</span>
                                        {service.price} <span className="text-xl md:text-2xl">Kč</span>
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Process */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-white/[0.02] border border-white/[0.06] rounded-[2.5rem] p-10 md:p-16"
                >
                    <div className="flex items-center gap-6 mb-14">
                        <span className="text-[9px] font-black text-orange uppercase tracking-[0.5em]">Průběh servisu</span>
                        <div className="h-px flex-1 bg-white/5" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
                        {steps.map((item, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className="relative group"
                            >
                                {/* Connector line */}
                                {idx < steps.length - 1 && (
                                    <div className="hidden lg:block absolute top-8 left-[3.5rem] w-full h-px bg-white/5 group-hover:bg-orange/20 transition-colors" />
                                )}
                                <div className="relative flex items-center gap-4 mb-5">
                                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-orange group-hover:border-orange transition-all duration-500 flex-shrink-0 z-10">
                                        <item.icon className="text-white/40 group-hover:text-white transition-colors" size={22} />
                                    </div>
                                    <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">{item.step}</span>
                                </div>
                                <h4 className="font-black text-base uppercase tracking-tight mb-2 group-hover:text-orange transition-colors">{item.title}</h4>
                                <p className="text-text-muted text-sm leading-relaxed">{item.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* CTA */}
                <div className="text-center mt-20">
                    <motion.a
                        href="/#contact"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="inline-flex items-center gap-3 bg-orange px-12 py-5 rounded-full font-black text-lg shadow-[0_10px_40px_rgba(255,123,0,0.4)] hover:shadow-[0_15px_50px_rgba(255,123,0,0.6)] transition-all uppercase tracking-wider"
                    >
                        Nezávazná poptávka
                        <ArrowRight size={22} />
                    </motion.a>
                </div>
            </div>
        </section>
    );
};
