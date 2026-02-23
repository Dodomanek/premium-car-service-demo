import React from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { SEO } from '../components/SEO';
import { Footer } from '../components/Footer';
import { ChevronRight, Bookmark, Clock, User, AlertTriangle, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

const articles = [
    {
        id: 'audi-20-bitdi-problems',
        title: 'Problémy motoru 2.0 BiTDI (176kW) - Na co si dát pozor?',
        excerpt: 'Motor CUAA s výkonem 176kW je vrcholnou motorizací, ale má svá specifika. Rozebrali jsme nejčastější závady od EGR ventilů po praskající hlavy.',
        category: 'Průvodce závadami',
        readTime: '8 min',
        author: 'Technik YourBrand',
        date: '10. 2. 2026',
        image: '/images/reality/prepared_motor.jpg'
    },
    {
        id: 'bmw-n47-timing-chain',
        title: 'BMW N47: Mýtus nebo realita o praskajících rozvodech?',
        excerpt: 'Legendární motor N47 provází pověst problémových rozvodů. Zjistěte, kdy je skutečně nutná výměna a jak poznat blížící se katastrofu.',
        category: 'Technické tipy',
        readTime: '12 min',
        author: 'Specialista BMW',
        date: '5. 2. 2026',
        image: '/images/reality/motor_in_car.jpg'
    },
    {
        id: 'vw-30-tdi-v6-issues',
        title: 'VW/Audi 3.0 TDI V6 (EA897) - Výkon vs. Údržba',
        excerpt: 'Třílitrové motory TDI jsou synonymem pro dálniční křižníky. Na co se zaměřit při koupi ojetiny a jak předejít drahým opravám rozvodů?',
        category: 'Průvodce závadami',
        readTime: '10 min',
        author: 'Specialista V6 Diesel',
        date: '12. 2. 2026',
        image: '/images/service/service_3.jpeg'
    },
    {
        id: 'ford-ecoblue-injector-replacement',
        title: 'Vstřikovací systémy Ford EcoBlue: Prevence je základ',
        excerpt: 'Nová generace motorů EcoBlue přinesla efektivitu, ale také citlivé vstřikovače a rozvody v oleji. Jak jim prodloužit životnost?',
        category: 'Údržba',
        readTime: '6 min',
        author: 'Mechanik Ford',
        date: '28. 1. 2026',
        image: '/images/reality/autohajek_branding.jpg'
    },
    {
        id: 'skoda-12-tsi-evolution',
        title: 'Škoda 1.2 TSI: Evoluce od řetězu k řemenu',
        excerpt: 'Historický exkurz do motorů, které naučily Čechy downsizingu. Proč je verze s řemenem (EA211) mnohem lepší volbou?',
        category: 'Technické tipy',
        readTime: '7 min',
        author: 'Diagnostik YourBrand',
        date: '15. 2. 2026',
        image: '/images/service/service_4.jpeg'
    },
    {
        id: 'vw-20-tdi-ea288-vs-ea189',
        title: '2.0 TDI: Rozdíly mezi legendou EA189 a modernou EA288',
        excerpt: 'Která generace nejprodávanějšího dieselu je spolehlivější? Rozebrali jsme piezo vstřikovače vs. elektromagnetické a vodní pumpy.',
        category: 'Průvodce závadami',
        readTime: '11 min',
        author: 'Technik VAG Specialista',
        date: '16. 2. 2026',
        image: '/images/service/service_5.jpeg'
    },
    {
        id: 'mercedes-om651-common-faults',
        title: 'Mercedes OM651: Motor, který rozhýbal miliony vozů',
        excerpt: 'Najdete ho ve Sprinterech i třídě E. Jak je to s vytahanými řetězy na zadní straně motoru a úniky vody přes plasty?',
        category: 'Průvodce závadami',
        readTime: '14 min',
        author: 'Mechanik MB',
        date: '18. 2. 2026',
        image: '/images/service/service_6.jpeg'
    },
    {
        id: 'psa-16-bluehdi-adblue-fails',
        title: 'PSA 1.6 BlueHdi: Skvělá spotřeba vs. AdBlue noční můra',
        excerpt: 'Proč tyto motory padají do nouzového režimu a proč odcházejí celé nádržky na močovinu? Tipy, jak ušetřit 30 tisíc korun.',
        category: 'Údržba',
        readTime: '9 min',
        author: 'Specialista Peugeot/Citroën',
        date: '20. 2. 2026',
        image: '/images/reality/workshop_edited.jpg'
    },
    {
        id: 'volvo-vea-oil-consumption',
        title: 'Volvo VEA (D4/D5): Výkon vykoupený spotřebou oleje',
        excerpt: 'Nová éra Volva přinesla čtyřválce se silou pětiválců. Ale také zapečené pístní kroužky a spotřebu oleje 1 litr na 1000 km.',
        category: 'Průvodce závadami',
        readTime: '13 min',
        author: 'Specialista Volvo',
        date: '22. 2. 2026',
        image: '/images/service/service_2.jpeg'
    },
    {
        id: 'hyundai-kia-17-crdi-reliability',
        title: 'Hyundai/Kia 1.7 CRDi: Korejský dříč bez větších chyb',
        excerpt: 'Jeden z nejspolehlivějších dieselů na trhu ojetin. Na co si dát pozor u spojek DCT a jak předejít prasknutí těsnění pod hlavou?',
        category: 'Technické tipy',
        readTime: '8 min',
        author: 'Technik korejských vozů',
        date: '24. 2. 2026',
        image: '/images/reality/service_parking.jpg'
    }
];

export const TechGuidePage: React.FC = () => {
    return (
        <div className="min-h-screen font-outfit bg-bg-dark">
            <SEO
                title="Technický rádce a průvodce závadami motorů | Opravy a rady YourBrand"
                description="Hluboký vhled do světa motorů přímo z naší dílny.Detailní analýzy nejčastějších závad (2.0 BiTDI, praskající rozvody BMW N47, 3.0 TDI), rady k pravidelné údržbě a technické tipy, které vám ušetří desítky tisíc za opravy."
                keywords="časté závady motorů, problémy 2.0 BiTDI, rozvody BMW N47, oprava motoru Ford EcoBlue, údržba motoru, spotřeba oleje Volvo VEA, YourBrand poradna"
                canonical="https://www.yourdomain.com/tech-guide"
            />
            <Navbar />

            <div className="pt-28 md:pt-40 pb-20 container-full">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-16 md:mb-24"
                >
                    <h1 className="text-4xl sm:text-6xl md:text-8xl font-black uppercase tracking-tighter mb-8 leading-[0.9]">
                        Technický <span className="text-gradient">Rádce</span>
                    </h1>
                    <p className="text-text-muted text-lg md:text-2xl max-w-3xl leading-relaxed">
                        Sdílíme naše dlouholeté zkušenosti přímo z dílny. Průvodce specifikacemi,
                        častými závadami a návody na správnou údržbu vašich motorů.
                    </p>
                </motion.div>

                {/* Featured Area */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-20 md:mb-32">
                    <div className="lg:col-span-2">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            className="relative group rounded-[3rem] overflow-hidden aspect-[16/9] md:aspect-[21/9] border border-white/10 shadow-glow-sm"
                        >
                            <img src={articles[0].image} alt={articles[0].title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 opacity-60" />
                            <div className="absolute inset-0 bg-gradient-to-t from-bg-dark via-bg-dark/40 to-transparent p-6 md:p-12 flex flex-col justify-end">
                                <div className="flex items-center gap-3 mb-4">
                                    <span className="bg-orange px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-white flex items-center gap-2">
                                        <AlertTriangle size={12} /> Hot Topic
                                    </span>
                                    <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest">{articles[0].category}</span>
                                </div>
                                <h2 className="text-2xl md:text-5xl font-black text-white mb-4 max-w-3xl leading-tight">{articles[0].title}</h2>
                                <p className="text-text-muted text-sm md:text-lg mb-8 max-w-xl line-clamp-2 md:line-clamp-none">{articles[0].excerpt}</p>
                                <Link
                                    to={`/tech-guide/${articles[0].id}`}
                                    className="self-start px-8 py-4 bg-white text-black font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-orange hover:text-white transition-all shadow-lg"
                                >
                                    Číst celý článek
                                </Link>
                            </div>
                        </motion.div>
                    </div>

                    <div className="glass-card p-10 flex flex-col justify-center border border-white/10 relative overflow-hidden bg-gradient-to-br from-white/5 to-transparent">
                        <div className="absolute -top-12 -right-12 w-48 h-48 bg-orange/10 blur-[80px] rounded-full" />
                        <h3 className="text-2xl font-black uppercase tracking-tight mb-6">Proč to děláme?</h3>
                        <p className="text-text-muted leading-relaxed mb-8 text-sm md:text-base">
                            Věříme, že informovaný zákazník je nejlepší zákazník. Naším cílem není jen motory prodávat, ale pomáhat vám, aby ty vaše vydržely co nejdéle.
                        </p>
                        <div className="space-y-4">
                            {[
                                { icon: Bookmark, text: 'Odborné analýzy zdarma' },
                                { icon: User, text: 'Pohled přímo z dílny' },
                                { icon: Search, text: 'Problémy konkrétních kódů' }
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-4 group">
                                    <item.icon size={20} className="text-orange group-hover:scale-110 transition-transform" />
                                    <span className="text-[10px] font-black uppercase tracking-wider text-white/80">{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Article Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
                    {articles.slice(1).map((article, idx) => (
                        <Link
                            key={article.id}
                            to={`/tech-guide/${article.id}`}
                            className="block"
                        >
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className="glass-card flex flex-col group border border-white/10 hover:border-orange/20 transition-all duration-500 overflow-hidden shadow-sm hover:shadow-glow-sm cursor-pointer h-full"
                            >
                                <div className="aspect-[4/3] overflow-hidden relative">
                                    <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest text-white border border-white/10">
                                            {article.category}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-8 md:p-10 flex-1 flex flex-col">
                                    <div className="flex items-center gap-4 mb-6 text-[9px] font-black text-text-muted uppercase tracking-widest">
                                        <span className="flex items-center gap-2"><Clock size={12} className="text-orange" /> {article.readTime}</span>
                                        <span>{article.date}</span>
                                    </div>
                                    <h3 className="text-xl md:text-2xl font-black mb-6 group-hover:text-orange transition-colors duration-300 leading-tight">
                                        {article.title}
                                    </h3>
                                    <p className="text-text-muted text-sm mb-10 flex-1 line-clamp-3 leading-relaxed">
                                        {article.excerpt}
                                    </p>
                                    <div className="flex items-center justify-between pt-8 border-t border-white/5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-orange/10 border border-orange/20 flex items-center justify-center">
                                                <User size={14} className="text-orange" />
                                            </div>
                                            <span className="text-[9px] font-black uppercase tracking-widest text-text-muted">{article.author}</span>
                                        </div>
                                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-white group-hover:bg-orange transition-all duration-500 shadow-lg">
                                            <ChevronRight size={20} />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </Link>
                    ))}
                </div>

                {/* Newsletter / Contact CTA */}
                <div className="mt-32 glass-card p-12 md:p-24 border border-white/10 relative overflow-hidden text-center bg-gradient-to-br from-white/5 to-transparent rounded-[3rem]">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent via-orange to-transparent" />
                    <h3 className="text-3xl md:text-6xl font-black uppercase tracking-tighter mb-8 leading-none">Chybí vám zde <br /><span className="text-orange">konkrétní motor?</span></h3>
                    <p className="text-text-muted max-w-2xl mx-auto mb-16 text-base md:text-xl leading-relaxed">
                        Pokud řešíte technický problém s motorem, který jsme zde zatím nepopsali, napište nám. Naši technici vám poradí a téma zpracujeme pro ostatní.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link
                            to="/tech-questions"
                            className="inline-flex px-12 py-6 bg-white text-black font-black uppercase tracking-[0.2em] text-[10px] rounded-2xl hover:bg-orange hover:text-white transition-all shadow-glow-light"
                        >
                            Napište nám dotaz
                        </Link>
                        <Link
                            to="/motors"
                            className="inline-flex px-12 py-6 bg-white/5 border border-white/10 text-white font-black uppercase tracking-[0.2em] text-[10px] rounded-2xl hover:bg-white/10 transition-all"
                        >
                            Prohlédnout motory
                        </Link>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};
