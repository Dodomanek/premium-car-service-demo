import React from 'react';
import { motion } from 'framer-motion';
import { Instagram, Facebook } from 'lucide-react';

const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.4 }
};

export const SocialFeedSection: React.FC = () => {
    return (
        <section className="py-20 bg-bg-dark/50">
            <div className="container-full">
                <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-10">
                    <motion.div {...fadeInUp} className="max-w-2xl text-left">
                        <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6 leading-none">
                            Žijeme <span className="text-orange">motory</span>
                        </h2>
                        <p className="text-text-muted text-xl">Sledujte naši každodenní práci na sociálních sítích. Ukazujeme reálné fotky z dílny, ne z katalogů.</p>
                    </motion.div>

                    <motion.div {...fadeInUp} transition={{ delay: 0.2 }} className="flex gap-4">
                        <a href="https://www.facebook.com/Vymenmotor" target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-orange hover:border-orange transition-all shadow-xl group">
                            <Facebook size={28} className="group-hover:scale-110 transition-transform" />
                        </a>
                        <a href="https://www.instagram.com/autohajek/" target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-orange hover:border-orange transition-all shadow-xl group">
                            <Instagram size={28} className="group-hover:scale-110 transition-transform" />
                        </a>
                    </motion.div>
                </div>

                <div className="max-w-[500px] mx-auto">
                    <motion.div
                        {...fadeInUp}
                        className="bg-white rounded-[2rem] overflow-hidden border-4 border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative h-social-feed"
                    >
                        {/* Header bar mimicking a browser/app */}
                        <div className="bg-[#1877F2] p-4 flex items-center justify-between text-white">
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 rounded-full bg-white/20"></div>
                                <div className="w-3 h-3 rounded-full bg-white/20"></div>
                                <span className="font-bold text-sm">Facebook Feed</span>
                            </div>
                            <Facebook size={18} />
                        </div>

                        <iframe
                            title="Facebook Feed"
                            src="https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2FVymenmotor&tabs=timeline&width=500&height=500&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true&appId"
                            width="100%"
                            height="100%"
                            className="border-none overflow-hidden"
                            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                            loading="lazy"
                        />
                    </motion.div>
                </div>

                <div className="mt-16 text-center">
                    <p className="text-text-muted font-bold uppercase tracking-[0.3em] text-xs">Aktuální dění z našeho Facebooku</p>
                </div>
            </div>
        </section>
    );
};
