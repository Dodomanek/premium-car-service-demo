import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Car, Wrench, Clock, CheckCircle2, ChevronRight, ArrowLeft } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

const steps = [
    { title: 'Vůz', icon: <Car size={18} /> },
    { title: 'Služba', icon: <Wrench size={18} /> },
    { title: 'Termín', icon: <Clock size={18} /> },
    { title: 'Kontakt', icon: <CheckCircle2 size={18} /> }
];

export const ServiceInquiryWizard = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const [data, setData] = useState({
        brand: '',
        model: '',
        year: '',
        motor: '', // Added for pre-filling from catalog
        serviceType: '',
        urgency: '',
        name: '',
        email: '', // Added email field
        phone: '',
        note: ''
    });

    // Support for external pre-filling (e.g. from MotorDetailModal)
    useEffect(() => {
        const motorInput = document.querySelector('input[name="motor"]') as HTMLInputElement;
        if (motorInput) {
            const handleInput = () => {
                setData(prev => ({ ...prev, motor: motorInput.value }));
            };
            motorInput.addEventListener('input', handleInput);
            return () => motorInput.removeEventListener('input', handleInput);
        }
    }, []);

    const handleNext = () => {
        if (currentStep < steps.length - 1) setCurrentStep(c => c + 1);
    };

    const handleBack = () => {
        if (currentStep > 0) setCurrentStep(c => c - 1);
    };

    const submit = async () => {
        setIsSubmitting(true);
        try {
            // Map the data to the format expected by AdminInquiries
            const submissionData = {
                name: data.name,
                email: data.email || '',
                phone: data.phone,
                motor: data.motor || `${data.brand} ${data.model} ${data.year}`.trim(),
                message: data.note || `Služba: ${data.serviceType}, Urgence: ${data.urgency}`,
                status: 'new',
                timestamp: serverTimestamp(),
                // Keep original data for reference if needed
                brand: data.brand,
                model: data.model,
                year: data.year,
                serviceType: data.serviceType,
                urgency: data.urgency,
                note: data.note
            };

            await addDoc(collection(db, 'inquiries'), submissionData);

            // Email notification via Wedos (PHP)
            try {
                await fetch("/send-mail-new.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        ...data,
                        subject: `Nová poptávka: ${data.brand} ${data.model} (${data.motor || 'není v katalogu'})`,
                        message: data.note || `Služba: ${data.serviceType}, Urgence: ${data.urgency}`
                    }),
                });
            } catch (emailError) {
                console.warn('Wedos email notification failed:', emailError);
            }

            // Backup to Netlify forms
            try {
                await fetch("/", {
                    method: "POST",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: new URLSearchParams({
                        ...data,
                        'form-name': 'service-wizard',
                        'subject': `Nová poptávka (Netlify): ${data.brand} ${data.model} (${data.motor})`
                    } as any).toString(),
                });
            } catch (netlifyError) {
                console.warn('Netlify backup failed:', netlifyError);
            }

            setIsSuccess(true);
        } catch (error) {
            console.error('Firebase submission failed:', error);
            alert('Chyba při odesílání. Zkuste to prosím telefonicky na +1 (555) 123-4567.');
        }
        setIsSubmitting(false);
    };

    const renderStep = () => {
        switch (currentStep) {
            case 0:
                return (
                    <div className="space-y-4">
                        <label className="block text-sm font-bold uppercase tracking-wider text-text-muted mb-2">Jaké máte vozidlo?</label>
                        <input
                            type="text"
                            placeholder="Značka (např. Ford)"
                            value={data.brand}
                            onChange={e => setData({ ...data, brand: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white placeholder:text-white/20 focus:border-orange outline-none transition-colors"
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="text"
                                placeholder="Model (např. Transit)"
                                value={data.model}
                                onChange={e => setData({ ...data, model: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white placeholder:text-white/20 focus:border-orange outline-none transition-colors"
                            />
                            <input
                                type="text"
                                placeholder="Rok výroby"
                                value={data.year}
                                onChange={e => setData({ ...data, year: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white placeholder:text-white/20 focus:border-orange outline-none transition-colors"
                            />
                        </div>
                    </div>
                );
            case 1:
                return (
                    <div className="space-y-4">
                        <label className="block text-sm font-bold uppercase tracking-wider text-text-muted mb-2">Co potřebujete řešit?</label>
                        <div className="grid grid-cols-1 gap-3">
                            {['Výměna motoru', 'Repase mého motoru', 'Koupě motoru (bez montáže)', 'Jiný servis (DPF, turbo...)'].map(opt => (
                                <button
                                    key={opt}
                                    onClick={() => setData({ ...data, serviceType: opt })}
                                    className={`p-4 rounded-xl border text-left transition-all ${data.serviceType === opt ? 'bg-orange text-white border-orange' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="space-y-4">
                        <label className="block text-sm font-bold uppercase tracking-wider text-text-muted mb-2">Jak to spěchá?</label>
                        <div className="grid grid-cols-1 gap-3">
                            {[
                                { val: 'asap', label: 'Hoří to (Auto stojí a vydělává)' },
                                { val: 'week', label: 'Do týdne' },
                                { val: 'month', label: 'Nespěchám, plánuju dopředu' }
                            ].map(opt => (
                                <button
                                    key={opt.val}
                                    onClick={() => setData({ ...data, urgency: opt.val })}
                                    className={`p-4 rounded-xl border text-left transition-all ${data.urgency === opt.val ? 'bg-orange text-white border-orange' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="space-y-4">
                        <label className="block text-sm font-bold uppercase tracking-wider text-text-muted mb-2">Kam máme poslat nabídku?</label>
                        <input
                            type="text"
                            placeholder="Vaše jméno"
                            value={data.name}
                            onChange={e => setData({ ...data, name: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white placeholder:text-white/20 focus:border-orange outline-none transition-colors"
                        />
                        <input
                            type="email"
                            placeholder="E-mail"
                            value={data.email}
                            onChange={e => setData({ ...data, email: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white placeholder:text-white/20 focus:border-orange outline-none transition-colors"
                        />
                        <input
                            type="tel"
                            placeholder="Telefonní číslo (pro rychlejší domluvu)"
                            value={data.phone}
                            onChange={e => setData({ ...data, phone: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white placeholder:text-white/20 focus:border-orange outline-none transition-colors"
                        />
                        <textarea
                            placeholder="Poznámka (volitelné)"
                            value={data.note}
                            onChange={e => setData({ ...data, note: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white placeholder:text-white/20 focus:border-orange outline-none transition-colors h-24 resize-none"
                        />
                    </div>
                );
            default: return null;
        }
    }

    if (isSuccess) {
        return (
            <div className="glass-card p-10 text-center">
                <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white mx-auto mb-6 shadow-lg shadow-green-500/30">
                    <CheckCircle2 size={40} />
                </div>
                <h3 className="text-2xl font-black uppercase mb-4">Poptávka odeslána!</h3>
                <p className="text-text-muted mb-8">Díky za info. Náš technik {data.brand} specialista se na to podívá a zavolá vám co nejdříve (obvykle do hodiny v pracovní době).</p>
                <button onClick={() => { setIsSuccess(false); setCurrentStep(0); setData({ ...data, serviceType: '', urgency: '' }) }} className="text-orange font-bold uppercase tracking-widest hover:underline">
                    Nová poptávka
                </button>
            </div>
        )
    }

    return (
        <div className="glass-card overflow-hidden md:rounded-[3rem] rounded-none border-x-0 md:border-x w-full">
            {/* Header */}
            <div className="bg-white/5 p-4 flex justify-between items-center border-b border-white/5">
                <div className="flex gap-2">
                    {steps.map((_, idx) => (
                        <div key={idx} className={`w-2 h-2 rounded-full transition-all ${idx === currentStep ? 'bg-orange w-8' : idx < currentStep ? 'bg-green-500' : 'bg-white/20'}`} />
                    ))}
                </div>
                <div className="text-xs font-bold uppercase tracking-widest text-text-muted">
                    Krok {currentStep + 1} / {steps.length}
                </div>
            </div>

            <div className="p-6 md:p-8 min-h-[400px] flex flex-col">
                <h3 className="text-2xl font-black uppercase mb-8 flex items-center gap-3">
                    {steps[currentStep].icon}
                    {steps[currentStep].title}
                </h3>

                <div className="flex-1">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            {renderStep()}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="mt-8 flex justify-between items-center pt-6 border-t border-white/5">
                    <button
                        onClick={handleBack}
                        disabled={currentStep === 0}
                        className={`flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-colors ${currentStep === 0 ? 'opacity-0 pointer-events-none' : 'text-text-muted hover:text-white'}`}
                    >
                        <ArrowLeft size={16} /> Zpět
                    </button>

                    {currentStep === steps.length - 1 ? (
                        <button
                            onClick={submit}
                            disabled={isSubmitting || !data.phone}
                            className={`bg-orange text-white px-8 py-3 rounded-xl font-black uppercase tracking-widest flex items-center gap-2 hover:shadow-lg hover:shadow-orange/20 transition-all ${isSubmitting || !data.phone ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isSubmitting ? 'Odesílám...' : 'Odeslat Poptávku'} <CheckCircle2 size={18} />
                        </button>
                    ) : (
                        <button
                            onClick={handleNext}
                            disabled={(currentStep === 0 && !data.brand) || (currentStep === 1 && !data.serviceType) || (currentStep === 2 && !data.urgency)}
                            className="bg-white/10 text-white px-6 py-3 rounded-xl font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-white/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Pokračovat <ChevronRight size={18} />
                        </button>
                    )}
                </div>
            </div>

            {/* Hidden field for motor pre-filling tracking */}
            <input type="hidden" name="motor" />

            {/* Hidden Netlify Form definition */}
            <form name="service-wizard" data-netlify="true" hidden>
                <input type="text" name="brand" />
                <input type="text" name="model" />
                <input type="text" name="year" />
                <input type="text" name="motor" />
                <input type="text" name="serviceType" />
                <input type="text" name="urgency" />
                <input type="text" name="name" />
                <input type="email" name="email" />
                <input type="tel" name="phone" />
                <input type="text" name="note" />
                <input type="text" name="subject" />
            </form>
        </div>
    );
};
