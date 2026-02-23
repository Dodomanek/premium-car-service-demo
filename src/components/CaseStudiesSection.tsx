import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, History } from 'lucide-react';

const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.4 }
};

export const CaseStudiesSection: React.FC = () => {
    return (
        <section className="py-32 bg-bg-dark overflow-hidden">
            <div className="container-full">
                <motion.div {...fadeInUp} className="text-center mb-24">
                    <h2 className="text-5xl md:text-8xl font-black uppercase tracking-tighter mb-8 leading-none">
                        Z našich <span className="text-orange">dílen</span>
                    </h2>
                    <p className="text-text-muted text-xl max-w-2xl mx-auto">
                        Konkrétní příběhy oprav a repasí, které jsme u nás v YourCity realizovali.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="relative"
                    >
                        <div className="rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl relative aspect-[4/5]">
                            <img
                                src="https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=800&h=1000&fm=webp"
                                alt="Ford Ranger Repase"
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-bg-dark via-transparent to-transparent"></div>
                            <div className="absolute bottom-12 left-12 right-12 p-8 glass-morphism rounded-3xl border border-white/10">
                                <span className="bg-orange text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full mb-4 inline-block">Případová studie</span>
                                <h3 className="text-3xl font-black text-white uppercase tracking-tight">Ford Ranger 3.2 TDCi</h3>
                                <p className="text-orange font-bold uppercase tracking-widest text-xs mt-2 italic">Kompletní repase přidřeného motoru</p>
                            </div>
                        </div>

                        {/* Status Badges */}
                        <div className="absolute -top-6 -right-6 w-32 h-32 bg-orange rounded-full flex flex-col items-center justify-center text-white shadow-glow rotate-12 font-black uppercase text-[10px] tracking-widest leading-tight text-center">
                            <span>Hotovo za</span>
                            <span className="text-2xl">5 DNÍ</span>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="space-y-12"
                    >
                        <div>
                            <h4 className="text-4xl font-black uppercase tracking-tighter mb-6">Příběh opravy</h4>
                            <p className="text-text-muted text-lg leading-relaxed mb-8">
                                Zákazník nás oslovil s vozem Ford Ranger po nájezdu 180 000 km. Motor vykazoval silné klepání a ztrátu tlaku oleje. Po demontáži u nás v servisu byla potvrzena diagnóza přidřené klikové hřídele.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="p-8 glass-card border border-white/5 space-y-4">
                                <History className="text-orange" size={32} />
                                <h5 className="font-bold text-xl uppercase italic">Stav PŘED</h5>
                                <p className="text-text-muted text-sm">Přidřená kliková hřídel, poškozená ojnice na 3. válci, silná karbonizace celého bloku.</p>
                            </div>
                            <div className="p-8 glass-card border border-orange/20 bg-orange/5 space-y-4">
                                <CheckCircle2 className="text-orange" size={32} />
                                <h5 className="font-bold text-xl uppercase italic">Stav PO</h5>
                                <p className="text-white text-sm">Nově vybroušená klika, nové pístní kroužky, kompletní revize hlavy válců, 12 měsíců záruka.</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {[
                                'Odtah vozu z Ostravy naším vozem',
                                'Diagnostika a dekarbonizace celého motoru',
                                'Montáž repasovaného motoru ze skladových zásob',
                                'Finální testování a zkušební jízda'
                            ].map((step, idx) => (
                                <div key={idx} className="flex gap-4 items-center">
                                    <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-orange shrink-0">
                                        {idx + 1}
                                    </div>
                                    <p className="text-text-muted font-bold text-sm tracking-wide">{step}</p>
                                </div>
                            ))}
                        </div>

                        <button className="bg-white/5 border border-white/10 px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-orange hover:border-orange transition-all flex items-center gap-4 group">
                            Zjistit více projektů <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                        </button>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
