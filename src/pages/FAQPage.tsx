import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { SEO } from '../components/SEO';
import { Footer } from '../components/Footer';
import { Chatbot } from '../components/Chatbot';
import { ChevronDown, HelpCircle, ChevronLeft } from 'lucide-react';
import { MascotRobot } from '../components/MascotRobot';
import { Link } from 'react-router-dom';

const faqs = [
    {
        question: "Jak starý motor musím odevzdat?",
        answer: (
            <>
                Při pořízení repasovaného motoru protihodnotou očekáváme holý motor, což je blok, hlava, vana. Veškeré čidla a držáky si prosím demontujte.
                Blok motoru nesmí být proražený. Pokud je blok poškozený, účtujeme individuální příplatek.
                Motor nám můžete odevzdat až poté, co namontujete náš nový.
            </>
        )
    },
    {
        question: "Jak dlouho trvá doprava motoru?",
        answer: "Motory, které máme skladem, expedujeme vlastním odtahovým vozem nebo skříňovou dodávkou obvykle do 48 hodin. Cílem je zaručit maximální bezpečnost při manipulaci s agregátem. Pokud si u nás objednáte výměnu na klíč, vozidlo vyzvedneme zpravidla do 2–3 pracovních dnů od potvrzení zakázky."
    },
    {
        question: "Co přesně obsahuje záruka?",
        answer: (
            <div className="space-y-6">
                <div>
                    <strong className="block text-white mb-2">Záruční podmínky:</strong>
                    <ul className="list-disc pl-5 space-y-1">
                        <li>První výměna oleje po 1000km</li>
                        <li>Odborná kontrola, posléze případná repase vstřikovačů a turbodmychadla</li>
                        <li>Vyčištění sacího manifoldu, egr chladiče a pod. od nečistot</li>
                        <li>Výměna starého olejového chladiče za nový!</li>
                        <li>Pod přírubu olejového filtru a olejového chladiče nesmí přijít silikon, ale těsnění!</li>
                        <li>Před prvním startem důkladné odvzdušnění olejového okruhu! (před montáží do vozu)</li>
                    </ul>
                    <p className="mt-4">
                        Po úspěšném odvzdušnění olejové a chladící soustavy je třeba motor pozvolna zajíždět. Pokud po montáži motoru stojí vozidlo nastartované před dílnou, vždy hlídejte stav chladící kapaliny, topení a větrák v kabině zapnutý na maximum.
                    </p>
                    <p className="mt-2">Poskytujeme 30ti denní záruku při dodržení výše uvedených podmínek.</p>
                    <p>Případné reklamace se řeší na naší provozovně v YourCity.</p>
                    <p>Pokud si zákazník zařídí montáž ve svém servisu, tak jsou případné vícepráce spojené s reklamací jakožto demontáž a následná montáž motoru hrazené zákazníkem.</p>
                    <p>Vyřizujeme a přijímáme reklamace na základě potvrzení o odborné montáži v servisu.</p>
                    <p>Doporučená výměna olejů po 10 000 km, maximálně po 15 000 km.</p>
                </div>
                <div>
                    <strong className="block text-white mb-2">Záruka se nevztahuje na:</strong>
                    <ul className="list-disc pl-5 space-y-1">
                        <li>Opotřebení a poškození vzniklé běžným užíváním výrobku, poškození výrobku v důsledku jeho použití v rozporu s pokyny k užívání a obecně známými a obvyklými způsoby používání.</li>
                        <li>Poškození výrobku způsobené jeho znečištěním, nehodou nebo zásahem vyšší moci, mechanické poškození zboží.</li>
                        <li>Vady a poškození způsobené neodborným zásahem.</li>
                    </ul>
                </div>
            </div>
        )
    },
    {
        question: "Zajistíte i svoz mého nepojízdného vozu?",
        answer: "Ano, disponujeme vlastním odtahovým speciálem a zajišťujeme svoz nepojízdných vozidel z celé České republiky i zahraničí. U kompletních realizací (výměna motoru na klíč) nabízíme svoz za zvýhodněnou paušální cenu."
    },
    {
        question: "Provádíte opravy na počkání?",
        answer: "Vzhledem k náročnosti výměny motoru (včetně proplachu systémů a testování) trvá standardní výměna motoru 'na klíč' obvykle 5-7 pracovních dnů. U nás v YourCity máme ale široké skladové zásoby, což celý proces výrazně urychluje."
    }
];

export const FAQPage: React.FC = () => {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);

    return (
        <div className="min-h-screen font-outfit bg-bg-dark text-white">
            <SEO
                title="Často kladené otázky (FAQ) - Záruky a montáž motorů"
                description="Máte otázky ohledně záruky na repasovaný motor, montáže nebo dopravy? Zde najdete odpovědi na nejčastější dotazy našich zákazníků. YourBrand YourCity."
            />
            <Navbar />

            <main className="pt-28 md:pt-40 pb-12 md:pb-20 relative overflow-hidden">
                <div className="container-full relative z-10">

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-12 md:mb-16"
                    >
                        <Link to="/" className="inline-flex items-center gap-2 text-text-muted hover:text-orange transition-colors mb-6 md:mb-8 font-bold uppercase tracking-wider text-[10px] md:text-xs">
                            <ChevronLeft size={14} className="md:w-4 md:h-4" /> Zpět na úvod
                        </Link>
                        <h1 className="text-4xl sm:text-5xl md:text-8xl font-black uppercase tracking-tighter mb-4 md:mb-8 leading-none">
                            Časté <span className="text-gradient">Otázky</span>
                        </h1>
                        <p className="text-text-muted text-base md:text-xl max-w-2xl leading-relaxed">
                            Vše, co potřebujete vědět o výměně motoru, zárukách a našem servisu na jednom místě.
                        </p>
                    </motion.div>

                    <div className="flex flex-col xl:flex-row gap-12 items-start relative">
                        {/* FAQ Content */}
                        <div className="flex-1 max-w-4xl space-y-4">
                            {faqs.map((faq, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="glass-card overflow-hidden border border-white/5"
                                >
                                    <button
                                        onClick={() => setActiveIndex(activeIndex === idx ? null : idx)}
                                        className="w-full p-6 md:p-8 flex items-center justify-between text-left hover:bg-white/5 transition-all text-sm md:text-base"
                                    >
                                        <div className="flex gap-4 md:gap-6 items-center">
                                            <div className="w-8 h-8 md:w-10 md:h-10 bg-orange/10 rounded-xl flex items-center justify-center text-orange shrink-0 group-hover:bg-orange group-hover:text-white transition-all shadow-glow-sm">
                                                <HelpCircle size={16} className="md:w-5 md:h-5" />
                                            </div>
                                            <h3 className="text-lg md:text-xl font-bold uppercase tracking-tight group-hover:text-orange transition-colors">{faq.question}</h3>
                                        </div>
                                        <ChevronDown
                                            className={`text-orange transition-transform duration-500 ${activeIndex === idx ? 'rotate-180' : ''} w-5 h-5 md:w-6 md:h-6 shrink-0 ml-4`}
                                        />
                                    </button>

                                    <AnimatePresence>
                                        {activeIndex === idx && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.5, ease: 'easeInOut' }}
                                            >
                                                <div className="px-6 md:px-24 pb-6 md:pb-12 pt-0 text-text-muted text-base md:text-lg leading-relaxed border-t border-white/5 mt-4 pt-6 md:pt-8">
                                                    {faq.answer}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            ))}
                        </div>

                        {/* Mascot Robot - Positioned STRICTLY beside the fields */}
                        <div className="hidden xl:flex flex-1 items-start justify-center sticky top-40 min-w-[500px]">
                            <MascotRobot
                                variation="video"
                                videoPath="/assets/robobgdelete.mp4"
                                size={500}
                                isColor={true}
                                rotate={0}
                                blendMode="screen"
                                playbackInterval={0}
                                className="opacity-100 transition-opacity filter drop-shadow-[0_0_50px_rgba(255,123,0,0.15)]"
                            />
                        </div>
                    </div>

                    <div className="mt-12 md:mt-20 p-8 md:p-12 glass-morphism rounded-[2rem] md:rounded-[3rem] border border-orange/20 bg-orange/5 max-w-4xl text-center">
                        <h4 className="text-xl md:text-2xl font-black mb-4 md:mb-6 uppercase">Nenašli jste odpověď?</h4>
                        <p className="text-text-muted mb-6 md:mb-8 text-sm md:text-base">Náš chatbot vpravo dole vám odpoví okamžitě, nebo nám rovnou brkněte.</p>
                        <motion.a
                            href="tel:+15551234567"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center gap-3 md:gap-4 bg-orange text-white px-8 py-4 md:px-12 md:py-5 rounded-2xl font-black text-lg md:text-xl shadow-glow-sm hover:shadow-glow transition-all btn-magnetic ripple"
                        >
                            <span className="relative z-10">+1 (555) 123-4567</span>
                        </motion.a>
                    </div>
                </div>
            </main>

            <Footer />
            <Chatbot />
        </div>
    );
};
