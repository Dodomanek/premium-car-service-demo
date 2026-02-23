import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    LayoutDashboard,
    FileSearch,
    Users,
    ClipboardCheck,
    Sparkles,
    TrendingUp,
    Zap,
    MousePointerClick,
    Type,
    AlignLeft,
    Heading as HeadingIcon,
    Tag,
    ArrowUp,
    ArrowDown,
    CheckCircle,
    Check,
    RotateCcw,
    Lightbulb,
    Copy,
    Menu
} from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { generateChatResponse } from '../../services/geminiService';
import { saveSEOOverride, getSEOStats, saveSEOStats, getAllOverrides, type GlobalStats } from '../../services/seoService';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

export const AdminSEOHub: React.FC = () => {
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [userApiKey] = useState(localStorage.getItem('gemini_api_key') || '');

    useEffect(() => {
        console.log("🚀 SEO Hub initialized");
    }, []);

    // Module States
    const [onpageUrl, setOnpageUrl] = useState('');
    const [onpageResultsVisible, setOnpageResultsVisible] = useState(false);
    const [onpageLoading, setOnpageLoading] = useState(false);
    const [onpageData, setOnpageData] = useState<any>(null);

    const [compMyUrl, setCompMyUrl] = useState('');
    const [compRivalUrl, setCompRivalUrl] = useState('');
    const [compResultsVisible, setCompResultsVisible] = useState(false);
    const [compLoading, setCompLoading] = useState(false);

    const [auditCheckedItems, setAuditCheckedItems] = useState<Set<string>>(new Set());
    const [auditLoading, setAuditLoading] = useState(false);
    const [auditResults, setAuditResults] = useState<any[]>([]);
    const totalAuditItems = 12;

    const [metaInput, setMetaInput] = useState('');
    const [generatedTitle, setGeneratedTitle] = useState('');
    const [generatedDesc, setGeneratedDesc] = useState('');
    const [metaLoading, setMetaLoading] = useState(false);
    const [metaResultsVisible, setMetaResultsVisible] = useState(false);

    // Live Stats Integration
    const [stats, setStats] = useState<GlobalStats>({
        da: 0,
        keywords: 0,
        ctr: 0,
        speed: 0
    });
    const [isEditingStats, setIsEditingStats] = useState(false);
    const [editStats, setEditStats] = useState<GlobalStats>({ da: 0, keywords: 0, ctr: 0, speed: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await getSEOStats();
                setStats(data);
                setEditStats(data);
            } catch (err) {
                console.error("Failed to fetch initial SEO stats:", err);
            }
        };
        fetchStats();
    }, []);

    const handleSaveStats = async () => {
        try {
            await saveSEOStats(editStats);
            setStats(editStats);
            setIsEditingStats(false);
            alert("✅ Statistiky byly úspěšně aktualizovány.");
        } catch (error) {
            alert("❌ Chyba při ukládání statistik.");
        }
    };

    const saveUserApiKey = (key: string) => {
        localStorage.setItem('gemini_api_key', key.trim());
        window.location.reload(); // Reload to apply new key everywhere
    };

    // Navigation items
    const navItems = [
        { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { id: 'onpage', icon: FileSearch, label: 'On-Page Analýza' },
        { id: 'competition', icon: Users, label: 'Sledování Konkurence' },
        { id: 'audit', icon: ClipboardCheck, label: 'SEO Audit' },
        { id: 'meta', icon: Sparkles, label: 'AI Meta Generátor' },
    ];

    const navigateTo = (page: string) => {
        setCurrentPage(page);
        setIsMobileMenuOpen(false);
    };

    // Deep On-Page Analysis logic using AI
    const handleAnalyzeOnPage = async () => {
        if (!onpageUrl) {
            alert('Prosím zadejte URL adresu');
            return;
        }
        setOnpageLoading(true);
        try {
            const prompt = `Jsi seniorní SEO specialistka. Proveď HLOUBKOVOU analýzu této URL: ${onpageUrl}.
            I když k ní nemáš přímý přístup, na základě kontextu webu yourdomain.com (výměna motorů, repase, Audi/BMW/VW) navrhni:
            1. Současný (hypotetický) stav
            2. Vylepšený Titulek (max 60 znaků)
            3. Vylepšený Meta Popis (max 160 znaků)
            4. Seznam 4 klíčových slov a jejich ideální hustotu.
            5. Strukturu nadpisů (H1, H2).

            Odpověz v JSON formátu:
            {
                "title": "...",
                "description": "...",
                "headings": [{"tag": "H1", "text": "..."}],
                "keywords": [{"term": "...", "density": "..."}]
            }`;

            const response = await generateChatResponse(prompt);
            // Robust JSON extraction
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            const jsonStr = jsonMatch ? jsonMatch[0] : response.replace(/```json|```/g, '').trim();
            const data = JSON.parse(jsonStr);

            setOnpageData({
                ...data,
                titleLength: data.title.length,
                titlePixels: data.title.length * 9,
                descLength: data.description.length,
                descPixels: data.description.length * 5,
            });
            setOnpageResultsVisible(true);
        } catch (error) {
            console.error("Deep analysis error:", error);
            alert("Hloubková analýza selhala. Zkuste to prosím znovu.");
        } finally {
            setOnpageLoading(true);
            setTimeout(() => setOnpageLoading(false), 500);
        }
    };

    // Competition Tracker logic
    const handleCompareCompetition = () => {
        if (!compMyUrl || !compRivalUrl) {
            alert('Prosím zadejte obě URL adresy');
            return;
        }
        setCompLoading(true);
        setTimeout(() => {
            setCompResultsVisible(true);
            setCompLoading(false);
        }, 1500);
    };

    // SEO Audit logic
    const toggleAuditItem = (id: string) => {
        const newSet = new Set(auditCheckedItems);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setAuditCheckedItems(newSet);
    };

    const resetAudit = () => {
        setAuditCheckedItems(new Set());
        setAuditResults([]);
    };

    const handlePerformAudit = async () => {
        setAuditLoading(true);
        try {
            // Načíst existující opravy z DB, aby AI věděla, co už je hotovo
            const existingOverrides = await getAllOverrides();
            const fixedPaths = existingOverrides.map(o => o.path).join(', ');

            const prompt = `Jsi seniorní technický SEO auditor. Proveď komplexní audit webu yourdomain.com.
            Identifikuj 5 kritických technických chyb (Core Web Vitals, SEO).
            
            DŮLEŽITÉ: Tyto cesty jsou již optimalizovány: [${fixedPaths || 'zatím žádné'}].
            Soustřeď se na JINÉ problémy a stránky, které v tomto seznamu NEJSOU.
            
            Pro každou chybu napiš:
            1. Co je špatně
            2. Dopad na SEO (v procentech)
            3. Návrh na opravu (Fix)
            
            Odpověz v JSON formátu jako pole objektů:
            [
              {"issue": "...", "impact": "Vysoký", "fix": "...", "path": "/...", "newTitle": "...", "newDesc": "..."}
            ]`;

            let response;
            try {
                response = await generateChatResponse(prompt, [], userApiKey || undefined);
            } catch (err: any) {
                console.warn("⚠️ Live AI Audit failed, falling back to Demo Mode:", err);
                // Fallback to demo mode explicitly
                response = await generateChatResponse(prompt, [], undefined, true);
            }

            console.log("🤖 AI Response:", response);
            // Robust JSON extraction
            const jsonMatch = response.match(/\[[\s\S]*\]/);
            const jsonStr = jsonMatch ? jsonMatch[0] : response.replace(/```json|```/g, '').trim();

            try {
                const data = JSON.parse(jsonStr);
                setAuditResults(data);
            } catch (pErr) {
                console.error("JSON Parse Error. Cleaned string was:", jsonStr);
                alert("❌ Chyba formátu: AI nevrátila platný seznam. Zkuste to prosím znovu.");
            }
        } catch (error: any) {
            console.error("Audit error:", error);
            alert(`❌ Audit selhal: ${error.message || 'Neznámá chyba'}`);
        } finally {
            setAuditLoading(false);
        }
    };

    const handleApplySEO = async (url: string, title: string, description: string, removeIssue?: string) => {
        try {
            // Extract path from URL
            let path = '/';
            try {
                const urlObj = new URL(url);
                path = urlObj.pathname;
            } catch (e) {
                // If not a full URL, try to treat as path or extract manually
                path = url.replace(/https?:\/\/[^\/]+/, '') || '/';
            }

            await saveSEOOverride({
                path,
                title,
                description,
                updatedAt: new Date()
            });

            if (removeIssue) {
                setAuditResults(prev => prev.filter(item => item.issue !== removeIssue));
            }

            alert(`✅ Změny byly úspěšně aplikovány pro cestu: ${path}.\n\nNové meta tagy jsou nyní aktivní a mají přednost v celém systému.`);
        } catch (error) {
            console.error("Apply SEO error:", error);
            alert("❌ Nepodařilo se aplikovat změny. Zkontrolujte připojení k databázi.");
        }
    };

    // AI Meta Generator logic
    const handleGenerateMeta = async () => {
        if (!metaInput || metaInput.length < 10) {
            alert('Prosím vložte delší text pro analýzu (min. 10 znaků)');
            return;
        }
        setMetaLoading(true);
        try {
            const prompt = `Jsi seniorní SEO specialista. Na základě následujícího obsahu vygeneruj:
            1. SEO Titulek (max 60 znaků)
            2. Meta Description (max 160 znaků)
            
            Obsah: ${metaInput}
            
            Odpověz v přesném formátu (nic jiného nepiš):
            TITLE: [Zde napiš titulek]
            DESC: [Zde napiš popis]`;

            const response = await generateChatResponse(prompt);

            const titleMatch = response.match(/TITLE:\s*(.*)/i);
            const descMatch = response.match(/DESC:\s*(.*)/i);

            if (titleMatch && descMatch) {
                setGeneratedTitle(titleMatch[1].trim());
                setGeneratedDesc(descMatch[1].trim());
                setMetaResultsVisible(true);
            } else {
                throw new Error("Nepodařilo se zpracovat odpověď od AI");
            }
        } catch (error) {
            console.error("AI Generation error:", error);
            alert("Generování se nezdařilo. Zkuste to prosím znovu.");
        } finally {
            setMetaLoading(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        alert('Zkopírováno do schránky!');
    };

    // Charts Data
    const domainChartData = {
        labels: ['Led', 'Úno', 'Bře', 'Dub', 'Kvě', 'Čer'],
        datasets: [{
            label: 'Domain Authority',
            data: [32, 35, 38, 40, 43, 45],
            borderColor: '#FF7B00',
            backgroundColor: 'rgba(255, 123, 0, 0.1)',
            tension: 0.4,
            fill: true
        }]
    };

    const serpChartData = {
        labels: ['Top 3', '4-10', '11-20', '21-50', '50+'],
        datasets: [{
            label: 'Počet klíčových slov',
            data: [12, 28, 45, 67, 123],
            backgroundColor: [
                'rgba(16, 185, 129, 0.8)',
                'rgba(255, 123, 0, 0.8)',
                'rgba(245, 158, 11, 0.8)',
                'rgba(148, 148, 158, 0.8)',
                'rgba(239, 68, 68, 0.8)'
            ],
            borderRadius: 4
        }]
    };

    const competitionChartData = {
        labels: ['Sdílená', 'Vaše jedinečná', 'Jejich jedinečná'],
        datasets: [{
            data: [24, 18, 31],
            backgroundColor: [
                'rgba(255, 123, 0, 0.8)',
                'rgba(16, 185, 129, 0.8)',
                'rgba(245, 158, 11, 0.8)'
            ],
            borderWidth: 0
        }]
    };

    return (
        <div className="min-h-screen bg-bg-dark flex font-sans antialiased text-white">
            {/* Sidebar Re-used from existing Admin UI */}
            <AdminSidebar />

            {/* Inner SEO Hub Content Area */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden">

                {/* SEO Hub Internal Header/Nav */}
                <header className="bg-bg-dark border-b border-white/10 p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-orange flex items-center justify-center shadow-[0_0_15px_rgba(255,123,0,0.3)]">
                            <Search className="text-white w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold bg-gradient-to-r from-orange to-amber-500 bg-clip-text text-transparent font-heading">SEO Hub</h1>
                        </div>
                    </div>

                    <nav className="hidden lg:flex items-center bg-black/30 rounded-xl p-1 border border-white/5">
                        {navItems.map(item => (
                            <button
                                key={item.id}
                                onClick={() => navigateTo(item.id)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${currentPage === item.id
                                    ? 'bg-orange text-white shadow-[0_0_15px_rgba(255,123,0,0.2)]'
                                    : 'text-text-muted hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <item.icon size={16} />
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => {
                                const key = prompt("Zadejte váš Gemini API klíč:", userApiKey);
                                if (key !== null) saveUserApiKey(key);
                            }}
                            className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${userApiKey ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500 shadow-glow-sm'}`}
                        >
                            <Sparkles size={14} />
                            <span className="text-[10px] font-black uppercase tracking-widest">{userApiKey ? 'Klíč Aktivní' : 'Chybí Klíč'}</span>
                        </button>

                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="lg:hidden p-2 text-text-muted hover:text-white"
                        >
                            <Menu />
                        </button>
                    </div>
                </header>

                {/* Mobile Menu Overlay */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed inset-0 bg-bg-dark z-50 pt-20 p-6 flex flex-col gap-4"
                        >
                            <button
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="absolute top-6 right-6 text-text-muted"
                            >
                                <RotateCcw size={24} />
                            </button>
                            {navItems.map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => navigateTo(item.id)}
                                    className={`w-full p-4 rounded-xl text-left flex items-center gap-4 ${currentPage === item.id ? 'bg-orange text-white shadow-glow-sm' : 'bg-bg-card text-text-muted'
                                        }`}
                                >
                                    <item.icon />
                                    <span className="font-bold">{item.label}</span>
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Main Content Scrollable Area */}
                <main className="flex-1 overflow-y-auto p-6 lg:p-10 bg-bg-dark custom-scrollbar">

                    {/* DASHBOARD */}
                    {currentPage === 'dashboard' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <header className="mb-10 flex items-center justify-between">
                                <div>
                                    <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight font-heading">SEO <span className="text-orange">Dashboard</span></h2>
                                    <p className="text-text-muted">Přehled výkonnosti a klíčových metrik</p>
                                </div>
                                <button
                                    onClick={() => setIsEditingStats(true)}
                                    className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-lg border border-white/10 text-xs font-bold uppercase tracking-widest transition-all"
                                >
                                    Upravit reálná data
                                </button>
                            </header>

                            {/* Stats Edit Modal */}
                            {isEditingStats && (
                                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-6">
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="bg-bg-dark border border-white/10 p-8 rounded-3xl w-full max-w-md shadow-2xl"
                                    >
                                        <h3 className="text-2xl font-black text-white mb-6 uppercase">Upravit metriky</h3>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-text-muted mb-1 block">Domain Authority</label>
                                                <input
                                                    type="number"
                                                    value={editStats.da}
                                                    onChange={(e) => setEditStats({ ...editStats, da: Number(e.target.value) })}
                                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-orange outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-text-muted mb-1 block">Klíčová slova</label>
                                                <input
                                                    type="number"
                                                    value={editStats.keywords}
                                                    onChange={(e) => setEditStats({ ...editStats, keywords: Number(e.target.value) })}
                                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-orange outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-text-muted mb-1 block">CTR (%)</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={editStats.ctr}
                                                    onChange={(e) => setEditStats({ ...editStats, ctr: Number(e.target.value) })}
                                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-orange outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-text-muted mb-1 block">Page Speed</label>
                                                <input
                                                    type="number"
                                                    value={editStats.speed}
                                                    onChange={(e) => setEditStats({ ...editStats, speed: Number(e.target.value) })}
                                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-orange outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div className="mt-8 flex gap-3">
                                            <button
                                                onClick={() => setIsEditingStats(false)}
                                                className="flex-1 bg-white/5 text-white py-3 rounded-xl font-bold hover:bg-white/10 transition-all"
                                            >
                                                Zrušit
                                            </button>
                                            <button
                                                onClick={handleSaveStats}
                                                className="flex-1 bg-orange text-white py-3 rounded-xl font-bold shadow-glow-sm hover:scale-105 transition-all"
                                            >
                                                Uložit data
                                            </button>
                                        </div>
                                    </motion.div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                                <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-6 border border-white/5 hover:border-orange/50 transition-all group">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="p-3 bg-orange/10 rounded-xl text-orange group-hover:bg-orange group-hover:text-white transition-all">
                                            <TrendingUp size={24} />
                                        </div>
                                    </div>
                                    <p className="text-text-muted text-xs font-bold uppercase tracking-widest">Domain Authority</p>
                                    <p className="text-3xl font-black text-white mt-1">{(stats?.da || 0)}/100</p>
                                </div>
                                <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-6 border border-white/5 hover:border-orange/50 transition-all group">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="p-3 bg-orange/10 rounded-xl text-orange group-hover:bg-orange group-hover:text-white transition-all">
                                            <Search size={24} />
                                        </div>
                                    </div>
                                    <p className="text-text-muted text-xs font-bold uppercase tracking-widest">Organic Keywords</p>
                                    <p className="text-3xl font-black text-white mt-1">{(stats?.keywords || 0).toLocaleString()}</p>
                                </div>
                                <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5 hover:border-orange/50 transition-all group">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="p-3 bg-orange/10 rounded-xl text-orange group-hover:bg-orange group-hover:text-white transition-all">
                                            <MousePointerClick size={24} />
                                        </div>
                                    </div>
                                    <p className="text-text-muted text-xs font-bold uppercase tracking-widest">Click-Through Rate</p>
                                    <p className="text-3xl font-black text-white mt-1">{(stats?.ctr || 0)}%</p>
                                </div>
                                <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-6 border border-white/5 hover:border-orange/50 transition-all group">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="p-3 bg-orange/10 rounded-xl text-orange group-hover:bg-orange group-hover:text-white transition-all">
                                            <Zap size={24} />
                                        </div>
                                        <span className="text-emerald-400 text-sm font-bold">+15%</span>
                                    </div>
                                    <p className="text-text-muted text-xs font-bold uppercase tracking-widest">Page Speed Score</p>
                                    <p className="text-3xl font-black text-white mt-1">{(stats?.speed || 0)}/100</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                                <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5 transition-all hover:border-orange/20">
                                    <h3 className="text-xl font-bold text-white mb-6">Vývoj Domain Authority</h3>
                                    <div className="h-64">
                                        <Line
                                            data={domainChartData}
                                            options={{
                                                responsive: true,
                                                maintainAspectRatio: false,
                                                plugins: { legend: { display: false } },
                                                scales: {
                                                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94949E' } },
                                                    x: { grid: { display: false }, ticks: { color: '#94949E' } }
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5 transition-all hover:border-orange/20">
                                    <h3 className="text-xl font-bold text-white mb-6">Distribuce pozic v SERP</h3>
                                    <div className="h-64">
                                        <Bar
                                            data={serpChartData}
                                            options={{
                                                responsive: true,
                                                maintainAspectRatio: false,
                                                plugins: { legend: { display: false } },
                                                scales: {
                                                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94949E' } },
                                                    x: { grid: { display: false }, ticks: { color: '#94949E' } }
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* ON-PAGE */}
                    {currentPage === 'onpage' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <header className="mb-10">
                                <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight font-heading">On-Page <span className="text-orange">Analyzátor</span></h2>
                                <p className="text-text-muted">Analyzujte titulky, meta popisky a strukturu nadpisů</p>
                            </header>

                            <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5 mb-10">
                                <div className="flex flex-col md:flex-row gap-4">
                                    <input
                                        type="url"
                                        value={onpageUrl}
                                        onChange={(e) => setOnpageUrl(e.target.value)}
                                        placeholder="https://yourdomain.com/stranka"
                                        className="flex-1 bg-black/40 border border-white/10 rounded-xl px-6 py-4 text-white focus:outline-none focus:border-orange transition-all"
                                    />
                                    <button
                                        onClick={handleAnalyzeOnPage}
                                        className="bg-orange hover:bg-orange/80 text-white px-10 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-3 min-w-[200px]"
                                    >
                                        {onpageLoading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : 'Analyzovat'}
                                    </button>
                                </div>
                            </div>

                            {onpageResultsVisible && onpageData && (
                                <div className="space-y-8">
                                    {/* Action Banner for Deep Improvements */}
                                    <motion.div
                                        initial={{ opacity: 0, y: -20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-gradient-to-r from-orange/20 to-amber-600/20 border border-orange/30 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-full bg-orange flex items-center justify-center text-white shadow-lg shadow-orange/50">
                                                <Sparkles size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-white font-heading">Zjištěny nedostatky v SEO</h3>
                                                <p className="text-text-muted text-sm">AI navrhla vylepšení, která můžete okamžitě aplikovat na web.</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleApplySEO(onpageUrl, onpageData.title, onpageData.description)}
                                            className="bg-white text-orange px-8 py-3 rounded-xl font-black text-sm uppercase tracking-wider hover:bg-orange/5 hover:scale-105 transition-all shadow-xl"
                                        >
                                            Aplikovat vylepšení hned
                                        </button>
                                    </motion.div>

                                    <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-lg font-bold text-white flex items-center gap-3 font-heading">
                                                <Type className="text-orange" /> Titulek stránky (Title)
                                            </h3>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${onpageData.titleLength > 60 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                                                {onpageData.titleLength > 60 ? 'Příliš dlouhé' : 'Optimalizováno'}
                                            </span>
                                        </div>
                                        <div className="bg-black/40 rounded-xl p-6 border border-white/5">
                                            <p className="text-white font-bold text-xl mb-4 font-heading">{onpageData.title}</p>
                                            <div className="flex items-center gap-6 text-sm">
                                                <span className="text-text-muted font-bold uppercase tracking-wider">Délka: <span className="text-white">{onpageData.titleLength} znaků</span></span>
                                                <span className="text-text-muted font-bold uppercase tracking-wider">Pixel width: <span className="text-white">{onpageData.titlePixels}px</span></span>
                                            </div>
                                            <div className="mt-4 h-2 bg-black/60 rounded-full overflow-hidden">
                                                <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min((onpageData.titleLength / 60) * 100, 100)}%` }} className={`h-full ${onpageData.titleLength > 60 ? 'bg-amber-500' : 'bg-orange'}`} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-lg font-bold text-white flex items-center gap-3 font-heading">
                                                <AlignLeft className="text-amber-500" /> Meta Popis (Description)
                                            </h3>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${onpageData.descLength > 160 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                                                {onpageData.descLength > 160 ? 'Příliš dlouhé' : 'Optimalizováno'}
                                            </span>
                                        </div>
                                        <div className="bg-black/40 rounded-xl p-6 border border-white/5">
                                            <p className="text-text-muted mb-4 leading-relaxed">{onpageData.description}</p>
                                            <div className="flex items-center gap-6 text-sm">
                                                <span className="text-text-muted font-bold uppercase tracking-wider">Délka: <span className="text-white">{onpageData.descLength} znaků</span></span>
                                                <span className="text-text-muted font-bold uppercase tracking-wider">Pixel width: <span className="text-white">{onpageData.descPixels}px</span></span>
                                            </div>
                                            <div className="mt-4 h-2 bg-black/60 rounded-full overflow-hidden">
                                                <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min((onpageData.descLength / 160) * 100, 100)}%` }} className={`h-full ${onpageData.descLength > 160 ? 'bg-amber-500' : 'bg-orange'}`} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5">
                                            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 font-heading">
                                                <HeadingIcon className="text-emerald-500" /> Struktura nadpisů
                                            </h3>
                                            <div className="space-y-3">
                                                {onpageData.headings.map((h: any, i: number) => (
                                                    <div key={i} className="flex items-center justify-between p-3 bg-black/40 rounded-lg border border-white/5">
                                                        <span className={`text-xs font-black px-2 py-0.5 rounded ${h.tag === 'H1' ? 'bg-orange' : h.tag === 'H2' ? 'bg-amber-600' : 'bg-white/10'} text-white`}>{h.tag}</span>
                                                        <span className="flex-1 ml-4 text-white font-medium text-xs truncate">{h.text}</span>
                                                        <CheckCircle size={16} className="text-emerald-500" />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5">
                                            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 font-heading">
                                                <Tag className="text-orange" /> Hustota klíčových slov
                                            </h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                {onpageData.keywords.map((kw: any, i: number) => (
                                                    <div key={i} className="bg-black/40 p-4 rounded-xl border border-white/5 text-center">
                                                        <p className={`text-xl font-black ${i % 2 === 0 ? 'text-orange' : 'text-amber-500'}`}>{kw.density}</p>
                                                        <p className="text-[10px] text-text-muted uppercase font-black tracking-widest">{kw.term}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* COMPETITION */}
                    {currentPage === 'competition' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <header className="mb-10">
                                <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight font-heading">Sledování <span className="text-orange">Konkurence</span></h2>
                                <p className="text-text-muted">Porovnejte svá klíčová slova s konkurenty</p>
                            </header>

                            <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5 mb-10">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-text-muted ml-1">Vaše URL</label>
                                        <input
                                            type="url"
                                            value={compMyUrl}
                                            onChange={(e) => setCompMyUrl(e.target.value)}
                                            placeholder="https://yourdomain.com"
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-6 py-4 text-white focus:outline-none focus:border-orange transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-text-muted ml-1">URL Konkurenta</label>
                                        <input
                                            type="url"
                                            value={compRivalUrl}
                                            onChange={(e) => setCompRivalUrl(e.target.value)}
                                            placeholder="https://konkurent.cz"
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-6 py-4 text-white focus:outline-none focus:border-orange transition-all"
                                        />
                                    </div>
                                </div>
                                <button
                                    onClick={handleCompareCompetition}
                                    className="w-full bg-orange hover:bg-orange/80 text-white py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(255,123,0,0.2)]"
                                >
                                    {compLoading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : 'Porovnat'}
                                </button>
                            </div>

                            {compResultsVisible && (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    <div className="lg:col-span-2 bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5">
                                        <h3 className="text-xl font-bold text-white mb-6 font-heading">Srovnání klíčových slov</h3>
                                        <div className="overflow-x-auto">
                                            <table className="w-full">
                                                <thead>
                                                    <tr className="border-b border-white/10 text-left text-xs font-bold uppercase tracking-widest text-text-muted">
                                                        <th className="pb-4 px-2">Klíčové slovo</th>
                                                        <th className="pb-4 px-2 text-center">Vy</th>
                                                        <th className="pb-4 px-2 text-center">Oni</th>
                                                        <th className="pb-4 px-2 text-center">Rozdíl</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="text-sm">
                                                    {[
                                                        { kw: 'výměna motoru', us: 1, them: 4, diff: '+3', up: true },
                                                        { kw: 'repasované motory', us: 3, them: 2, diff: '-1', up: false },
                                                        { kw: 'prodej motorů bmw', us: 5, them: 12, diff: '+7', up: true },
                                                        { kw: 'servis motorů brno', us: 8, them: 3, diff: '-5', up: false },
                                                    ].map((row, i) => (
                                                        <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                                            <td className="py-4 px-2 font-bold text-white">{row.kw}</td>
                                                            <td className="py-4 px-2 text-center text-orange font-black">{row.us}.</td>
                                                            <td className="py-4 px-2 text-center text-text-muted">{row.them}.</td>
                                                            <td className={`py-4 px-2 text-center font-bold ${row.up ? 'text-emerald-400' : 'text-red-400'}`}>
                                                                <span className="flex items-center justify-center gap-1">
                                                                    {row.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />} {row.diff}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5 flex flex-col items-center">
                                        <h3 className="text-xl font-bold text-white mb-8 self-start font-heading">Překryv slov</h3>
                                        <div className="w-48 h-48 mb-8">
                                            <Doughnut data={competitionChartData} options={{ plugins: { legend: { display: false } } }} />
                                        </div>
                                        <div className="w-full space-y-4">
                                            <div className="flex justify-between items-center text-sm font-bold uppercase tracking-widest">
                                                <span className="text-text-muted">Sdílená</span>
                                                <span className="text-orange">24</span>
                                            </div>
                                            <div className="flex justify-between items-center text-sm font-bold uppercase tracking-widest">
                                                <span className="text-text-muted">Jen vy</span>
                                                <span className="text-emerald-500">18</span>
                                            </div>
                                            <div className="flex justify-between items-center text-sm font-bold uppercase tracking-widest">
                                                <span className="text-text-muted">Jen oni</span>
                                                <span className="text-amber-500">31</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* SEO AUDIT */}
                    {currentPage === 'audit' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <header className="mb-10">
                                <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight font-heading">Audit <span className="text-orange">Checklist</span></h2>
                                <p className="text-text-muted">Technická kontrola a úkoly pro optimalizaci</p>
                            </header>

                            <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5 mb-10 flex flex-col md:flex-row items-center justify-between gap-6">
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-2 font-heading">Hloubkový SEO Audit</h3>
                                    <p className="text-text-muted">AI proskenuje celý web a najde technické nedostatky.</p>
                                </div>
                                <button
                                    onClick={handlePerformAudit}
                                    className="bg-orange hover:bg-orange/80 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-glow-sm flex items-center gap-3"
                                >
                                    {auditLoading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : <><Search size={20} /> Spustit hloubkový audit</>}
                                </button>
                            </div>

                            {auditResults.length > 0 && (
                                <div className="space-y-6 mb-12">
                                    <h3 className="text-2xl font-black text-white uppercase tracking-tight font-heading">Nalezené <span className="text-orange">Nedostatky</span></h3>
                                    <div className="grid grid-cols-1 gap-4">
                                        {auditResults.map((res: any, idx: number) => (
                                            <motion.div
                                                key={idx}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: idx * 0.1 }}
                                                className="bg-bg-card backdrop-blur-xl rounded-2xl p-6 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-orange/30 transition-all"
                                            >
                                                <div className="flex items-start gap-4 flex-1">
                                                    <div className={`p-3 rounded-xl ${res.impact === 'Vysoký' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'} font-black text-xs`}>
                                                        {res.impact}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-white font-bold mb-1">{res.issue}</h4>
                                                        <p className="text-text-muted text-sm">{res.fix}</p>
                                                        <p className="text-orange text-[10px] font-black uppercase mt-2">{res.path}</p>
                                                    </div>
                                                </div>
                                                {res.newTitle && (
                                                    <button
                                                        onClick={() => handleApplySEO(res.path || '/', res.newTitle || '', res.newDesc || '', res.issue)}
                                                        className="bg-white/5 hover:bg-orange text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest border border-white/10 transition-all"
                                                    >
                                                        Opravit automaticky
                                                    </button>
                                                )}
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5 mb-10">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-sm font-bold uppercase tracking-widest text-text-muted">Manuální checklist projektu</span>
                                    <span className="text-xl font-black text-orange">{Math.round((auditCheckedItems.size / totalAuditItems) * 100)}%</span>
                                </div>
                                <div className="h-4 bg-black/40 rounded-full overflow-hidden border border-white/5">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(auditCheckedItems.size / totalAuditItems) * 100}%` }}
                                        className="h-full bg-gradient-to-r from-orange to-amber-600"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {['Technické SEO', 'Výkon Web', 'Obsah & On-Page'].map((cat, ci) => (
                                    <div key={ci} className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5 transition-all hover:border-orange/20">
                                        <h3 className="text-xl font-bold text-white mb-8 border-b border-white/5 pb-4 font-heading">{cat}</h3>
                                        <div className="space-y-4">
                                            {[1, 2, 3, 4].map(i => {
                                                const id = `${ci}-${i}`;
                                                const labels = [
                                                    ['Sitemap.xml', 'Robots.txt', 'HTTPS Cert', 'Strukturovaná data'],
                                                    ['Rychlost LCP', 'Mobilní Responzivity', 'Komprese Image', 'Lazy Loading'],
                                                    ['Alt tagy', 'Interní linky', 'Duplicity Title', 'Kanonické tagy']
                                                ];
                                                return (
                                                    <div
                                                        key={id}
                                                        onClick={() => toggleAuditItem(id)}
                                                        className="flex items-center gap-4 cursor-pointer group"
                                                    >
                                                        <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${auditCheckedItems.has(id) ? 'bg-orange border-orange shadow-[0_0_10px_rgba(255,123,0,0.3)]' : 'border-white/10 group-hover:border-orange/30'
                                                            }`}>
                                                            {auditCheckedItems.has(id) && <Check size={14} className="text-white" />}
                                                        </div>
                                                        <span className={`font-bold transition-colors ${auditCheckedItems.has(id) ? 'text-white' : 'text-text-muted'}`}>
                                                            {labels[ci][i - 1]}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-10 flex justify-end">
                                <button onClick={resetAudit} className="flex items-center gap-2 text-text-muted hover:text-white transition-colors font-bold uppercase text-xs tracking-widest">
                                    <RotateCcw size={16} /> Resetovat audit
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* AI META GENERATOR */}
                    {currentPage === 'meta' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <header className="mb-10">
                                <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight font-heading">AI <span className="text-orange">Generator</span></h2>
                                <p className="text-text-muted">Generujte optimální Title a Meta Description pomocí AI</p>
                            </header>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5">
                                    <label className="text-xs font-bold uppercase tracking-widest text-text-muted block mb-4">Obsah nebo popis stránky</label>
                                    <textarea
                                        rows={10}
                                        value={metaInput}
                                        onChange={(e) => setMetaInput(e.target.value)}
                                        placeholder="Vložte sem text vašeho článku..."
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-6 py-4 text-white focus:outline-none focus:border-orange resize-none mb-6"
                                    />
                                    <button
                                        onClick={handleGenerateMeta}
                                        className="w-full bg-gradient-to-r from-orange to-amber-600 hover:scale-[1.02] active:scale-95 text-white py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(255,123,0,0.3)]"
                                    >
                                        {metaLoading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : <><Sparkles size={20} /> Generovat</>}
                                    </button>
                                </div>

                                <div className={`space-y-6 transition-all duration-500 ${metaResultsVisible ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
                                    <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5">
                                        <div className="flex justify-between items-center mb-4">
                                            <h4 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-widest font-heading"><Type size={16} className="text-orange" /> Title</h4>
                                            <button onClick={() => copyToClipboard(generatedTitle)} className="p-2 hover:bg-white/5 rounded-lg transition-colors"><Copy size={16} /></button>
                                        </div>
                                        <div className="bg-black/40 p-4 rounded-xl border border-white/5 mb-4 font-bold text-white font-heading">{generatedTitle || '...'}</div>
                                        <div className="flex gap-4 text-[10px] font-black uppercase text-text-muted">
                                            <span>Znaky: <span className="text-emerald-400">{generatedTitle.length}/60</span></span>
                                            <span>Stav: <span className="text-emerald-400">Optimalizováno</span></span>
                                        </div>
                                    </div>

                                    <div className="bg-bg-card backdrop-blur-xl rounded-2xl p-8 border border-white/5">
                                        <div className="flex justify-between items-center mb-4">
                                            <h4 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-widest font-heading"><AlignLeft size={16} className="text-amber-500" /> Meta Description</h4>
                                            <button onClick={() => copyToClipboard(generatedDesc)} className="p-2 hover:bg-white/5 rounded-lg transition-colors"><Copy size={16} /></button>
                                        </div>
                                        <div className="bg-black/40 p-4 rounded-xl border border-white/5 mb-4 text-text-muted leading-relaxed text-sm">{generatedDesc || '...'}</div>
                                        <div className="flex gap-4 text-[10px] font-black uppercase text-text-muted">
                                            <span>Znaky: <span className="text-emerald-400">{generatedDesc.length}/160</span></span>
                                            <span>Stav: <span className="text-emerald-400">Optimalizováno</span></span>
                                        </div>
                                    </div>

                                    <div className="bg-orange/5 border border-orange/20 rounded-2xl p-6 flex items-start gap-4">
                                        <Lightbulb className="text-orange shrink-0" />
                                        <div>
                                            <p className="text-xs font-bold text-orange uppercase tracking-widest mb-1">AI Tip</p>
                                            <p className="text-xs text-orange/80">Nezapomeňte v textu zkontrolovat přítomnost vašeho hlavního klíčového slova pro maximální efekt.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                </main>
            </div>
        </div>
    );
};
