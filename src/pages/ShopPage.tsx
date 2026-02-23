import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { SEO } from '../components/SEO';
import { Footer } from '../components/Footer';
import { Chatbot } from '../components/Chatbot';
import { Search, X, ShoppingCart, ArrowRight, Info } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { products, type Product } from '../data/shop';

export const ShopPage: React.FC = () => {
    const { formatPrice } = useCurrency();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const fadeInUp = {
        initial: { opacity: 0, y: 30 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6 }
    };

    return (
        <div className="min-h-screen font-outfit bg-bg-dark text-white">
            <SEO
                title="E-shop s aditivy, doplňky a prémiovými díly pro motory | YourBrand YourCity"
                description="Vyzkoušená a certifikovaná aditiva do nafty a benzínu pro snížení spotřeby a ochranu vstřikovačů. Kvalitní těsnění, filtry a maziva. Prodlužte životnost svého motoru s pečlivě vybranými produkty, kterým důvěřujeme my sami."
                keywords="eshop aditiva, aditiva do nafty, BG produkty, metabond, ochrana motoru karbony, dekarbonizace, těsnění motoru, náhradní díly YourBrand"
                canonical="https://www.yourdomain.com/shop"
            />
            <Navbar />

            <main className="pt-28 md:pt-40 pb-12 md:pb-20">
                <div className="container-full">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-end gap-8 md:gap-12 mb-12 md:mb-20">
                        <motion.div {...fadeInUp} className="max-w-2xl">
                            <h1 className="text-4xl sm:text-5xl md:text-8xl font-black uppercase tracking-tighter mb-4 md:mb-8 leading-none">
                                Náš <span className="text-gradient">Obchod</span>
                            </h1>
                            <p className="text-text-muted text-base md:text-xl leading-relaxed">
                                Vybraná aditiva a doplňky pro maximální péči o váš motor.
                                Produkty, kterým sami věříme a které používáme v našem servisu.
                            </p>
                        </motion.div>

                        <motion.div
                            {...fadeInUp}
                            transition={{ delay: 0.2 }}
                            className="w-full md:w-auto flex gap-4"
                        >
                            <div className="relative flex-1 md:w-80 w-full">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5 md:w-6 md:h-6" />
                                <input
                                    type="text"
                                    placeholder="Hledat v obchodě..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 md:py-5 md:pl-16 md:pr-6 outline-none focus:border-orange/50 transition-all font-bold text-sm md:text-base"
                                />
                            </div>
                        </motion.div>
                    </div>

                    {/* Products Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        {filteredProducts.map((product, idx) => (
                            <motion.div
                                key={product.id}
                                {...fadeInUp}
                                transition={{ delay: idx * 0.1 }}
                                className="glass-card group cursor-pointer overflow-hidden p-6 md:p-8 hover:border-orange/20 transition-all duration-700 card-3d shadow-glow-sm hover:shadow-glow"
                                onClick={() => setSelectedProduct(product)}
                            >
                                <div className="aspect-square rounded-2xl bg-white/5 mb-8 overflow-hidden relative border border-white/5">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-full object-contain p-8 group-hover:scale-110 transition-transform duration-700"
                                    />
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-orange text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-lg">
                                            {product.category}
                                        </span>
                                    </div>
                                </div>

                                <h3 className="text-2xl font-black mb-4 uppercase tracking-tight group-hover:text-orange transition-colors">
                                    {product.name}
                                </h3>

                                <p className="text-text-muted text-sm leading-relaxed mb-8 line-clamp-3">
                                    {product.description}
                                </p>

                                <div className="flex items-center justify-between pt-8 border-t border-white/5">
                                    <span className="text-3xl font-black text-white group-hover:text-orange transition-colors">{formatPrice(product.price)}</span>
                                    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-orange group-hover:bg-orange group-hover:text-white transition-all shadow-glow-sm btn-magnetic ripple">
                                        <ArrowRight size={24} className="relative z-10" />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </main>

            {/* Youtube Video Slider Section */}
            <section className="py-20 border-t border-white/5 bg-black/20 overflow-hidden">
                <div className="container-full">
                    <div className="flex flex-col md:flex-row justify-between items-end gap-8 md:gap-12 mb-12 md:mb-16">
                        <div className="max-w-2xl">
                            <h2 className="text-3xl md:text-6xl font-black uppercase tracking-tighter mb-4 md:mb-6 leading-none">
                                Video <span className="text-gradient">Galerie</span>
                            </h2>
                            <p className="text-text-muted text-lg md:text-xl leading-relaxed">
                                Sledujte naše videa ze servisu. Zajímavosti, opravy a ukázky naší práce.
                            </p>
                        </div>
                        <a href="https://www.youtube.com/@torukmaktom3v885/videos" target="_blank" rel="noopener noreferrer" className="text-white hover:text-orange font-bold uppercase tracking-widest text-sm flex items-center gap-2 transition-colors">
                            Zobrazit celý kanál <ArrowRight size={16} />
                        </a>
                    </div>

                    {/* Slider Container */}
                    <div className="flex gap-8 overflow-x-auto pb-8 snap-x snap-mandatory scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0 scroll-smooth">
                        {[
                            "z5NJGNH2n_s",
                            "787MIojLzrs",
                            "g_xBEmqmc-o"
                        ].map((videoId, idx) => (
                            <motion.div
                                key={videoId}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.2 }}
                                className="snap-center shrink-0 w-[85vw] md:w-[600px] aspect-video rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative bg-black card-3d group"
                            >
                                <iframe
                                    width="100%"
                                    height="100%"
                                    src={`https://www.youtube.com/embed/${videoId}`}
                                    title="YouTube video player"
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                    className="absolute inset-0 grayscale group-hover:grayscale-0 transition-all duration-700"
                                ></iframe>
                                <div className="absolute inset-0 bg-orange/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Product Detail Modal */}
            <AnimatePresence>
                {selectedProduct && (
                    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedProduct(null)}
                            className="absolute inset-0 bg-black/90 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative max-w-5xl w-full glass-card overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/20"
                        >
                            <button
                                onClick={() => setSelectedProduct(null)}
                                className="absolute top-8 right-8 w-12 h-12 bg-white/5 hover:bg-white/10 rounded-full flex items-center justify-center text-white z-50 transition-all border border-white/10"
                            >
                                <X size={24} />
                            </button>

                            <div className="grid grid-cols-1 lg:grid-cols-2 h-full lg:h-auto overflow-y-auto lg:overflow-visible">
                                <div className="p-8 md:p-12 lg:p-20 bg-white/5 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-white/5 overflow-hidden min-h-[300px]">
                                    <motion.img
                                        layoutId={selectedProduct.id}
                                        src={selectedProduct.image}
                                        alt={selectedProduct.name}
                                        className="w-full h-auto max-h-[300px] lg:max-h-[400px] object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
                                    />
                                </div>

                                <div className="p-8 md:p-12 lg:p-20 flex flex-col justify-center">
                                    <div className="mb-8 md:mb-10">
                                        <span className="text-orange font-black uppercase tracking-widest text-[10px] md:text-xs mb-2 md:mb-4 block">
                                            {selectedProduct.category}
                                        </span>
                                        <h2 className="text-2xl md:text-5xl font-black uppercase tracking-tighter mb-4 md:mb-6 leading-tight">
                                            {selectedProduct.name}
                                        </h2>
                                        <div className="text-3xl md:text-4xl font-black text-white mb-6 md:mb-8">{formatPrice(selectedProduct.price)}</div>
                                        <p className="text-text-muted text-base md:text-lg leading-relaxed mb-8 md:mb-10">
                                            {selectedProduct.description}
                                        </p>

                                        <div className="flex items-center gap-3 mb-10 px-6 py-4 bg-orange/10 border border-orange/20 rounded-xl w-fit">
                                            <div className="w-8 h-8 rounded-full bg-orange flex items-center justify-center text-white shrink-0">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                                    <polyline points="20 6 9 17 4 12"></polyline>
                                                </svg>
                                            </div>
                                            <span className="text-orange font-black uppercase tracking-widest text-xs">Testováno v našem servisu</span>
                                        </div>
                                    </div>

                                    <div className="space-y-4 md:space-y-6">
                                        <motion.a
                                            href="tel:+15551234567"
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            className="w-full bg-orange text-white py-5 md:py-6 rounded-2xl font-black text-lg md:text-xl flex items-center justify-center gap-4 transition-all shadow-glow-sm hover:shadow-glow btn-magnetic ripple"
                                        >
                                            <ShoppingCart size={20} className="relative z-10 md:w-6 md:h-6" /> <span className="relative z-10">KOUPIT / OBJEDNAT</span>
                                        </motion.a>
                                        <p className="text-center text-xs font-bold text-text-muted uppercase tracking-widest flex items-center justify-center gap-2">
                                            <Info size={14} className="text-orange" /> Objednávky přijímáme telefonicky nebo mailem
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <Footer />
            <Chatbot />
        </div>
    );
};
