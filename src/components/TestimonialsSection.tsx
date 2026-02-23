import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';

const testimonials = [
    {
        name: 'Rudolf Lysý',
        rating: 5,
        text: 'Děkuji za rychlé a profesionální vyřízení objednávky motoru pro Porsche Cayenne. Motor už je namontován a vše funguje výborně. Oceňuji spolehlivost a kvalitu.',
        date: 'Porsche Cayenne 3.0 TDI',
        verified: true
    },
    {
        name: 'Roman K.',
        rating: 5,
        text: 'Super přístup, jednání vše proběhlo rychle a hladce. Dovoz až na dílnu paráda, motor jede jak má. 1.5 TSI šlape jako hodinky.',
        date: 'Škoda Octavia 1.5 TSI',
        verified: true
    },
    {
        name: 'Vlastimil Filek',
        rating: 5,
        text: 'Perfektní jednání, dovezli přesně to, co jsem potřeboval. Auto mi díky firmě funguje, kdykoliv se na ně obrátím. Všem doporučuji.',
        date: 'VW Transporter T5',
        verified: true
    },
    {
        name: 'Autoservis Praha 4',
        rating: 5,
        text: 'Od kluků z VyměňMotor objednávám už roky pravidelně. Oceňuji lidský přístup a komunikaci. Doručí mi to na adresu kam potřebuju.',
        date: 'Velkoodběratel',
        verified: true
    },
    {
        name: 'Martin Doleček',
        rating: 5,
        text: 'Z vlastních zkušeností můžeme doporučit. Na všem jsme se vždy domluvily, super jednání! Motor dorazil do 2 dnů.',
        date: 'Audi A6 3.0 BiTDI',
        verified: true
    },
    {
        name: 'Jana Romi',
        rating: 5,
        text: 'Rychlost, funkčnost, záruka. Vše co jsme potřebovali pro náš rodinný vůz. Motor běží tiše a bez problémů.',
        date: 'Ford S-MAX',
        verified: true
    }
];

export const TestimonialsSection: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(0);

    const paginate = (newDirection: number) => {
        setDirection(newDirection);
        setCurrentIndex((prev) => (prev + newDirection + testimonials.length) % testimonials.length);
    };

    // Auto-advance
    useEffect(() => {
        const timer = setInterval(() => {
            paginate(1);
        }, 8000);
        return () => clearInterval(timer);
    }, [currentIndex]);

    const variants = {
        enter: (direction: number) => ({
            x: direction > 0 ? 1000 : -1000,
            opacity: 0,
            scale: 0.9
        }),
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1,
            scale: 1
        },
        exit: (direction: number) => ({
            zIndex: 0,
            x: direction < 0 ? 1000 : -1000,
            opacity: 0,
            scale: 0.9
        })
    };

    return (
        <section className="py-40 bg-bg-dark relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-gradient-to-tr from-orange/5 to-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="container-full relative z-10">
                <div className="text-center mb-24">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-8">
                            <Star className="text-orange fill-orange w-4 h-4" />
                            <span className="text-xs font-black uppercase tracking-widest text-white">4.9 / 5 Hodnocení zákazníků</span>
                        </div>

                        <h2 className="text-5xl md:text-7xl font-black mb-6 uppercase tracking-tight">
                            Důvěra <span className="text-gradient-orange">Ověřena</span>
                        </h2>
                    </motion.div>
                </div>

                <div className="relative h-[500px] max-w-4xl mx-auto perspective-1000">
                    <AnimatePresence initial={false} custom={direction}>
                        <motion.div
                            key={currentIndex}
                            custom={direction}
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{
                                x: { type: "spring", stiffness: 300, damping: 30 },
                                opacity: { duration: 0.2 }
                            }}
                            className="absolute inset-0 w-full"
                        >
                            <div className="glass-card p-12 md:p-20 h-full flex flex-col justify-between border border-white/10 shadow-glow mx-4 md:mx-0">
                                <Quote className="absolute top-10 right-10 text-orange/10 w-32 h-32 rotate-12" />

                                <div className="flex gap-1 mb-8">
                                    {[...Array(5)].map((_, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, scale: 0 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: 0.3 + i * 0.1 }}
                                        >
                                            <Star className="text-orange fill-orange w-6 h-6" />
                                        </motion.div>
                                    ))}
                                </div>

                                <motion.p
                                    className="text-2xl md:text-4xl font-medium leading-tight text-white mb-12 relative z-10"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                >
                                    "{testimonials[currentIndex].text}"
                                </motion.p>

                                <div className="flex items-center justify-between border-t border-white/10 pt-8">
                                    <div>
                                        <h4 className="text-2xl font-black tracking-tight mb-1">{testimonials[currentIndex].name}</h4>
                                        <p className="text-orange font-bold text-sm uppercase tracking-widest">{testimonials[currentIndex].date}</p>
                                    </div>

                                    {testimonials[currentIndex].verified && (
                                        <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full">
                                            <CheckCircle2 size={16} className="text-green-500" />
                                            <span className="text-xs font-black text-green-500 uppercase tracking-wider">Ověřený nákup</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Navigation Buttons */}
                    <button
                        className="absolute top-1/2 -left-4 md:-left-20 -translate-y-1/2 w-14 h-14 rounded-full glass-morphism flex items-center justify-center hover:bg-white hover:text-black transition-all z-20 group"
                        onClick={() => paginate(-1)}
                    >
                        <ChevronLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <button
                        className="absolute top-1/2 -right-4 md:-right-20 -translate-y-1/2 w-14 h-14 rounded-full glass-morphism flex items-center justify-center hover:bg-white hover:text-black transition-all z-20 group"
                        onClick={() => paginate(1)}
                    >
                        <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>

                {/* Pagination Dots */}
                <div className="flex justify-center gap-4 mt-12">
                    {testimonials.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => {
                                setDirection(idx > currentIndex ? 1 : -1);
                                setCurrentIndex(idx);
                            }}
                            className={`w-3 h-3 rounded-full transition-all duration-300 ${idx === currentIndex ? 'bg-orange w-10' : 'bg-white/20 hover:bg-white/50'}`}
                        />
                    ))}
                </div>

                <div className="mt-20 text-center">
                    <a
                        href="https://www.google.com/search?q=V%C3%BDm%C4%9Bna+motor%C5%AF+Auto+H%C3%A1jek+%C5%BDamberk#lrd=0x470de7f8c148f07d:0x39396f9c9f227b8e,1"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-3 text-sm font-black uppercase tracking-[0.2em] text-text-muted hover:text-white transition-colors group"
                    >
                        Přečíst všechny recenze na Google
                        <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
                            <ChevronRight size={16} />
                        </span>
                    </a>
                </div>
            </div>
        </section>
    );
};
