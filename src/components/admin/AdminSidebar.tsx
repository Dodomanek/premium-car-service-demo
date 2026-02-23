import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Car,
    Mail,
    BarChart3,
    Settings,
    LogOut,
    Share2,
    Monitor,
    Bot,
    Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AdminSidebarProps {
    badges?: {
        motors?: number;
        inquiries?: number;
    };
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ badges }) => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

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
        { icon: Bot, label: 'Motor hledáček', path: '/admin/gem-bot', highlight: true },
        { icon: Car, label: 'Motory', path: '/admin/motors', badge: badges?.motors },
        { icon: Mail, label: 'Poptávky', path: '/admin/inquiries', badge: badges?.inquiries },
        { icon: Monitor, label: 'Mockup', path: '/admin/mockup' },
        {
            icon: BarChart3,
            label: 'Sales Hub',
            path: '/sales-hub/dashboard',
            isExternal: true,
            highlight: true
        },
        { icon: Share2, label: 'Exporty', path: '/admin/export' },
        { icon: Globe, label: 'SEO Hub', path: '/admin/seo-hub' },
        { icon: Settings, label: 'Nastavení', path: '/admin/settings' },
    ];

    return (
        <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            className="w-72 bg-white/5 border-r border-white/10 p-6 flex flex-col h-screen sticky top-0"
        >
            {/* Logo */}
            <div className="mb-12">
                <h1 className="text-2xl font-black uppercase tracking-tight">
                    Vymen<span className="text-gradient">Motor</span>
                </h1>
                <p className="text-xs text-text-muted mt-1 uppercase font-bold tracking-widest">Admin Panel</p>
            </div>

            {/* Menu */}
            <nav className="flex-1 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
                {menuItems.map((item, idx) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <motion.button
                            key={item.path}
                            onClick={() => {
                                if (item.isExternal) {
                                    window.open(item.path, '_blank');
                                } else {
                                    navigate(item.path);
                                }
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${isActive
                                ? 'bg-orange text-white shadow-glow-sm'
                                : item.highlight
                                    ? 'bg-orange/10 text-orange border border-orange/20 hover:bg-orange/20'
                                    : 'text-text-muted hover:bg-white/5 hover:text-white'
                                }`}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            whileHover={{ x: 5 }}
                        >
                            <item.icon size={20} className={isActive ? 'text-white' : item.highlight ? 'text-orange' : 'text-text-muted group-hover:text-white transition-colors'} />
                            <span className="font-bold flex-1 text-left">{item.label}</span>
                            {item.badge !== undefined && item.badge > 0 && (
                                <span className={`text-xs font-black px-2 py-1 rounded-full ${isActive ? 'bg-white text-orange' : 'bg-orange text-white'}`}>
                                    {item.badge}
                                </span>
                            )}
                        </motion.button>
                    );
                })}
            </nav>

            {/* User Info & Logout */}
            <div className="border-t border-white/10 pt-6 mt-6 space-y-4">
                <div className="flex items-center gap-3 px-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange to-orange-dark rounded-full flex items-center justify-center text-white font-black shadow-glow-sm">
                        {currentUser?.email?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold truncate text-white">{currentUser?.email}</p>
                        <p className="text-[10px] text-text-muted uppercase font-black tracking-widest">Administrátor</p>
                    </div>
                </div>
                <motion.button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-all font-bold group"
                    whileHover={{ x: 5 }}
                >
                    <LogOut size={20} className="group-hover:scale-110 transition-transform" />
                    Odhlásit se
                </motion.button>
            </div>
        </motion.aside>
    );
};
