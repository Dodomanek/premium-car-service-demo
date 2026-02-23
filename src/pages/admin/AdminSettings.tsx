import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Car,
    Mail,
    BarChart3,
    Settings,
    LogOut,
    UserPlus,
    Shield,
    Database,
    Globe
} from 'lucide-react';

export const AdminSettings: React.FC = () => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
        { icon: Car, label: 'Motory', path: '/admin/motors' },
        { icon: Mail, label: 'Poptávky', path: '/admin/inquiries' },
        { icon: BarChart3, label: 'Statistiky', path: '/admin/stats' },
        { icon: Settings, label: 'Nastavení', path: '/admin/settings', active: true },
    ];

    return (
        <div className="min-h-screen bg-bg-dark flex">
            {/* Sidebar */}
            <motion.aside
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                className="w-72 bg-white/5 border-r border-white/10 p-6 flex flex-col"
            >
                <div className="mb-12">
                    <h1 className="text-2xl font-black uppercase tracking-tight">
                        Vymen<span className="text-orange">Motor</span>
                    </h1>
                    <p className="text-xs text-text-muted mt-1">Admin Panel</p>
                </div>

                <nav className="flex-1 space-y-2">
                    {menuItems.map((item) => (
                        <motion.button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${item.active
                                ? 'bg-orange text-white'
                                : 'text-text-muted hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <item.icon size={20} />
                            <span className="font-bold">{item.label}</span>
                        </motion.button>
                    ))}
                </nav>

                <div className="border-t border-white/10 pt-6 space-y-4">
                    <div className="flex items-center gap-3 px-4">
                        <div className="w-10 h-10 bg-orange rounded-full flex items-center justify-center text-white font-black">
                            {currentUser?.email?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold truncate">{currentUser?.email}</p>
                            <p className="text-xs text-text-muted">Administrátor</p>
                        </div>
                    </div>
                    <motion.button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-all font-bold"
                    >
                        <LogOut size={20} />
                        Odhlásit se
                    </motion.button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <h2 className="text-4xl font-black uppercase tracking-tight mb-2">
                        Nastavení <span className="text-gradient">Systému</span>
                    </h2>
                    <p className="text-text-muted">Správa administrátorů, zabezpečení a propojení externích služeb.</p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* User Management */}
                    <div className="glass-card p-8 border border-white/10">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                                <UserPlus size={24} />
                            </div>
                            <h3 className="text-xl font-black uppercase tracking-tight">Správa administrátorů</h3>
                        </div>
                        <div className="space-y-4">
                            <p className="text-sm text-text-muted mb-6">Aktuálně přihlášený uživatel:</p>
                            <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center">
                                <span className="font-bold">{currentUser?.email}</span>
                                <span className="text-[10px] bg-green-500/20 text-green-500 px-3 py-1 rounded-full uppercase font-black tracking-widest">Aktivní</span>
                            </div>
                            <button className="w-full py-4 mt-4 bg-white/5 border border-white/10 rounded-xl font-bold hover:bg-white/10 transition-all text-sm opacity-50 cursor-not-allowed">
                                + Přidat nového administrátora
                            </button>
                        </div>
                    </div>

                    {/* API and External Connections */}
                    <div className="glass-card p-8 border border-white/10">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-orange/10 rounded-xl flex items-center justify-center text-orange">
                                <Globe size={24} />
                            </div>
                            <h3 className="text-xl font-black uppercase tracking-tight">Propojení služeb</h3>
                        </div>
                        <div className="space-y-4">
                            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="font-bold">Google Search Console</span>
                                    <span className="text-[10px] bg-green-500/20 text-green-500 px-3 py-1 rounded-full uppercase font-black">Propojeno</span>
                                </div>
                                <p className="text-xs text-text-muted">Ověřeno přes HTML tag: 70uE8zYB...AbNYg</p>
                            </div>
                            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="font-bold">Seznam Webmaster</span>
                                    <span className="text-[10px] bg-green-500/20 text-green-500 px-3 py-1 rounded-full uppercase font-black">Propojeno</span>
                                </div>
                                <p className="text-xs text-text-muted">Zapojeno do API přes klíč: 428002df...dc81</p>
                            </div>
                        </div>
                    </div>

                    {/* Database & System */}
                    <div className="glass-card p-8 border border-white/10">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-500">
                                <Database size={24} />
                            </div>
                            <h3 className="text-xl font-black uppercase tracking-tight">Systémové informace</h3>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between py-3 border-b border-white/5">
                                <span className="text-text-muted">Prostředí</span>
                                <span className="font-bold text-orange">Produkce</span>
                            </div>
                            <div className="flex justify-between py-3 border-b border-white/5">
                                <span className="text-text-muted">Verze jádra</span>
                                <span className="font-bold">1.2.0-SEO</span>
                            </div>
                            <div className="flex justify-between py-3">
                                <span className="text-text-muted">Firebase Region</span>
                                <span className="font-bold">europe-west3</span>
                            </div>
                        </div>
                    </div>

                    {/* Security */}
                    <div className="glass-card p-8 border border-white/10">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center text-red-500">
                                <Shield size={24} />
                            </div>
                            <h3 className="text-xl font-black uppercase tracking-tight">Zabezpečení</h3>
                        </div>
                        <div className="space-y-4">
                            <p className="text-sm text-text-muted mb-4">Vaše spojení je šifrované a zabezpečené certifikátem SSL.</p>
                            <button className="w-full py-4 text-red-500 font-bold border border-red-500/20 rounded-xl hover:bg-red-500/5 transition-all text-sm">
                                Změnit heslo administrátora
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};
