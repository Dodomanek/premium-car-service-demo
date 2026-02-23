import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Users, Mic, MicOff, Send } from 'lucide-react';
import { motors } from '../data/motors';

interface Message {
    id: string;
    text: string;
    sender: 'bot' | 'user';
    timestamp: Date;
}

const PRESET_RESPONSES: Record<string, string> = {
    'default': 'Zdar! Jsem tvůj virtuální asistent z dílny. Ptej se na cokoliv – motory, ceny, servis nebo jak to k tobě dotáhnem. Co pro tebe můžu udělat?',
    'cena': 'Hele, ceny se liší podle toho, jestli chceš čistou repasi nebo ti stačí prověřenej použitej kousek. Repasovaný motory u nás startujou kolem 25 litrů. Na jakej stroj se ptáš?',
    'kontakt': 'Můžeš nám brknout na +1 (555) 123-4567 nebo poslat mail na info@yourdomain.com. Borci jsou na příjmu Po-Pá 9:00 - 16:00.',
    'ford': 'Fordy sou naše srdcovka! Máme plnej sklad motorů na Transity (2.2, 2.4, 2.0 EcoBlue) i Rangery (2.2, 3.2). Chceš nahodit cenovku?',
    'záruka': 'Na poctivou repasi ti dám písemnou záruku 6 měsíců. U použitejch motorů máš 14 dní až měsíc na otestování, jestli šlape jak má.',
    'kde': 'Dílna je v YourCity, ulice Vrbí 630. Ale klídek, motory vozíme a auta svážíme po celý republice, stačí říct kde seš.',
    'doprava': 'Motor ti hodíme do servisu nebo klidně před barák. Vozíme to vlastníma autama, aby se tomu nic nestalo a dorazilo to v cajku.',
    'dovoz': 'Odtah tvýho auta k nám do YourCitya nebo dovoz motoru vyřešíme individuálně podle toho, jak daleko to je. Brkni nám a domluvíme se.',
    'skoda': 'Škodovky máme v malíku. Octavie, Superby a zbytek party – buď máme skladem, nebo ti tvůj starej motor vymazlíme na repasi.Jakej kód hledáš?',
    'vw': 'VW je naše denní chleba, hlavně Craftery, Amaroky a Transportery (T5/T6). Máme tu hromadu nablýskanejch repasí připravenejch k odběru.',
    'montáž': 'Děláme kompletní výměny "na klíč" u nás v YourCity. Přivezeme si auto, nahodíme motor, proklepneme to a vrátíme ti stroj, co zas lítá.',
    'dpf': 'Jasný, čistíme i ucpaný filtry DPF. Motoru se pak líp dejchá, přestane žrát a zas táhne jak má.',
    'vulgar': 'Hele, klídek jo? Sprostý slova motor nespraví. Radši mi v klidu řekni, co se ti pod kapotou posralo a nějak to rozsekneme.',
};

export const Chatbot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            text: PRESET_RESPONSES['default'],
            sender: 'bot',
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState('');
    const [isListening, setIsListening] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Speech Recognition setup (browser native)
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.lang = 'cs-CZ';
            recognitionRef.current.interimResults = false;

            recognitionRef.current.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript;
                setInput(transcript);
                handleSend(transcript);
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const speak = (text: string) => {
        if ('speechSynthesis' in window) {
            // Cancel potential previous utterance
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'cs-CZ';
            utterance.rate = 1.0;
            utterance.pitch = 0.8; // Lower pitch for deeper, male-like voice

            const voices = window.speechSynthesis.getVoices();
            // Try to find a male Czech voice (Jakub is common on Windows, otherwise generic CS)
            const czVoice = voices.find(v =>
                (v.lang.includes('cs') || v.lang.includes('cz')) &&
                (v.name.includes('Jakub') || v.name.toLowerCase().includes('male'))
            ) || voices.find(v => v.lang.includes('cs') || v.lang.includes('cz'));

            if (czVoice) utterance.voice = czVoice;

            window.speechSynthesis.speak(utterance);
        }
    };

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
        } else {
            setIsListening(true);
            recognitionRef.current?.start();
        }
    };

    const handleSend = async (text: string = input) => {
        if (!text.trim()) return;

        // Add user message
        const userMsg: Message = { id: Date.now().toString(), text, sender: 'user', timestamp: new Date() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');

        // Simulate bot thinking
        setTimeout(() => {
            let botResponse = PRESET_RESPONSES['default'];
            const lowerInput = text.toLowerCase();

            // Keywords for a more "relaxed" bot
            const vulgarKeywords = ['prdel', 'hovno', 'kurv', 'debil', 'kokot', 'vůl', 'vole', 'píč'];

            // 1. Search for Motors in Data
            const foundMotors = motors.filter(m =>
                lowerInput.includes(m.brand.toLowerCase()) ||
                lowerInput.includes(m.name.toLowerCase()) ||
                (m.code && lowerInput.includes(m.code.toLowerCase()))
            );

            if (vulgarKeywords.some(kw => lowerInput.includes(kw))) {
                botResponse = PRESET_RESPONSES['vulgar'];
            } else if (foundMotors.length > 0) {
                // Construct a response based on found motors
                const topMotor = foundMotors[0];
                const count = foundMotors.length;
                if (count === 1) {
                    botResponse = `Jo, mám tu ${topMotor.brand} ${topMotor.name} (${topMotor.code}). Výkon ${topMotor.power}. Stav: ${topMotor.type}. Cena je ${topMotor.price}. Chceš ho rezervovat?`;
                } else {
                    botResponse = `Vidím tu ${count} motorů pro ${topMotor.brand}. Třeba ${topMotor.name} nebo ${foundMotors[1].name}. Který přesně hledáš?`;
                }
            } else if (lowerInput.includes('ford') || lowerInput.includes('transit') || lowerInput.includes('ranger')) botResponse = PRESET_RESPONSES['ford'];
            else if (lowerInput.includes('skoda') || lowerInput.includes('škoda') || lowerInput.includes('octavia') || lowerInput.includes('superb')) botResponse = PRESET_RESPONSES['skoda'];
            else if (lowerInput.includes('vw') || lowerInput.includes('volkswagen') || lowerInput.includes('crafter') || lowerInput.includes('amarok') || lowerInput.includes('transporter')) botResponse = PRESET_RESPONSES['vw'];
            else if (lowerInput.includes('cena') || lowerInput.includes('cenu') || lowerInput.includes('kolik') || lowerInput.includes('platit') || lowerInput.includes('litrů') || lowerInput.includes('kaček')) botResponse = PRESET_RESPONSES['cena'];
            else if (lowerInput.includes('kontakt') || lowerInput.includes('telefon') || lowerInput.includes('email') || lowerInput.includes('číslo') || lowerInput.includes('brkni')) botResponse = PRESET_RESPONSES['kontakt'];
            else if (lowerInput.includes('záruka') || lowerInput.includes('zaruka') || lowerInput.includes('ručení')) botResponse = PRESET_RESPONSES['záruka'];
            else if (lowerInput.includes('kde') || lowerInput.includes('adres') || lowerInput.includes('sidlo') || lowerInput.includes('vrbí') || lowerInput.includes('díln')) botResponse = PRESET_RESPONSES['kde'];
            else if (lowerInput.includes('doprava') || lowerInput.includes('dovez') || lowerInput.includes('kam') || lowerInput.includes('přeprava')) botResponse = PRESET_RESPONSES['doprava'];
            else if (lowerInput.includes('odtah') || lowerInput.includes('kalkulac') || lowerInput.includes('dovoz')) botResponse = PRESET_RESPONSES['dovoz'];
            else if (lowerInput.includes('montáž') || lowerInput.includes('výměna') || lowerInput.includes('servis') || lowerInput.includes('nahodit')) botResponse = PRESET_RESPONSES['montáž'];
            else if (lowerInput.includes('dpf') || lowerInput.includes('filtr') || lowerInput.includes('čištění')) botResponse = PRESET_RESPONSES['dpf'];
            else if (lowerInput.includes('poptáv') || lowerInput.includes('form') || lowerInput.includes('objedn') || lowerInput.includes('rezerv')) {
                botResponse = "Jasná věc! Přesouvám tě dolů k poptávkovému formuláři. Vyplň mi tam pár detailů a mrknem na to.";
                setTimeout(() => {
                    const contactSection = document.getElementById('contact');
                    if (contactSection) {
                        setIsOpen(false);
                        contactSection.scrollIntoView({ behavior: 'smooth' });
                    }
                }, 2000);
            }
            else {
                botResponse = "Hele, na tohle teď z hlavy neznám odpověď. Ale zkus mi napsat kód motoru, nebo mi brkni na 555 123 456 a proberem to.";
            }

            const botMsg: Message = { id: (Date.now() + 1).toString(), text: botResponse, sender: 'bot', timestamp: new Date() };
            setMessages(prev => [...prev, botMsg]);
            speak(botResponse);
        }, 1000);
    };

    return (
        <div className="fixed bottom-10 right-10 z-[100]">
            <motion.button
                whileHover={{ scale: 1.1, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`w-18 h-18 bg-orange rounded-[1.5rem] shadow-[0_10px_40px_rgba(255,123,0,0.4)] flex items-center justify-center text-white glow-on-hover px-4 py-4 transition-all ${isOpen ? 'rotate-90' : ''}`}
            >
                {isOpen ? <X size={32} /> : <Mail size={32} />}
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 30, scale: 0.9, transformOrigin: 'bottom right' }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 30, scale: 0.9 }}
                        className="absolute bottom-24 right-0 w-[90vw] md:w-[26rem] h-[600px] glass-card flex flex-col overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.5)] border border-white/20"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-orange to-orange/80 p-6 flex items-center justify-between relative overflow-hidden shrink-0">
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                            <div className="flex items-center gap-5 relative z-10">
                                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md shadow-inner border border-white/20">
                                    <Users className="text-white" size={24} />
                                </div>
                                <div>
                                    <h4 className="text-white font-black text-xl tracking-tight">Asistent Hájek</h4>
                                    <p className="text-white/80 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                                        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-[0_0_10px_#4ade80]"></span> Online Voice
                                    </p>
                                </div>
                            </div>
                            {/* Close Button */}
                            <button
                                onClick={() => setIsOpen(false)}
                                className="relative z-10 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center text-white transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-black/80 to-bg-dark/95 scrollbar-thin scrollbar-thumb-orange/20">
                            {messages.map((msg) => (
                                <motion.div
                                    initial={{ opacity: 0, x: msg.sender === 'bot' ? -20 : 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    key={msg.id}
                                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[80%] p-5 rounded-3xl ${msg.sender === 'user'
                                        ? 'bg-orange text-white rounded-br-none shadow-[0_10px_30px_rgba(255,123,0,0.2)]'
                                        : 'bg-white/10 text-white rounded-tl-none border border-white/5 backdrop-blur-md'
                                        }`}>
                                        <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                                    </div>
                                </motion.div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-5 bg-black/40 border-t border-white/10 backdrop-blur-xl">
                            {/* Suggestions */}
                            <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-none">
                                {['Cena motoru?', 'Poptávka', 'Záruka?'].map(chip => (
                                    <button
                                        key={chip}
                                        onClick={() => handleSend(chip)}
                                        className="text-[10px] whitespace-nowrap font-bold uppercase tracking-wider text-text-muted hover:text-white bg-white/5 hover:bg-orange px-4 py-2 rounded-full border border-white/10 transition-all duration-300"
                                    >
                                        {chip}
                                    </button>
                                ))}
                            </div>

                            <div className="flex gap-3 items-center bg-white/5 p-2 rounded-[1.5rem] border border-white/10 focus-within:border-orange/50 transition-colors">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Napište zprávu..."
                                    className="flex-1 bg-transparent border-none outline-none text-sm font-bold text-white placeholder:text-text-muted/50 px-4"
                                />

                                <button
                                    onClick={toggleListening}
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-text-muted hover:text-white'}`}
                                >
                                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                                </button>

                                <button
                                    onClick={() => handleSend()}
                                    className="w-12 h-12 bg-orange rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange/20 hover:scale-105 transition-transform"
                                >
                                    <Send size={20} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
