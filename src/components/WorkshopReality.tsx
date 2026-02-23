import { motion } from 'framer-motion';
import { ResponsiveImage } from './ResponsiveImage';

const images = [
    {
        url: "/images/reality/workshop_reality_1.jpg",
        urlSm: "/images/reality/workshop_reality_1_sm.jpg",
        label: "DIAGNOSTIKA MOTORU",
        desc: "Každý motor nejprve kompletně rozebereme a změříme."
    },
    {
        url: "/images/reality/workshop_reality_2.jpg",
        urlSm: "/images/reality/workshop_reality_2_sm.jpg",
        label: "MECHANICKÁ PRÁCE",
        desc: "Broušení klik, honování válců, nové pístní sady."
    },
    {
        url: "/images/reality/workshop_reality_3.jpg",
        urlSm: "/images/reality/workshop_reality_3_sm.jpg",
        label: "FINÁLNÍ KOMPLETACE",
        desc: "Skládání motoru s důrazem na tovární tolerance."
    },
    {
        url: "/images/reality/workshop_reality_4.jpg",
        urlSm: "/images/reality/workshop_reality_4_sm.jpg",
        label: "SKLAD A EXPEDICE",
        desc: "Desítky motorů připravených k okamžité montáži nebo odeslání."
    }
];

export const WorkshopReality: React.FC = () => {
    return (
        <section className="py-32 bg-bg-dark relative overflow-hidden">
            <div className="container-full">
                <div className="flex flex-col md:flex-row items-end justify-between mb-24 gap-12">
                    <div className="max-w-3xl">
                        <motion.span
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            className="text-orange font-black tracking-[0.2em] uppercase mb-4 block"
                        >
                            Žádné fotobanky, ale realita
                        </motion.span>
                        <motion.h2
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none"
                        >
                            Podívejte se <br /> <span className="text-orange">do naší kuchyně</span>
                        </motion.h2>
                    </div>
                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-xl text-text-muted max-w-xl leading-relaxed"
                    >
                        Takto to u nás vypadá každý den. Špinavé ruce, rozebrané motory a precizní strojařina.
                        Na nic si nehrajeme.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                    {images.map((img, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1, duration: 0.8 }}
                            className="group relative h-[600px] rounded-[3rem] overflow-hidden cursor-pointer shadow-2xl border border-white/5"
                        >
                            <ResponsiveImage
                                src={img.url}
                                alt={img.label}
                                className="object-cover w-full h-full group-hover:scale-110 filter contrast-[1.1] grayscale group-hover:grayscale-0 transition-all duration-1000"
                                loading="lazy"
                                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 336px"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent opacity-80 group-hover:opacity-60 transition-all duration-700"></div>

                            {/* Technical Overlay */}
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                                <div className="absolute top-10 left-10 border-l border-t border-orange/40 w-12 h-12" />
                                <div className="absolute bottom-10 right-10 border-r border-b border-orange/40 w-12 h-12" />
                                <div className="absolute top-1/2 left-0 w-full h-px bg-orange/10 scale-x-0 group-hover:scale-x-100 transition-transform duration-1000" />
                            </div>

                            <div className="absolute top-10 right-10 flex flex-col items-end gap-1 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                                <span className="text-[10px] font-black text-orange uppercase tracking-[0.4em]">Section 0{idx + 1}</span>
                                <span className="h-px w-20 bg-orange/30"></span>
                            </div>

                            <div className="absolute bottom-0 left-0 p-12 w-full">
                                <div className="h-px w-12 bg-orange mb-6 group-hover:w-full transition-all duration-700" />
                                <h3 className="text-2xl lg:text-3xl font-black uppercase tracking-tighter mb-3 italic leading-tight text-white drop-shadow-lg">{img.label}</h3>
                                <p className="text-white/50 text-sm font-bold uppercase tracking-[0.08em] group-hover:text-white/90 transition-colors leading-relaxed drop-shadow-lg">{img.desc}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="mt-32 flex justify-center">
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-0 bg-white/5 rounded-[3rem] border border-white/10 overflow-hidden divide-y md:divide-y-0 md:divide-x divide-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.5)] backdrop-blur-xl"
                    >
                        <div className="flex flex-col items-center justify-center p-16 group hover:bg-white/5 transition-colors">
                            <span className="text-7xl font-black text-white italic tracking-tighter mb-2 group-hover:scale-110 transition-transform">6+</span>
                            <span className="text-[10px] text-orange font-black uppercase tracking-[0.4em]">Lidí v týmu</span>
                        </div>
                        <div className="flex flex-col items-center justify-center p-16 group hover:bg-white/5 transition-colors">
                            <span className="text-7xl font-black text-white italic tracking-tighter mb-2 group-hover:scale-110 transition-transform">2</span>
                            <span className="text-[10px] text-orange font-black uppercase tracking-[0.4em]">Mechanici</span>
                        </div>
                        <div className="flex flex-col items-center justify-center p-16 group hover:bg-white/5 transition-colors">
                            <span className="text-7xl font-black text-white italic tracking-tighter mb-2 group-hover:scale-110 transition-transform">100+</span>
                            <span className="text-[10px] text-orange font-black uppercase tracking-[0.4em]">Motorů Skladem</span>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
