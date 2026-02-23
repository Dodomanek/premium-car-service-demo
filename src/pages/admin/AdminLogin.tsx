import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, AlertCircle, LogIn } from 'lucide-react';

export const AdminLogin: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(email, password);
            navigate('/admin/dashboard');
        } catch (err: any) {
            console.error('Login error:', err);
            if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
                setError('Nesprávný email nebo heslo');
            } else if (err.code === 'auth/user-not-found') {
                setError('Uživatel nenalezen');
            } else if (err.code === 'auth/too-many-requests') {
                setError('Příliš mnoho pokusů. Zkuste to později.');
            } else {
                setError('Chyba při přihlášení. Zkuste to znovu.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-bg-dark flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated background */}
            <div className="absolute inset-0 z-0">
                {[...Array(20)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-1 h-1 bg-orange/20 rounded-full"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                        }}
                        animate={{
                            y: [0, -30, 0],
                            opacity: [0.2, 0.5, 0.2],
                        }}
                        transition={{
                            duration: 3 + Math.random() * 2,
                            repeat: Infinity,
                            delay: Math.random() * 2,
                        }}
                    />
                ))}
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-md relative z-10"
            >
                {/* Logo/Header */}
                <motion.div
                    className="text-center mb-12"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <motion.div
                        className="w-20 h-20 bg-orange rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-glow"
                        whileHover={{ scale: 1.05, rotate: 5 }}
                    >
                        <Lock size={40} className="text-white" />
                    </motion.div>
                    <h1 className="text-4xl font-black uppercase tracking-tight mb-2">
                        Admin <span className="text-gradient">Panel</span>
                    </h1>
                    <p className="text-text-muted">VymenMotor.cz</p>
                </motion.div>

                {/* Login Form */}
                <motion.div
                    className="glass-card p-8 border border-white/10"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Error Message */}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-center gap-3"
                            >
                                <AlertCircle size={20} className="text-red-500 shrink-0" />
                                <p className="text-red-500 text-sm font-bold">{error}</p>
                            </motion.div>
                        )}

                        {/* Email Input */}
                        <div>
                            <label className="block text-sm font-bold text-text-muted uppercase tracking-wider mb-2">
                                Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-orange" size={20} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white outline-none focus:border-orange/50 transition-all"
                                    placeholder="admin@yourdomain.com"
                                    autoComplete="email"
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div>
                            <label className="block text-sm font-bold text-text-muted uppercase tracking-wider mb-2">
                                Heslo
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-orange" size={20} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white outline-none focus:border-orange/50 transition-all"
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <motion.button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-orange py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed ripple"
                            whileHover={{ scale: loading ? 1 : 1.02 }}
                            whileTap={{ scale: loading ? 1 : 0.98 }}
                        >
                            {loading ? (
                                <>
                                    <motion.div
                                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                    />
                                    Přihlašuji...
                                </>
                            ) : (
                                <>
                                    <LogIn size={20} />
                                    Přihlásit se
                                </>
                            )}
                        </motion.button>
                    </form>

                    {/* Info */}
                    <motion.div
                        className="mt-6 p-4 bg-orange/5 border border-orange/20 rounded-2xl"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <p className="text-xs text-text-muted text-center">
                            <strong className="text-orange">Výchozí přihlášení:</strong><br />
                            Email: adamhajek@yourdomain.com<br />
                            Heslo: (nastavíte v Firebase Console)
                        </p>
                    </motion.div>
                </motion.div>

                {/* Back to site */}
                <motion.div
                    className="text-center mt-8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                >
                    <a
                        href="/"
                        className="text-text-muted hover:text-orange transition-colors text-sm font-bold"
                    >
                        ← Zpět na web
                    </a>
                </motion.div>
            </motion.div>
        </div>
    );
};
