import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Download,
    Mail,
    TrendingUp,
    Users,
    Package,
    PieChart,
    Calendar,
    Loader2,
    Globe,
    Search
} from 'lucide-react';
import { collection, query, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../../config/firebase';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AdminSidebar } from '../../components/admin/AdminSidebar';

interface StatsData {
    totalMotors: number;
    totalInquiries: number;
    newInquiries: number;
    brands: { name: string, count: number }[];
    statusDistribution: { name: string, count: number }[];
    monthlyData: { month: string, inquiries: number }[];
    sources: { name: string, count: number }[];
    topSearches: { term: string, count: number }[];
}

export const AdminStats: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<StatsData | null>(null);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            setLoading(true);

            // 1. Fetch Motors
            const motorsSnap = await getDocs(collection(db, 'motors'));
            const motors = motorsSnap.docs.map(doc => doc.data());

            // 2. Fetch Inquiries
            const inquiriesSnap = await getDocs(collection(db, 'inquiries'));
            const inquiries = inquiriesSnap.docs.map(doc => ({
                ...doc.data(),
                timestamp: doc.data().timestamp?.toDate() || new Date()
            }));

            // Calculate status distribution
            const statusMap: any = { new: 0, contacted: 0, resolved: 0 };
            inquiries.forEach((inv: any) => {
                const status = inv.status || 'new';
                statusMap[status] = (statusMap[status] || 0) + 1;
            });

            // Calculate brand distribution
            const brandMap: any = {};
            motors.forEach((m: any) => {
                brandMap[m.brand] = (brandMap[m.brand] || 0) + 1;
            });
            const brands = Object.entries(brandMap)
                .map(([name, count]) => ({ name, count: count as number }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 5);

            // Monthly data (last 6 months)
            const months = ['Led', 'Úno', 'Bře', 'Dub', 'Kvě', 'Čer', 'Čec', 'Srp', 'Zář', 'Říj', 'Lis', 'Pro'];
            const monthlyMap: any = {};
            const now = new Date();
            for (let i = 5; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const key = `${months[d.getMonth()]} ${d.getFullYear()}`;
                monthlyMap[key] = 0;
            }

            inquiries.forEach((inv: any) => {
                const d = inv.timestamp;
                const key = `${months[d.getMonth()]} ${d.getFullYear()}`;
                if (monthlyMap[key] !== undefined) {
                    monthlyMap[key]++;
                }
            });

            const monthlyData = Object.entries(monthlyMap).map(([month, inquiries]) => ({
                month,
                inquiries: inquiries as number
            }));

            // 4. Fetch Traffic Sources
            const sourcesSnap = await getDocs(query(collection(db, 'analytics', 'sources', 'items'), orderBy('count', 'desc'), limit(5)));
            const sources = sourcesSnap.docs.map(doc => doc.data() as any);

            // 5. Fetch Search Terms
            const searchesSnap = await getDocs(query(collection(db, 'analytics', 'searches', 'items'), orderBy('count', 'desc'), limit(10)));
            const topSearches = searchesSnap.docs.map(doc => doc.data() as any);

            setStats({
                totalMotors: motorsSnap.size,
                totalInquiries: inquiriesSnap.size,
                newInquiries: statusMap.new,
                brands,
                statusDistribution: [
                    { name: 'Nové', count: statusMap.new },
                    { name: 'Kontaktováno', count: statusMap.contacted },
                    { name: 'Vyřízeno', count: statusMap.resolved }
                ],
                monthlyData,
                sources,
                topSearches
            });
        } catch (error) {
            console.error('Error loading stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const exportToPDF = () => {
        if (!stats) return;

        const doc = new jsPDF();
        const dateStr = new Date().toLocaleDateString('cs-CZ');

        // Styles
        doc.setFillColor(255, 123, 0); // Orange
        doc.rect(0, 0, 210, 40, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont("helvetica", "bold");
        doc.text("VYMENMOTOR.CZ - REPORT", 20, 25);

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.text(`Datum generování: ${dateStr}`, 150, 25);

        // Summary Section
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(18);
        doc.text("Souhrn statistik", 20, 55);

        autoTable(doc, {
            startY: 65,
            head: [['Metrika', 'Hodnota']],
            body: [
                ['Celkem motorů v nabídce', stats.totalMotors.toString()],
                ['Celkem přijatých poptávek', stats.totalInquiries.toString()],
                ['Aktuálně nových poptávek', stats.newInquiries.toString()],
            ],
            theme: 'striped',
            headStyles: { fillColor: [255, 123, 0] }
        });

        // Brands Section
        doc.setFontSize(18);
        doc.text("Top 5 zastoupených značek", 20, (doc as any).lastAutoTable.finalY + 20);

        autoTable(doc, {
            startY: (doc as any).lastAutoTable.finalY + 30,
            head: [['Značka', 'Počet motorů']],
            body: stats.brands.map(b => [b.name, b.count.toString()]),
            theme: 'grid',
            headStyles: { fillColor: [40, 40, 40] }
        });

        // Status Section
        doc.setFontSize(18);
        doc.text("Stav zpracování poptávek", 20, (doc as any).lastAutoTable.finalY + 20);

        autoTable(doc, {
            startY: (doc as any).lastAutoTable.finalY + 30,
            head: [['Stav', 'Počet']],
            body: stats.statusDistribution.map(s => [s.name, s.count.toString()]),
            theme: 'plain',
            headStyles: { fillColor: [100, 100, 100] }
        });

        // Footer
        const pageCount = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(10);
            doc.setTextColor(150);
            doc.text(`Strana ${i} z ${pageCount}`, 190, 285, { align: 'right' });
        }

        const monthNames = ['leden', 'unor', 'brezen', 'duben', 'kveten', 'cerven', 'cervenec', 'srpen', 'zari', 'rijen', 'listopad', 'prosinec'];
        const currentMonth = monthNames[new Date().getMonth()];
        const currentYear = new Date().getFullYear();

        const pdfOutput = doc.output('blob');
        const url = URL.createObjectURL(pdfOutput);
        const link = document.createElement('a');
        link.href = url;
        link.download = `yourbrand-statistiky-${currentMonth}-${currentYear}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-bg-dark flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-orange animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-bg-dark flex">
            <AdminSidebar badges={{ motors: stats?.totalMotors || 0, inquiries: stats?.newInquiries || 0 }} />

            <main className="flex-1 p-8 overflow-y-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                    <div>
                        <h2 className="text-4xl font-black uppercase tracking-tight mb-2">
                            Analýza <span className="text-gradient">Výkonu</span>
                        </h2>
                        <p className="text-text-muted">Detailní přehled o aktivitě na webu a stavu skladu.</p>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={exportToPDF}
                        className="bg-orange px-8 py-4 rounded-2xl font-black flex items-center gap-3 shadow-glow group relative overflow-hidden btn-magnetic ripple"
                    >
                        <Download size={20} className="group-hover:translate-y-1 transition-transform" />
                        <span className="relative z-10">EXPORTOVAT REPORT (PDF)</span>
                    </motion.button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <div className="glass-card p-6 border border-white/10 card-3d">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-4 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                            <Package size={24} />
                        </div>
                        <p className="text-sm font-bold text-text-muted uppercase tracking-wider mb-1">Motory v nabídce</p>
                        <h3 className="text-3xl font-black text-white">{stats?.totalMotors}</h3>
                    </div>
                    <div className="glass-card p-6 border border-white/10 card-3d">
                        <div className="w-12 h-12 rounded-xl bg-orange/10 flex items-center justify-center text-orange mb-4 shadow-[0_0_15px_rgba(255,123,0,0.2)]">
                            <Mail size={24} />
                        </div>
                        <p className="text-sm font-bold text-text-muted uppercase tracking-wider mb-1">Celkem poptávek</p>
                        <h3 className="text-3xl font-black text-white">{stats?.totalInquiries}</h3>
                    </div>
                    <div className="glass-card p-6 border border-white/10 card-3d">
                        <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500 mb-4 shadow-[0_0_15px_rgba(34,197,94,0.2)]">
                            <TrendingUp size={24} />
                        </div>
                        <p className="text-sm font-bold text-text-muted uppercase tracking-wider mb-1">Nové (tento týden)</p>
                        <h3 className="text-3xl font-black text-white">{stats?.newInquiries}</h3>
                    </div>
                    <div className="glass-card p-6 border border-white/10 card-3d">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 mb-4 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                            <Users size={24} />
                        </div>
                        <p className="text-sm font-bold text-text-muted uppercase tracking-wider mb-1">Konverzní poměr</p>
                        <h3 className="text-3xl font-black text-white">4.2%</h3>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                    <div className="glass-card p-8 border border-white/10">
                        <h4 className="text-xl font-black uppercase tracking-tight mb-8 flex items-center gap-2">
                            <Calendar size={20} className="text-orange" /> Vývoj poptávek (6 měsíců)
                        </h4>
                        <div className="h-64 flex items-end justify-between gap-2 pt-10">
                            {stats?.monthlyData.map((d, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-3">
                                    <div className="w-full relative group">
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${(d.inquiries / (Math.max(...stats.monthlyData.map(md => md.inquiries)) || 1)) * 100}%` }}
                                            className="bg-gradient-to-t from-orange/20 to-orange rounded-t-lg min-h-[4px]"
                                        />
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                            {d.inquiries}
                                        </div>
                                    </div>
                                    <span className="text-[10px] text-text-muted font-bold uppercase">{d.month}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="glass-card p-8 border border-white/10">
                        <h4 className="text-xl font-black uppercase tracking-tight mb-8 flex items-center gap-2">
                            <PieChart size={20} className="text-orange" /> Top Značky ve skladu
                        </h4>
                        <div className="space-y-6">
                            {stats?.brands.map((b, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                                        <span className="text-text-muted">{b.name}</span>
                                        <span>{b.count} motorů</span>
                                    </div>
                                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(b.count / stats.totalMotors) * 100}%` }}
                                            className="h-full bg-orange"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                    <div className="glass-card p-8 border border-white/10">
                        <h4 className="text-xl font-black uppercase tracking-tight mb-8 flex items-center gap-2">
                            <Globe size={20} className="text-orange" /> Odkud přišli uživatelé
                        </h4>
                        <div className="space-y-6">
                            {stats?.sources.length ? stats.sources.map((s, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                                        <span className="text-text-muted">{s.name}</span>
                                        <span>{s.count} návštěv</span>
                                    </div>
                                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(s.count / (stats.sources[0]?.count || 1)) * 100}%` }}
                                            className="h-full bg-blue-500"
                                        />
                                    </div>
                                </div>
                            )) : <p className="text-text-muted text-sm italic">Zatím žádná data o zdrojích.</p>}
                        </div>
                    </div>

                    <div className="glass-card p-8 border border-white/10">
                        <h4 className="text-xl font-black uppercase tracking-tight mb-8 flex items-center gap-2">
                            <Search size={20} className="text-orange" /> Hledané výrazy na webu
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            {stats?.topSearches.length ? stats.topSearches.map((t, i) => (
                                <div key={i} className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between items-center">
                                    <span className="text-sm font-bold text-white">{t.term}</span>
                                    <span className="text-[10px] bg-orange/20 text-orange px-2 py-0.5 rounded-full font-black">{t.count}x</span>
                                </div>
                            )) : <p className="text-text-muted text-sm italic col-span-2">Zatím nic nehledali.</p>}
                        </div>
                    </div>
                </div>

                <div className="glass-card p-8 border border-white/10">
                    <h4 className="text-xl font-black uppercase tracking-tight mb-6">Stav zpracování poptávek</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {stats?.statusDistribution.map((s, i) => (
                            <div key={i} className="p-6 bg-white/5 rounded-2xl border border-white/10 text-center">
                                <p className="text-xs text-text-muted uppercase font-black tracking-widest mb-2">{s.name}</p>
                                <p className="text-4xl font-black">{s.count}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
};
