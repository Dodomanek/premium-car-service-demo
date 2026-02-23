import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, User, ShieldCheck, Activity, Terminal } from 'lucide-react';

export const SalesHubLogin: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, currentUser } = useAuth();
    const navigate = useNavigate();

    React.useEffect(() => {
        if (currentUser) {
            navigate('/sales-hub/dashboard');
        }
    }, [currentUser, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setError('');
            setLoading(true);
            await login(email, password);
            navigate('/sales-hub/dashboard');
        } catch (err) {
            setError('Neplatné přihlašovací údaje pro Sales Hub');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
            {/* Cyberpunk Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange/10 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]"></div>
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-md relative z-10"
            >
                <div className="bg-white/5 border border-white/10 rounded-[40px] p-10 backdrop-blur-3xl shadow-[0_0_80px_rgba(249,115,22,0.15)] overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange to-transparent opacity-50"></div>

                    <div className="flex flex-col items-center text-center mb-12">
                        <div className="w-20 h-20 bg-orange/20 rounded-3xl flex items-center justify-center text-orange mb-6 shadow-glow transition-transform hover:rotate-12 cursor-pointer">
                            <Terminal size={40} />
                        </div>
                        <h1 className="text-4xl font-black uppercase tracking-tighter text-white mb-2">Sales <span className="text-orange">Hub</span></h1>
                        <p className="text-text-muted text-[10px] font-black uppercase tracking-[0.4em] opacity-60 flex items-center gap-2">
                            <Activity size={10} className="text-orange" /> Authorized Personnel Only
                        </p>
                    </div>

                    {error && (
                        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-xs font-bold mb-8 text-center flex items-center justify-center gap-2">
                            <ShieldCheck size={16} /> {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-text-muted uppercase tracking-widest ml-4">Identifikační E-mail</label>
                            <div className="relative group">
                                <User className="absolute left-6 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-orange transition-colors" size={18} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/40 border-2 border-white/5 rounded-3xl py-5 pl-16 pr-6 text-white text-sm font-bold focus:outline-none focus:border-orange/40 transition-all placeholder:text-white/10"
                                    placeholder="your-id@yourdomain.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-text-muted uppercase tracking-widest ml-4">Přístupový Klíč</label>
                            <div className="relative group">
                                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-orange transition-colors" size={18} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/40 border-2 border-white/5 rounded-3xl py-5 pl-16 pr-6 text-white text-sm font-bold focus:outline-none focus:border-orange/40 transition-all placeholder:text-white/10"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-orange py-6 rounded-3xl text-white font-black text-xs uppercase tracking-[0.3em] shadow-glow hover:bg-orange-dark active:scale-[0.98] transition-all disabled:opacity-50 mt-4 overflow-hidden relative group"
                        >
                            <span className="relative z-10 flex items-center justify-center gap-3">
                                {loading ? 'Ověřování...' : 'Iniciovat Přihlášení'}
                                <Activity size={16} className="animate-pulse" />
                            </span>
                            <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12"></div>
                        </button>
                    </form>

                    <div className="mt-12 text-center">
                        <p className="text-text-muted text-[9px] font-bold uppercase tracking-widest opacity-40">
                            © 2026 YourBrand Tech · Secure Sales Protocol v4.2
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
