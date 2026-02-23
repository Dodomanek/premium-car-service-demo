import React, { useState, useEffect } from 'react';
import { Filter, X } from 'lucide-react';
import type { Motor } from '../data/motors';

interface SmartFilterProps {
    motors: Motor[];
    onFilterChange: (filtered: Motor[]) => void;
}

export const SmartFilter: React.FC<SmartFilterProps> = ({ motors, onFilterChange }) => {
    const [brand, setBrand] = useState<string>('');
    const [model, setModel] = useState<string>('');
    const [fuel, setFuel] = useState<string>('');

    // Extract unique values
    const uniqueBrands = Array.from(new Set(motors.map(m => m.brand))).sort();

    // Filter models based on selected brand
    const uniqueModels = Array.from(new Set(
        motors
            .filter(m => !brand || m.brand === brand)
            .map(m => m.name.split(' ')[0]) // Simple heuristic: first word is model
    )).sort();

    const uniqueFuels = Array.from(new Set(motors.map(m => m.fuel))).filter(Boolean).sort();

    useEffect(() => {
        const filtered = motors.filter(motor => {
            const matchBrand = !brand || motor.brand === brand;
            const matchModel = !model || motor.name.includes(model);
            const matchFuel = !fuel || motor.fuel === fuel;
            return matchBrand && matchModel && matchFuel;
        });
        onFilterChange(filtered);
    }, [brand, model, fuel, motors, onFilterChange]);

    const clearFilters = () => {
        setBrand('');
        setModel('');
        setFuel('');
    };

    const hasActiveFilters = brand || model || fuel;

    return (
        <div className="w-full max-w-4xl mx-auto mb-16 relative z-30">
            <div className="glass-card p-6 md:p-8 backdrop-blur-xl border border-white/10 relative overflow-hidden">
                {/* Background Decoration */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-orange/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

                <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-orange/10 flex items-center justify-center text-orange">
                            <Filter size={20} />
                        </div>
                        <h3 className="text-xl font-black uppercase tracking-tight">Chytrý Filtr</h3>
                    </div>

                    {hasActiveFilters && (
                        <button
                            onClick={clearFilters}
                            className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1 uppercase tracking-widest transition-colors"
                        >
                            <X size={14} /> Vymazat filtr
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Brand Select */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted ml-2">Značka</label>
                        <div className="relative group">
                            <select
                                value={brand}
                                onChange={(e) => { setBrand(e.target.value); setModel(''); }}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 appearance-none outline-none focus:border-orange transition-all font-bold text-white cursor-pointer hover:bg-white/10"
                            >
                                <option value="">Všechny značky</option>
                                {uniqueBrands.map(b => (
                                    <option key={b} value={b} className="text-black">{b}</option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/30">
                                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Model Select */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted ml-2">Model</label>
                        <div className="relative group">
                            <select
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                                disabled={!brand}
                                className={`w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 appearance-none outline-none focus:border-orange transition-all font-bold text-white cursor-pointer hover:bg-white/10 ${!brand ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <option value="">{brand ? 'Všechny modely' : 'Vyberte značku'}</option>
                                {uniqueModels.map(m => (
                                    <option key={m} value={m} className="text-black">{m}</option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/30">
                                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Fuel Select */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted ml-2">Palivo</label>
                        <div className="relative group">
                            <select
                                value={fuel}
                                onChange={(e) => setFuel(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 appearance-none outline-none focus:border-orange transition-all font-bold text-white cursor-pointer hover:bg-white/10"
                            >
                                <option value="">Vše</option>
                                {uniqueFuels.map(f => (
                                    <option key={f} value={f} className="text-black">{f}</option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/30">
                                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
