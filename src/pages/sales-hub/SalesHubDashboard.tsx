import React, { useState, useEffect } from 'react';
import {
    BarChart3, LogOut, Bell
} from 'lucide-react';
import { AdminSales } from '../admin/AdminSales';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const SalesHubDashboard: React.FC = () => {
    const { logout, currentUser } = useAuth();
    const navigate = useNavigate();
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/sales-hub/login');
    };

    return (
        <div className="h-screen bg-bg-dark flex flex-col overflow-hidden text-white">
            {/* HUB TOP NAV */}
            <header className="h-20 bg-black/40 border-b border-white/10 flex items-center justify-between px-10 backdrop-blur-3xl z-50">
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange rounded-xl flex items-center justify-center shadow-glow">
                            <BarChart3 size={20} className="text-white" />
                        </div>
                        <div>
                            <h2 className="font-black text-xl tracking-tighter uppercase leading-none">Sales <span className="text-orange">Hub</span></h2>
                            <p className="text-[9px] font-black text-text-muted uppercase tracking-[0.2em] opacity-50 mt-1">Live Management System</p>
                        </div>
                    </div>

                    <div className="h-8 w-[1px] bg-white/10 mx-2"></div>

                    <div className="hidden lg:flex items-center gap-6">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-text-muted uppercase tracking-widest opacity-60">Aktuální čas</span>
                            <span className="text-sm font-black text-white tracking-widest">
                                {currentTime.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-text-muted uppercase tracking-widest opacity-60">Status Hubu</span>
                            <span className="text-sm font-black text-emerald-400 tracking-widest flex items-center gap-2">
                                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-glow"></div>
                                ONLINE
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <button className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-text-muted hover:text-white transition-all border border-white/5 relative group">
                        <Bell size={20} />
                        <div className="absolute top-3 right-3 w-2 h-2 bg-orange rounded-full shadow-glow"></div>
                        <div className="absolute inset-0 bg-white/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity translate-y-1"></div>
                    </button>

                    <div className="flex items-center gap-4 pl-4 border-l border-white/10">
                        <div className="text-right hidden sm:block">
                            <p className="text-xs font-black uppercase text-white tracking-wide">{currentUser?.displayName || 'Operátor'}</p>
                            <p className="text-[9px] font-black text-text-muted uppercase tracking-widest opacity-60">Sales Manager</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-all border border-red-500/20 active:scale-90"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </header>

            {/* MAIN CONTENT AREA - Embedding the AdminSales component */}
            <main className="flex-1 overflow-hidden flex">
                <div className="flex-1 overflow-hidden relative">
                    {/* We reuse the AdminSales component but we need to hide its sidebar */}
                    <AdminSalesHubWrapper />
                </div>
            </main>
        </div>
    );
};

// A wrapper that renders AdminSales but overrides or fits into the Hub layout
const AdminSalesHubWrapper: React.FC = () => {
    return (
        <div className="h-full">
            <AdminSales hideSidebar={true} />
        </div>
    );
}
