import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { SEO } from '../components/SEO';
import { Footer } from '../components/Footer';
import { Chatbot } from '../components/Chatbot';
import { ChevronLeft, Wrench, Truck, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DPFModal } from '../components/DPFModal';
import { ResponsiveImage } from '../components/ResponsiveImage';

export const ServicePage: React.FC = () => {
    const [isDPFModalOpen, setIsDPFModalOpen] = useState(false);

    const images = [
        '/images/reality/workshop_edited.jpg',
        '/images/reality/autohajek_branding.jpg',
        '/images/service/service_3.jpeg',
        '/images/service/service_4.jpeg',
        '/images/service/service_5.jpeg',
        '/images/service/service_6.jpeg',
    ];

    const fadeInUp = {
        initial: { opacity: 0, y: 30 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.4, ease: "easeOut" }
    };

    return (
        <div className="min-h-screen font-outfit bg-bg-dark relative">
            <motion.div
                className="fixed inset-0 z-0"
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
            >
                <ResponsiveImage
                    src="/service-bg.jpg"
                    alt="Service Background"
                    className="w-full h-full object-cover opacity-50"
                    fetchPriority="high"
                    loading="eager"
                    sizes="100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-bg-dark via-bg-dark/80 to-bg-dark"></div>
            </motion.div>

            <div className="relative z-10">
                <SEO
                    title="Profesionální výměna a servis motorů YourCity | Specialisté na Ford, Audi, BMW"
                    description="Nabízíme kompletní výměny a generální opravy motorů 'na klíč'. Vlastní odtah, moderní diagnostika, dlouholeté zkušenosti s motory Ford (Transit, Ranger), VW a BMW. Písemná záruka na provedenou montáž a rychlé vyřízení."
                    keywords="výměna motoru, servis motorů, oprava motoru Ford Ranger, repase motorů YourCity, montáž motoru, generální oprava motoru, autoservis YourCity, odtahovka zdarma"
                    canonical="https://www.yourdomain.com/service"
                />
                <Navbar />

                <main>
                    {/* Hero Section */}
                    <section className="pt-28 md:pt-40 pb-12 md:pb-20 container-full">
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.2 }}
                            className="mb-8 md:mb-16"
                        >
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                <Link to="/" className="inline-flex items-center gap-2 text-text-muted hover:text-orange transition-colors mb-6 md:mb-8 font-bold uppercase tracking-wider text-[10px] md:text-xs group">
                                    <motion.div whileHover={{ x: -5 }}><ChevronLeft size={14} className="md:w-4 md:h-4" /></motion.div> Zpět na hlavní stranu
                                </Link>
                            </motion.div>
                            <motion.h1
                                className="text-4xl sm:text-5xl md:text-8xl font-black uppercase tracking-tighter mb-6 md:mb-8 leading-[0.9]"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6 }}
                            >
                                Profesionální <span className="text-gradient">Servis a Montáž</span>
                            </motion.h1>
                            <motion.p
                                className="text-text-muted text-base md:text-xl max-w-2xl leading-relaxed"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.8 }}
                            >
                                Specializujeme se na kompletní výměny a generální opravy motorů pro osobní i užitkové vozy.
                                Díky vlastnímu strojnímu vybavení a týmu zkušených motorářů garantujeme špičkovou kvalitu a minimální odstavku vašeho vozu.
                            </motion.p>
                        </motion.div>

                        {/* Main Focus Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 mb-20 md:mb-32">
                            <motion.div
                                {...fadeInUp}
                                whileHover={{ y: -10, rotateY: 2, rotateX: 2 }}
                                className="glass-card p-6 md:p-10 lg:p-14 border border-white/10 group hover:border-orange/30 transition-all duration-500 transform-3d cursor-pointer"
                            >
                                <motion.div
                                    className="w-20 h-20 bg-orange/10 rounded-2xl flex items-center justify-center text-orange mb-8 group-hover:bg-orange group-hover:text-white transition-all duration-500"
                                    whileHover={{ rotate: 360, scale: 1.1 }}
                                    transition={{ duration: 0.6 }}
                                >
                                    <Truck size={32} className="md:w-10 md:h-10" />
                                </motion.div>
                                <h2 className="text-2xl md:text-4xl font-black mb-4 md:mb-6 uppercase tracking-tight">Dodávkové <span className="text-gradient">motory</span></h2>
                                <p className="text-text-muted text-lg leading-relaxed mb-8">
                                    Rozumíme potřebám firem, kde každá minuta odstávky vozidla znamená ztrátu.
                                    Proto se soustředíme na maximální efektivitu procesu výměny motoru při zachování přísných technologických postupů.
                                    Vybavíme vaši flotilu spolehlivými agregáty se zárukou.
                                </p>
                                <ul className="space-y-4">
                                    {['Ford Transit', 'Iveco Daily', 'Mercedes Sprinter', 'Renault Master'].map((item, idx) => (
                                        <motion.li
                                            key={item}
                                            className="flex items-center gap-3 text-white font-bold tracking-tight"
                                            initial={{ opacity: 0, x: -20 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            viewport={{ once: true }}
                                        >
                                            <motion.div
                                                animate={{ scale: [1, 1.2, 1] }}
                                                transition={{ duration: 2, repeat: Infinity, delay: idx * 0.3 }}
                                            >
                                                <CheckCircle2 size={18} className="text-orange" />
                                            </motion.div>
                                            {item}
                                        </motion.li>
                                    ))}
                                </ul>
                            </motion.div>

                            <motion.div
                                {...fadeInUp}
                                transition={{ delay: 0.2 }}
                                className="glass-card p-6 md:p-10 lg:p-14 border border-white/10 group hover:border-orange/30 transition-all duration-500"
                            >
                                <div className="w-20 h-20 bg-orange/10 rounded-2xl flex items-center justify-center text-orange mb-8 group-hover:bg-orange group-hover:text-white transition-all duration-500">
                                    <Wrench size={32} className="md:w-10 md:h-10" />
                                </div>
                                <h2 className="text-2xl md:text-4xl font-black mb-4 md:mb-6 uppercase tracking-tight">Specializace <span className="text-gradient">Ford</span></h2>
                                <p className="text-text-muted text-lg leading-relaxed mb-8">
                                    Jsme specialisté na vznětové i zážehové motory Ford, včetně nejnovějších jednotek EcoBlue a TDCi.
                                    U modelu Ford Ranger řešíme i složité závady spojené s mazáním a palivovým systémem.
                                    Váš Ford u nás dostane péči na úrovni autorizovaného servisu za férové ceny.
                                </p>
                                <ul className="space-y-4">
                                    {['Ford Ranger (všechny verze)', 'Ford Transit Custom', 'Ford Mondeo / S-Max', 'Všechny motory TDCi / EcoBlue'].map((item) => (
                                        <li key={item} className="flex items-center gap-3 text-white font-bold tracking-tight">
                                            <CheckCircle2 size={18} className="text-orange" /> {item}
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                        </div>
                    </section>

                    {/* Gallery Section */}
                    <section className="bg-white/5 py-20 md:py-32 border-y border-white/5">
                        <div className="container-full">
                            <div className="text-center mb-12 md:mb-20">
                                <h2 className="text-3xl md:text-6xl font-black uppercase tracking-tighter mb-4 md:mb-6">Fotogalerie ze <span className="text-gradient">servisu</span></h2>
                                <p className="text-text-muted text-lg md:text-xl max-w-2xl mx-auto">Reálné ukázky našich prací a vybavení naší dílny.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {images.map((img, idx) => (
                                    <motion.div
                                        key={idx}
                                        {...fadeInUp}
                                        transition={{ delay: idx * 0.1 }}
                                        whileHover={{ scale: 1.05, y: -5 }}
                                        className="aspect-[4/3] rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl relative group card-3d"
                                    >
                                        <ResponsiveImage
                                            src={img}
                                            alt={`Práce v servisu ${idx + 1}`}
                                            loading="lazy"
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-8">
                                            <p className="text-white font-black uppercase text-[10px] tracking-widest bg-orange px-6 py-3 rounded-full shadow-glow-sm">Realizace servisu</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Video Section */}
                    <section className="py-20 bg-black/30 border-b border-white/5">
                        <div className="container-full">
                            <div className="text-center mb-12 md:mb-16">
                                <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter mb-4">Ukázka z <span className="text-gradient">dílny</span></h2>
                                <p className="text-text-muted text-lg max-w-2xl mx-auto">Podívejte se na průběh odvzdušnění motoru přímo z naší realizace.</p>
                            </div>
                            <div className="max-w-4xl mx-auto rounded-[2rem] overflow-hidden border border-white/10 shadow-glow cursor-pointer group relative aspect-video">
                                <video
                                    src="/videos/engine_bleeding.mp4"
                                    controls
                                    className="w-full h-full object-cover"
                                    poster="/images/reality/motor_in_car.jpg"
                                >
                                    Váš prohlížeč nepodporuje video přehrávač.
                                </video>
                            </div>
                        </div>
                    </section>

                    {/* Secondary Features */}
                    <section className="py-32">
                        <div className="container-full">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                                {[
                                    {
                                        icon: <ShieldCheck size={48} />,
                                        title: "Garance Kvality",
                                        desc: "Na každou montáž v našem servisu dostanete písemnou záruku. Používáme výhradně prověřené díly a originální náplně."
                                    },
                                    {
                                        icon: <Wrench size={48} />,
                                        title: "Technologické Zázemí",
                                        desc: "Využíváme moderní diagnostiku a speciální přípravky pro správné nastavení časování a adaptaci systémů po výměně motoru."
                                    },
                                    {
                                        icon: <Truck size={48} />,
                                        title: "Vlastní Svoz a Dovoz",
                                        desc: "Zajistíme bezpečný odtah vašeho nepojízdného auta k nám do YourCitya a po realizaci opravy ho přivezeme zpět."
                                    }
                                ].map((feature, idx) => (
                                    <motion.div
                                        key={idx}
                                        {...fadeInUp}
                                        transition={{ delay: idx * 0.2 }}
                                        className="text-center group perspective-1000"
                                    >
                                        <div className="w-32 h-32 mx-auto rounded-[3rem] bg-white/5 border border-white/10 flex items-center justify-center text-orange group-hover:bg-orange group-hover:text-white transition-all duration-700 mb-8 group-hover:scale-110 shadow-glow-sm group-hover:shadow-glow">
                                            {feature.icon}
                                        </div>
                                        <h3 className="text-3xl font-black mb-6 uppercase tracking-tight group-hover:text-orange transition-colors">{feature.title}</h3>
                                        <p className="text-text-muted text-lg leading-relaxed">{feature.desc}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Call to Action */}
                    <section className="pb-20 md:pb-32 container-full">
                        <motion.div
                            {...fadeInUp}
                            className="bg-gradient-to-br from-orange to-red-600 rounded-[2.5rem] p-8 md:p-12 lg:p-24 text-center text-white relative overflow-hidden group shadow-2xl shadow-orange/20"
                        >
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
                            <h2 className="text-3xl md:text-7xl font-black uppercase tracking-tighter mb-6 md:mb-8 leading-none">
                                Domluvte si termín <br className="hidden md:block" /> montáže ještě dnes
                            </h2>
                            <p className="text-white/80 text-lg md:text-2xl mb-8 md:mb-12 max-w-3xl mx-auto leading-relaxed">
                                Pro cenovou nabídku montáže motoru do vašeho vozu nás neváhejte kontaktovat.
                                Zpracujeme vám individuální plán.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-6 md:gap-8 justify-center items-center">
                                <motion.a
                                    href="/#contact-form"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="bg-white text-orange px-10 py-5 md:px-16 md:py-8 rounded-[2.5rem] font-black text-lg md:text-2xl transition-all duration-300 shadow-2xl btn-magnetic ripple"
                                >
                                    <span className="relative z-10">POPTAT SERVIS</span>
                                </motion.a>
                                <a href="tel:+15551234567" className="text-white font-black text-2xl hover:underline tracking-tight">
                                    +1 (555) 123-4567
                                </a>
                            </div>
                        </motion.div>
                    </section>
                </main>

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

                <DPFModal
                    isOpen={isDPFModalOpen}
                    onClose={() => setIsDPFModalOpen(false)}
                />

                {/* SEO Content Section / Word Count & Internal Links Boost */}
                <section className="py-24 bg-black/10 border-t border-white/5">
                    <div className="container-full">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 text-sm text-text-muted/60 leading-relaxed">
                            <div className="space-y-4">
                                <h4 className="text-white font-black uppercase tracking-widest text-[10px] mb-6">Proč si nechat vyměnit motor u nás?</h4>
                                <p>
                                    Výměna motoru je složitý proces, který vyžaduje nejen zkušenosti, ale i správné vybavení. V našem servisu v <strong>YourCity</strong> provádíme kompletní výměny "na klíč", což znamená, že se postaráme o vše od odtahu nepojízdného vozu, přes proplach chladicího a palivového systému, až po finální nastavení řídicí jednotky.
                                </p>
                            </div>
                            <div className="space-y-4">
                                <h4 className="text-white font-black uppercase tracking-widest text-[10px] mb-6">Specializace na Ford a užitkové vozy</h4>
                                <p>
                                    Naše dílna je vyhlášená specialisty na motory <strong>Ford (Transit, Ranger, Custom)</strong>. Rozumíme specifikům motorů TDCi i nové generace EcoBlue. Díky širokému portfoliu speciálního nářadí a přípravků jsme schopni řešit i složité závady, které běžné autoservisy odmítají.
                                </p>
                            </div>
                            <div className="space-y-4">
                                <h4 className="text-white font-black uppercase tracking-widest text-[10px] mb-6">Moderní technologie čištění</h4>
                                <p>
                                    Kromě výměn motorů se zaměřujeme na <strong>čištění DPF filtrů</strong> technologií Air & Water. Tato metoda je nejšetrnější a vysoce účinná pro odstranění popílku i sazí. Čistý filtr pevných částic je klíčový pro dlouhou životnost vašeho motoru a správnou funkci turbodmychadla.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <Footer />
                <Chatbot />
            </div>
        </div>
    );
};
