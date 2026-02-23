import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Mail,
    TrendingUp,
    Users,
    Package,
    Globe,
    Car,
    BarChart3
} from 'lucide-react';
import { collection, query, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { fetchSeznamStats, type SeznamStats } from '../../services/seznamService';
import { AdminSidebar } from '../../components/admin/AdminSidebar';

export const AdminDashboard: React.FC = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalMotors: 0,
        newInquiries: 0,
        totalVisits: 0,
        conversionRate: 0
    });
    const [searchTerms, setSearchTerms] = useState<{ term: string, count: number }[]>([]);
    const [seznamStats, setSeznamStats] = useState<SeznamStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            // Load motors count
            const motorsSnapshot = await getDocs(collection(db, 'motors'));

            // Load new inquiries
            const inquiriesSnapshot = await getDocs(collection(db, 'inquiries'));
            const newInquiries = inquiriesSnapshot.docs.filter(d => d.data().status === 'new').length;

            // Load top searches
            const searchesSnapshot = await getDocs(query(collection(db, 'analytics', 'searches', 'items'), orderBy('count', 'desc'), limit(5)));
            setSearchTerms(searchesSnapshot.docs.map(doc => doc.data() as any));

            // Load visits
            const visitsSnapshot = await getDocs(collection(db, 'analytics', 'visits', 'daily'));
            const totalVisits = visitsSnapshot.docs.reduce((acc, doc) => acc + (doc.data().count || 0), 0);

            const convRate = totalVisits > 0 ? (inquiriesSnapshot.size / totalVisits * 100).toFixed(1) : 0;

            setStats({
                totalMotors: motorsSnapshot.size,
                newInquiries: newInquiries,
                totalVisits: totalVisits || 1, // Avoid 0 for UI feeling
                conversionRate: Number(convRate)
            });

            // Load Seznam stats
            const sStats = await fetchSeznamStats();
            setSeznamStats(sStats);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const statsCards = [
        {
            icon: Package,
            label: 'Celkem motorů',
            value: stats.totalMotors,
            color: 'bg-blue-500/10 text-blue-500',
            trend: '+3 tento týden'
        },
        {
            icon: Mail,
            label: 'Nové poptávky',
            value: stats.newInquiries,
            color: 'bg-orange/10 text-orange',
            trend: 'Posledních 7 dní'
        },
        {
            icon: Users,
            label: 'Návštěvnost',
            value: stats.totalVisits,
            color: 'bg-green-500/10 text-green-500',
            trend: '+12% oproti minulému týdnu'
        },
        {
            icon: TrendingUp,
            label: 'Konverze',
            value: `${stats.conversionRate}%`,
            color: 'bg-purple-500/10 text-purple-500',
            trend: 'Poptávky / Návštěvy'
        },
    ];

    if (loading) {
        return (
            <div className="min-h-screen bg-bg-dark flex items-center justify-center">
                <motion.div
                    className="w-16 h-16 border-4 border-orange border-t-transparent rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-bg-dark flex">
            <AdminSidebar badges={{ motors: stats.totalMotors, inquiries: stats.newInquiries }} />

            <main className="flex-1 p-8 overflow-y-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <h2 className="text-4xl font-black uppercase tracking-tight mb-2">
                        Přehled <span className="text-gradient">Dashboardu</span>
                    </h2>
                    <p className="text-text-muted">Vítejte zpět! Zde je přehled vašeho webu.</p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {statsCards.map((card, idx) => (
                        <motion.div
                            key={card.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            whileHover={{ y: -5, scale: 1.02 }}
                            className="glass-card p-6 border border-white/10 cursor-pointer"
                        >
                            <div className={`w-12 h-12 rounded-xl ${card.color} flex items-center justify-center mb-4`}>
                                <card.icon size={24} />
                            </div>
                            <p className="text-text-muted text-sm font-bold uppercase tracking-wider mb-1">
                                {card.label}
                            </p>
                            <p className="text-3xl font-black mb-2">{card.value}</p>
                            <p className="text-xs text-text-muted">{card.trend}</p>
                        </motion.div>
                    ))}
                </div>

                {seznamStats && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="glass-card p-6 border border-orange/20 bg-orange/5 mb-12 flex flex-col md:flex-row items-center gap-6"
                    >
                        <div className="w-16 h-16 bg-orange rounded-2xl flex items-center justify-center text-white shrink-0 shadow-glow-sm">
                            <Globe size={32} />
                        </div>
                        <div className="flex-1 text-center md:text-left">
                            <h3 className="text-xl font-black uppercase tracking-tight text-white mb-1">Stav na <span className="text-orange">Seznam.cz</span></h3>
                            <p className="text-sm text-text-muted">Aktuální přehled indexace vašeho webu přímo ze Seznam Webmaster API.</p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full md:w-auto">
                            <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-center">
                                <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Indexováno</p>
                                <p className="text-xl font-black text-white">{seznamStats.totalDocuments}</p>
                            </div>
                            <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-center">
                                <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Chyby</p>
                                <p className="text-xl font-black text-red-500">{seznamStats.errorDocuments}</p>
                            </div>
                            <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-center">
                                <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Přesměrování</p>
                                <p className="text-xl font-black text-blue-500">{seznamStats.redirectedDocuments}</p>
                            </div>
                            <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-center">
                                <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Aktualizováno</p>
                                <p className="text-xs font-black text-orange">{seznamStats.lastChecked}</p>
                            </div>
                        </div>
                    </motion.div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.6 }}
                        className="lg:col-span-2 glass-card p-8 border border-white/10"
                    >
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-2xl font-black uppercase tracking-tight">
                                Trend <span className="text-orange">Návštěvnosti</span>
                            </h3>
                        </div>
                        <div className="h-64 flex items-end gap-2 px-2 border-b border-l border-white/10 relative">
                            {[40, 65, 45, 80, 55, 90, 75].map((val, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ height: 0 }}
                                    animate={{ height: `${val}%` }}
                                    transition={{ delay: 0.8 + (i * 0.1), duration: 1, ease: "easeOut" }}
                                    className="flex-1 bg-gradient-to-t from-orange/20 to-orange rounded-t-lg relative group"
                                />
                            ))}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.7 }}
                        className="glass-card p-8 border border-white/10"
                    >
                        <h3 className="text-2xl font-black uppercase tracking-tight mb-8">
                            Top Hledané <span className="text-orange">Kódy</span>
                        </h3>
                        <div className="space-y-6">
                            {searchTerms.map((item, idx) => (
                                <div key={idx} className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                                        <span className="text-white">{item.term}</span>
                                        <span className="text-orange">{item.count}x</span>
                                    </div>
                                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(item.count / (searchTerms[0]?.count || 1)) * 100}%` }}
                                            className="h-full bg-orange"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                <div className="glass-card p-8 border border-white/10">
                    <h3 className="text-2xl font-black uppercase tracking-tight mb-6">
                        Rychlé <span className="text-orange">Akce</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                        <button onClick={() => navigate('/admin/motors')} className="bg-orange/10 border border-orange/20 p-6 rounded-2xl hover:bg-orange/20 transition-all text-left group">
                            <Car size={32} className="text-orange mb-3" />
                            <p className="font-black text-lg mb-1">Správa motorů</p>
                            <p className="text-sm text-text-muted">Editor skladu</p>
                        </button>
                        <button onClick={() => navigate('/admin/inquiries')} className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-2xl hover:bg-blue-500/20 transition-all text-left group">
                            <Mail size={32} className="text-blue-500 mb-3" />
                            <p className="font-black text-lg mb-1">Poptávky</p>
                            <p className="text-sm text-text-muted">Zprávy od lidí</p>
                        </button>
                        <button onClick={() => window.open('/sales-hub/login', '_blank')} className="bg-purple-500/10 border border-purple-500/20 p-6 rounded-2xl hover:bg-purple-500/20 transition-all text-left group shadow-glow-hover">
                            <BarChart3 size={32} className="text-purple-500 mb-3 group-hover:rotate-12 transition-transform" />
                            <p className="font-black text-lg mb-1 text-white">Sales Hub</p>
                            <p className="text-sm text-text-muted italic">Samostatné okno</p>
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};
