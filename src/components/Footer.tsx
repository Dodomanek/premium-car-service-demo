import { Facebook, Instagram } from 'lucide-react';
import { MascotRobot } from './MascotRobot';

const LOGO_URL = "/your-brand-logo.png";

const SocialLink: React.FC<{ href: string; icon: React.ReactNode }> = ({ href, icon }) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="w-12 h-12 rounded-full glass-morphism border border-white/5 flex items-center justify-center hover:bg-orange hover:border-orange hover:text-white transition-all cursor-pointer group relative overflow-hidden"
    >
        <div className="relative z-10 text-white/70 group-hover:text-white transition-colors">
            {icon}
        </div>
        <div className="absolute inset-0 bg-orange translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
    </a>
);

const FooterLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
    <li>
        <a
            href={href}
            className="group flex items-center gap-2 text-text-muted hover:text-white transition-colors py-1"
        >
            <span className="w-1 h-1 rounded-full bg-orange scale-0 group-hover:scale-100 transition-transform" />
            <span className="group-hover:translate-x-2 transition-transform duration-300">{children}</span>
        </a>
    </li>
);

export const Footer: React.FC = () => {
    return (
        <footer className="relative bg-[#020202] pt-60 pb-16 overflow-hidden">
            {/* Giant Background Text */}
            <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none select-none overflow-hidden z-0">
                <span className="text-[25vw] font-black text-white/5 uppercase tracking-[-0.08em] leading-none mb-40">HAJEK</span>
            </div>

            {/* Smooth Top Transition */}
            <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-transparent to-[#020202] pointer-events-none" />

            {/* Subtle Top Glow - much softer than the previous kinetic border */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4/5 h-px bg-gradient-to-r from-transparent via-orange/20 to-transparent blur-[1px]" />

            {/* Subtle Background Mascot Robot */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0 opacity-[0.08]">
                <MascotRobot
                    variation="float"
                    videoPath="/assets/robot-main-anim.mp4"
                    size={600}
                    isColor={false}
                    className="filter blur-[8px]"
                />
            </div>

            <div className="container-full relative z-10">

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-24 lg:gap-12 mb-40">

                    {/* Brand Column */}
                    <div className="lg:col-span-5 space-y-12">
                        <img src={LOGO_URL} alt="YourBrand" className="h-44 w-auto filter grayscale brightness-200 transition-all duration-700 hover:grayscale-0" />
                        <h4 className="text-4xl sm:text-5xl font-black text-white leading-tight tracking-tighter italic">
                            REDEFINUJEME STANDARDY <br /> <span className="text-orange">REPASE MOTORŮ.</span>
                        </h4>
                        <p className="text-text-muted text-xl leading-relaxed max-w-lg font-medium">
                            Nejsme jen servis. Jsme technologické centrum zaměřené na mechanickou preciznost a spolehlivost vašeho motoru od roku 2015.
                        </p>
                        <div className="flex gap-6 pt-6">
                            <SocialLink href="https://www.facebook.com/Vymenmotor" icon={<Facebook size={24} />} />
                            <SocialLink href="https://www.instagram.com/autohajek/" icon={<Instagram size={24} />} />
                        </div>
                    </div>

                    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-16 lg:pt-12 items-start">
                        {/* Links Columns */}
                        <div>
                            <h5 className="text-[10px] font-black uppercase tracking-[0.4em] mb-12 text-orange">Katalog & Servis</h5>
                            <ul className="space-y-6">
                                <FooterLink href="/motors">OVĚŘENÉ MOTORY</FooterLink>
                                <FooterLink href="/service">VÝMĚNA NA KLÍČ</FooterLink>
                                <FooterLink href="/dpf">PROFESIONÁLNÍ DPF</FooterLink>
                                <FooterLink href="/shop">KOMPONENTY</FooterLink>
                            </ul>
                        </div>

                        <div>
                            <h5 className="text-[10px] font-black uppercase tracking-[0.4em] mb-12 text-orange">Vědomosti</h5>
                            <ul className="space-y-6">
                                <FooterLink href="/faq">FAQ PODPORA</FooterLink>
                                <FooterLink href="/tech-guide">TECHNICKÝ RÁDCE</FooterLink>
                                <FooterLink href="/tech-questions">DOTAZY</FooterLink>
                                <FooterLink href="/#contact">POPTÁVKA</FooterLink>
                            </ul>
                        </div>

                        <div>
                            <h5 className="text-[10px] font-black uppercase tracking-[0.4em] mb-12 text-orange">Logistika</h5>
                            <div className="glass-card p-10 border border-white/10 rounded-[2.5rem] bg-white/[0.02]">
                                <p className="text-white font-black text-xs uppercase tracking-widest mb-4 italic">Celá ČR & EU</p>
                                <p className="text-text-muted text-sm font-bold leading-relaxed mb-8">Svoz a dovoz ve spolupráci s Via Assist — doručení až k vám domů.</p>
                                <div className="h-px w-full bg-white/10 mb-8"></div>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981]"></div>
                                        <span className="text-[10px] font-black text-white uppercase tracking-widest">Skladem 100+</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-orange animate-pulse shadow-[0_0_10px_#FF7B00]"></div>
                                        <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Podpora</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-16 border-t border-white/[0.05] flex flex-col lg:flex-row justify-between items-center gap-12">
                    <div className="flex flex-col items-center lg:items-start gap-2">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">
                            © {new Date().getFullYear()} AUTO HÁJEK TECHNOLOGY CENTER
                        </p>
                        <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/10">Mechanická preciznost jako standard</p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-10">
                        <a href="#" className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 hover:text-orange transition-all">Privacy Policy</a>
                        <a href="#" className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 hover:text-orange transition-all">Terms of Service</a>
                        <a href="#" className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 hover:text-orange transition-all">Cookie Policy</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};
