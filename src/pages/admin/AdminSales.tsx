import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Search, TrendingUp, DollarSign, Package, X,
    Truck, AlertCircle, BarChart2, Settings, Download,
    Users, ChevronRight, Printer, Filter,
    ChevronLeft, Share2, Map as MapIcon
} from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { DeliveryMap } from '../../components/admin/DeliveryMap';
import {
    getSales, addSale, updateSale, deleteSale, deleteAllSales, type SaleRecord,
    getDeliveries, type DeliveryRecord,
    getComplaints, type ComplaintRecord
} from '../../services/salesService';
import { getAuditLogs, type AuditLog } from '../../services/auditService';
import { getStaff, addStaff, deleteStaff, type Staff } from '../../services/personnelService';

type Tab = 'transakce' | 'rozvozy' | 'reklamace' | 'grafy' | 'system';

export const AdminSales: React.FC<{ hideSidebar?: boolean }> = ({ hideSidebar = false }) => {
    const [activeTab, setActiveTab] = useState<Tab>('transakce');
    const [sales, setSales] = useState<SaleRecord[]>([]);
    const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
    const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
    const [staff, setStaff] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(true);
    const [monthlyTarget, setMonthlyTarget] = useState(500000);
    const [systemSubTab, setSystemSubTab] = useState<'menu' | 'personnel' | 'settings' | 'history'>('menu');
    const [editingSale, setEditingSale] = useState<SaleRecord | null>(null);
    const [importProgress, setImportProgress] = useState(0);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [brandFilter, setBrandFilter] = useState('Všechny');
    const [sellerFilter, setSellerFilter] = useState('Všichni');
    const [driverFilter, setDriverFilter] = useState('Všichni');
    const [graphView, setGraphView] = useState<'weekly' | 'monthly'>('monthly');
    const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
    const [isMobile, setIsMobile] = useState(false);
    const [showMap, setShowMap] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);
    const parseDate = (dateStr: string): Date | null => {
        if (!dateStr) return null;
        let date: Date;
        if (dateStr.includes('.')) {
            const [d, m, y] = dateStr.split('.').map(Number);
            date = new Date(y, m - 1, d);
        } else if (dateStr.includes('-')) {
            const parts = dateStr.split('-');
            if (parts[0].length === 4) { // YYYY-MM-DD
                date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
            } else { // DD-MM-YYYY
                date = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
            }
        } else {
            date = new Date(dateStr);
        }
        return isNaN(date.getTime()) ? null : date;
    };

    const formatDateToISO = (date: Date): string => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    const getWeekInfo = (dateStr: string) => {
        const date = parseDate(dateStr);
        if (!date) return { week: 0, year: 0 };

        // Use local values to avoid timezone shifts
        const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const dayNum = d.getDay() || 7;
        d.setDate(d.getDate() + 4 - dayNum);
        const year = d.getFullYear();
        const yearStart = new Date(year, 0, 1);
        const week = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
        return { week, year };
    };

    const now = new Date();
    const [viewDate, setViewDate] = useState({ week: getWeekInfo(formatDateToISO(now)).week, year: now.getFullYear() });
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [salesData, deliveriesData, complaintsData, staffData, logsData] = await Promise.all([
                getSales(),
                getDeliveries(),
                getComplaints(),
                getStaff(),
                getAuditLogs(30)
            ]);
            setSales(salesData);
            setComplaints(complaintsData);
            setStaff(staffData);
            setAuditLogs(logsData);

            // Consolidate: if sale has a driver, it's a delivery
            const salesAsDeliveries = salesData
                .filter(s => s.driver && s.driver !== '')
                .map(s => ({
                    id: s.id,
                    driver: s.driver,
                    item: s.item,
                    customerName: s.customerName,
                    deliveryCity: s.deliveryCity,
                    address: s.deliveryAddress,
                    phone: s.primaryPhone,
                    status: 'pending' as const,
                    date: s.date
                }));

            setDeliveries([...deliveriesData, ...salesAsDeliveries]);
        } catch (error) {
            console.error("Error loading data", error);
        } finally {
            setLoading(false);
        }
    };

    const processImportedData = async (data: any[], isHeaderOne: boolean = false) => {
        const importedSales: Omit<SaleRecord, 'id'>[] = [];

        // Find which column is which for Header:1 (Excel)
        let colMapping = { date: 0, item: 1, seller: 7, purchPLN: 8, saleCZK: 10, profit: 11, supplier: 12, driver: 14, city: 15, customer: 16, phone: 17 };

        for (let i = 0; i < data.length; i++) {
            const row = data[i];
            if (!row || (Array.isArray(row) && row.length === 0)) continue;

            let sale: any = {};

            if (isHeaderOne) {
                // Heuristic to skip header row or empty rows
                const rowStr = JSON.stringify(row).toLowerCase();
                if (rowStr.includes('položka') || rowStr.includes('item') || rowStr.includes('produkce')) continue;

                // Flexible mapping: if col 1 is empty but col 0 has something, maybe it's the item
                let itemName = String(row[colMapping.item] || row[0] || '').trim();
                let dateVal = row[colMapping.date];

                if (!itemName || itemName === "" || itemName === "undefined") continue;
                if (itemName.length < 2) continue; // Skip noise

                let finalDate = formatDateToISO(new Date());
                if (dateVal instanceof Date) {
                    finalDate = formatDateToISO(dateVal);
                } else {
                    const parsed = parseDate(String(dateVal || ''));
                    if (parsed) finalDate = formatDateToISO(parsed);
                }

                sale = {
                    item: itemName,
                    brand: String(row[2] || row[3] || ''),
                    model: String(row[3] || ''),
                    conditionNote: String(row[6] || ''),
                    supplier: String(row[colMapping.supplier] || ''),
                    exchangeRatePLN: 5.6,
                    seller: String(row[colMapping.seller] || ''),
                    date: finalDate,
                    purchasePricePLN: parseFloat(row[colMapping.purchPLN]) || 0,
                    purchasePriceCZK: Math.round((parseFloat(row[colMapping.purchPLN]) || 0) * 5.6),
                    salePriceCZK: parseFloat(row[colMapping.saleCZK]) || 0,
                    profitCZK: parseFloat(row[colMapping.profit]) || 0,
                    driver: String(row[colMapping.driver] || ''),
                    deliveryCity: String(row[colMapping.city] || ''),
                    destinationCity: '',
                    customerName: String(row[colMapping.customer] || ''),
                    deliveryAddress: String(row[colMapping.customer] || ''),
                    primaryPhone: String(row[colMapping.phone] || ''),
                    backupPhone: ''
                };
            } else {
                // Object mapping (CSV with headers)
                const itemName = String(row.Položka || row.item || row.Produkce || row.Zboží || row.Item || '');
                if (!itemName || itemName.trim() === "" || itemName.toLowerCase().includes('položka')) continue;

                let finalDate = formatDateToISO(new Date());
                const rawDate = row.Datum || row.Date || row.date || row.datum;
                const parsed = parseDate(String(rawDate || ''));
                if (parsed) finalDate = formatDateToISO(parsed);

                sale = {
                    item: itemName,
                    brand: String(row.Značka || row.brand || row.Brand || ''),
                    model: String(row.Model || row.model || ''),
                    conditionNote: String(row.Poznámka || row.Pozn || row.Note || ''),
                    supplier: String(row.Dodavatel || row.Source || row.Supplier || ''),
                    exchangeRatePLN: 5.6,
                    seller: String(row.Prodejce || row.Seller || ''),
                    date: finalDate,
                    purchasePricePLN: 0,
                    purchasePriceCZK: Number(row.Nákup) || Number(row.Purchase) || Number(row.nákup) || 0,
                    salePriceCZK: Number(row.Prodej) || Number(row.Sale) || Number(row.prodej) || 0,
                    profitCZK: (Number(row.Prodej) || Number(row.Sale) || 0) - (Number(row.Nákup) || Number(row.Purchase) || 0),
                    driver: String(row.Řidič || row.Driver || row.řidič || ''),
                    deliveryCity: String(row.Město || row.City || row.město || ''),
                    destinationCity: '',
                    customerName: String(row.Zákazník || row.Customer || row.zákazník || ''),
                    deliveryAddress: String(row.Adresa || row.Address || row.adresa || ''),
                    primaryPhone: String(row.Telefon || row.Phone || row.telefon || ''),
                    backupPhone: ''
                };
            }
            importedSales.push(sale);
        }

        if (importedSales.length === 0) {
            alert('Nenalezena žádná platná data k importu.');
            return;
        }

        try {
            setLoading(true);
            setImportProgress(1);

            let addedCount = 0;
            let skippedCount = 0;

            for (let i = 0; i < importedSales.length; i++) {
                const imported = importedSales[i];

                // Check for duplicates
                // Check for duplicates with normalized date strings
                const isDuplicate = sales.some(existing => {
                    const existingNorm = parseDate(existing.date);
                    const importedNorm = parseDate(imported.date);
                    return existing.item === imported.item &&
                        (existingNorm && importedNorm && formatDateToISO(existingNorm) === formatDateToISO(importedNorm)) &&
                        existing.customerName === imported.customerName &&
                        Number(existing.salePriceCZK) === Number(imported.salePriceCZK);
                });

                if (!isDuplicate) {
                    await addSale(imported);
                    addedCount++;
                } else {
                    skippedCount++;
                }

                setImportProgress(Math.round(((i + 1) / importedSales.length) * 100));
            }

            loadData();
            setTimeout(() => {
                alert(`Import dokončen.\nCelkem nalezeno v souboru: ${importedSales.length} položek\nNově přidáno: ${addedCount} položek\nJiž v databázi (přeskočeno): ${skippedCount} položek`);
                setImportProgress(0);
            }, 500);
        } catch (e) {
            console.error(e);
            alert('Chyba při importu dat.');
            setImportProgress(0);
        } finally {
            setLoading(false);
        }
    };

    const handleWipeData = async () => {
        if (confirm('VAROVÁNÍ: Opravdu chcete smazat VŠECHNA data prodejů a rozvozů? Tato akce je nevratná.')) {
            if (confirm('POTVRĎTE SMAZÁNÍ: Zadejte "SMAZAT" pro trvalé odstranění.')) {
                try {
                    setLoading(true);
                    await deleteAllSales();
                    loadData();
                    alert('Všechna data byla úspěšně smazána.');
                } catch (e) {
                    console.error(e);
                    alert('Chyba při mazání dat.');
                } finally {
                    setLoading(false);
                }
            }
        }
    };

    const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const isXLSX = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');

        if (isXLSX) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
                let allMergedData: any[] = [];
                workbook.SheetNames.forEach(name => {
                    const worksheet = workbook.Sheets[name];
                    const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                    allMergedData = [...allMergedData, ...json];
                });
                processImportedData(allMergedData, true);
            };
            reader.readAsBinaryString(file);
        } else {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    processImportedData(results.data);
                }
            });
        }
    };

    const handleExportCSV = () => {
        const csv = Papa.unparse(sales);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `export_prodeje_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredSalesByWeek = sales.filter(s => {
        const info = getWeekInfo(s.date);
        return info.week === viewDate.week && info.year === viewDate.year;
    });


    const weeklyStats = {
        revenue: filteredSalesByWeek.reduce((sum, s) => sum + (Number(s.salePriceCZK) || 0), 0),
        profit: filteredSalesByWeek.reduce((sum, s) => sum + (Number(s.profitCZK) || 0), 0),
        count: filteredSalesByWeek.length
    };

    // Real stats for charts (scoped to month of selected week)
    const dateFromWeek = (w: number, y: number) => {
        const d = new Date(y, 0, 1);
        const dayNum = d.getDay() || 7;
        const diff = (w - 1) * 7 + (4 - dayNum); // Thursday
        return new Date(y, 0, 1 + diff);
    };

    const periodMonth = dateFromWeek(viewDate.week, viewDate.year).getMonth();
    const periodYear = dateFromWeek(viewDate.week, viewDate.year).getFullYear();

    // Data for graphs - filtered by selected view (Weekly or Monthly)
    const graphSales = sales.filter(s => {
        const info = getWeekInfo(s.date);
        if (graphView === 'weekly') {
            return info.week === viewDate.week && info.year === viewDate.year;
        } else {
            const d = parseDate(s.date);
            return d && d.getMonth() === periodMonth && d.getFullYear() === periodYear;
        }
    });

    const sellerStats = graphSales.reduce((acc, sale) => {
        const seller = sale.seller || 'Neznámý';
        if (!acc[seller]) acc[seller] = { profit: 0, count: 0 };
        acc[seller].profit += Number(sale.profitCZK) || 0;
        acc[seller].count += 1;
        return acc;
    }, {} as Record<string, { profit: number; count: number }>);

    const sortedSellers = Object.entries(sellerStats)
        .sort(([, a], [, b]) => b.profit - a.profit)
        .slice(0, 4);

    const maxSellerProfit = Math.max(...sortedSellers.map(([, s]) => s.profit), 1);

    // Weekly Trend Data (Last 10 weeks for comparison)
    const last10Weeks = [];
    for (let i = 9; i >= 0; i--) {
        let w = viewDate.week - i;
        let y = viewDate.year;
        while (w < 1) { w += 52; y--; }
        const weekSales = sales.filter(s => {
            const info = getWeekInfo(s.date);
            return info.week === w && info.year === y;
        });
        last10Weeks.push({
            label: `T${w}`,
            revenue: weekSales.reduce((sum, s) => sum + (Number(s.salePriceCZK) || 0), 0),
            profit: weekSales.reduce((sum, s) => sum + (Number(s.profitCZK) || 0), 0),
            isCurrent: i === 0
        });
    }
    const maxWeekRevenue = Math.max(...last10Weeks.map(w => w.revenue), 1);

    // Dynamic percentages for dashboard
    const currentRevenue = graphSales.reduce((sum, s) => sum + (Number(s.salePriceCZK) || 0), 0);
    const periodTarget = graphView === 'weekly' ? monthlyTarget / 4 : monthlyTarget;
    const completionRate = Math.min(100, Math.round((currentRevenue / periodTarget) * 100));

    // Period delivery health
    const graphDeliveries = deliveries.filter(d => {
        const info = getWeekInfo(d.date);
        if (graphView === 'weekly') {
            return info.week === viewDate.week && info.year === viewDate.year;
        } else {
            const date = parseDate(d.date);
            return date && date.getMonth() === periodMonth && date.getFullYear() === periodYear;
        }
    });

    const healthScore = graphDeliveries.length > 0
        ? Math.round((graphDeliveries.filter(d => d.status === 'delivered').length / graphDeliveries.length) * 100)
        : 100;

    // AI Prediction logic (Upgrade 10)
    const avgWeeklyRevenue = last10Weeks.reduce((sum, w) => sum + w.revenue, 0) / 10;
    const avgWeeklyProfit = last10Weeks.reduce((sum, w) => sum + w.profit, 0) / 10;
    const predictedMonthlyRevenue = avgWeeklyRevenue * 4.3;
    const predictedMonthlyProfit = avgWeeklyProfit * 4.3;
    const revenueGrowth = last10Weeks[9].revenue > last10Weeks[0].revenue ? 1 : -1;

    return (
        <div className="min-h-screen bg-bg-dark flex">
            {!hideSidebar && <AdminSidebar />}
            <main className="flex-1 h-screen overflow-hidden flex flex-col">

                {/* Import Progress Overlay */}
                <AnimatePresence>
                    {importProgress > 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-8"
                        >
                            <div className="w-full max-w-md space-y-8 text-center">
                                <div className="space-y-2">
                                    <h3 className="text-3xl font-black text-white uppercase tracking-tighter">Probíhá <span className="text-orange">import dat</span></h3>
                                    <p className="text-text-muted font-bold text-sm uppercase tracking-widest">{importProgress === 100 ? 'Dokončeno!' : 'Synchronizace s databází...'}</p>
                                </div>
                                <div className="relative h-4 bg-white/10 rounded-full overflow-hidden border border-white/5 p-0.5">
                                    <motion.div
                                        className="h-full bg-orange rounded-full shadow-glow"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${importProgress}%` }}
                                        transition={{ duration: 0.3 }}
                                    />
                                </div>
                                <div className="text-5xl font-black text-white tracking-tighter">{importProgress}%</div>
                                {importProgress === 100 && (
                                    <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-emerald-400 font-black text-[10px] uppercase tracking-[0.3em]">Data byla úspěšně nahrána</motion.p>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <div className="bg-white/5 border-b border-white/10 p-4 flex items-center justify-between backdrop-blur-md sticky top-0 z-20">
                    <div className="flex gap-2">
                        {[
                            { id: 'transakce', label: 'Transakce', icon: DollarSign },
                            { id: 'rozvozy', label: 'Rozvozy', icon: Truck },
                            { id: 'reklamace', label: 'Reklamace', icon: AlertCircle },
                            { id: 'grafy', label: 'Grafy', icon: BarChart2 },
                            { id: 'system', label: 'Systém', icon: Settings },
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as Tab)}
                                className={`px-4 py-2 rounded-xl flex items-center gap-2 font-bold transition-all ${activeTab === tab.id ? 'bg-orange text-white shadow-glow-sm' : 'text-text-muted hover:bg-white/5 hover:text-white'}`}
                            >
                                <tab.icon size={18} />
                                <span className="uppercase text-xs tracking-wider">{tab.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3">
                        <button onClick={handleExportCSV} className="bg-white/5 border border-white/10 p-2.5 rounded-xl text-text-muted hover:text-white hover:bg-white/10 transition-all shadow-inner" title="Exportovat do CSV">
                            <Share2 size={18} />
                        </button>
                        <button onClick={() => setIsFormOpen(true)} className="btn-primary rounded-xl px-5 py-2.5 flex items-center gap-2 text-sm font-black uppercase tracking-wider shadow-glow">
                            <Plus size={18} />
                            Nový prodej
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    <div className="max-w-7xl mx-auto space-y-8">

                        <AnimatePresence mode="wait">
                            {activeTab === 'transakce' && (
                                <motion.div key="trans" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <div className="flex justify-between items-end mb-8">
                                        <div>
                                            <h2 className="text-4xl font-black uppercase tracking-tight text-white mb-2">Přehled <span className="text-orange">aktuálního týdne</span></h2>
                                            <p className="text-text-muted font-bold text-sm uppercase tracking-widest opacity-60">Kompletní evidence prodejů</p>
                                        </div>
                                        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-1.5 shadow-inner">
                                            <button
                                                onClick={() => {
                                                    let prevWeek = viewDate.week - 1;
                                                    let prevYear = viewDate.year;
                                                    if (prevWeek < 1) { prevWeek = 52; prevYear--; }
                                                    setViewDate({ week: prevWeek, year: prevYear });
                                                }}
                                                className="p-2 text-orange hover:bg-orange/10 rounded-xl transition-all"
                                            >
                                                <ChevronLeft size={20} />
                                            </button>
                                            <div className="px-4 py-1 flex flex-col items-center">
                                                <span className="font-black text-white text-lg leading-none">T{viewDate.week}</span>
                                                <span className="text-[9px] font-black text-text-muted uppercase tracking-widest">W{viewDate.week} {viewDate.year}</span>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    let nextWeek = viewDate.week + 1;
                                                    let nextYear = viewDate.year;
                                                    if (nextWeek > 52) { nextWeek = 1; nextYear++; }
                                                    setViewDate({ week: nextWeek, year: nextYear });
                                                }}
                                                className="p-2 text-orange hover:bg-orange/10 rounded-xl transition-all"
                                            >
                                                <ChevronRight size={20} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                                        <div className="bg-white/5 border border-white/10 p-7 rounded-3xl flex items-center gap-5 group hover:border-orange/40 transition-all shadow-glow-hover">
                                            <div className="w-16 h-16 bg-orange/10 flex items-center justify-center rounded-2xl group-hover:bg-orange/20 transition-all transform group-hover:rotate-6 shadow-inner"><DollarSign size={32} className="text-orange" /></div>
                                            <div>
                                                <p className="text-text-muted text-[10px] font-black uppercase tracking-[0.2em] mb-1">Tržby (Týden)</p>
                                                <p className="text-3xl font-black text-white tracking-tighter">{weeklyStats.revenue.toLocaleString()} Kč</p>
                                            </div>
                                        </div>
                                        <div className="bg-white/5 border border-white/10 p-7 rounded-3xl flex items-center gap-5 group hover:border-emerald-500/40 transition-all shadow-glow-hover">
                                            <div className="w-16 h-16 bg-emerald-500/10 flex items-center justify-center rounded-2xl group-hover:bg-emerald-500/20 transition-all transform group-hover:rotate-6 shadow-inner"><TrendingUp size={32} className="text-emerald-500" /></div>
                                            <div>
                                                <p className="text-text-muted text-[10px] font-black uppercase tracking-[0.2em] mb-1">Zisk (Týden)</p>
                                                <p className="text-3xl font-black text-white tracking-tighter">{weeklyStats.profit.toLocaleString()} Kč</p>
                                            </div>
                                        </div>
                                        <div className="bg-white/5 border border-white/10 p-7 rounded-3xl flex items-center gap-5 group hover:border-blue-500/40 transition-all shadow-glow-hover">
                                            <div className="w-16 h-16 bg-blue-500/10 flex items-center justify-center rounded-2xl group-hover:bg-blue-500/20 transition-all transform group-hover:rotate-6 shadow-inner"><Package size={32} className="text-blue-500" /></div>
                                            <div>
                                                <p className="text-text-muted text-[10px] font-black uppercase tracking-[0.2em] mb-1">Kusů (Týden)</p>
                                                <p className="text-3xl font-black text-white tracking-tighter">{weeklyStats.count}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm shadow-2xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-orange/5 blur-[100px] pointer-events-none"></div>
                                        <div className="flex gap-4 mb-8">
                                            <div className="flex-1 relative">
                                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
                                                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Hledat podle položky, značky nebo zákazníka..." className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-white font-bold focus:outline-none focus:border-orange/50 transition-all shadow-inner placeholder:text-text-muted/40" />
                                            </div>
                                            <div className="flex gap-4">
                                                <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-bold focus:outline-none focus:border-orange/50 transition-all shadow-inner appearance-none">
                                                    <option value="Všechny" className="bg-bg-dark">Všechny značky</option>
                                                    {Array.from(new Set(sales.map(s => s.brand))).filter(Boolean).sort().map(b => (
                                                        <option key={b} value={b} className="bg-bg-dark">{b}</option>
                                                    ))}
                                                </select>
                                                <select value={sellerFilter} onChange={(e) => setSellerFilter(e.target.value)} className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-bold focus:outline-none focus:border-orange/50 transition-all shadow-inner appearance-none">
                                                    <option value="Všichni" className="bg-bg-dark">Všichni prodejci</option>
                                                    {staff.filter(s => s.role === 'seller' || s.role === 'both').map(s => (
                                                        <option key={s.id} value={s.name} className="bg-bg-dark">{s.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                        <TransactionTable
                                            loading={loading}
                                            isMobile={isMobile}
                                            onRowClick={(s) => setEditingSale(s)}
                                            sales={filteredSalesByWeek.filter(s => {
                                                const matchesSearch = s.item?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                    s.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                    s.customerName?.toLowerCase().includes(searchTerm.toLowerCase());
                                                const matchesBrand = brandFilter === 'Všechny' || s.brand === brandFilter;
                                                const matchesSeller = sellerFilter === 'Všichni' || s.seller === sellerFilter;
                                                return matchesSearch && matchesBrand && matchesSeller;
                                            })}
                                        />
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'rozvozy' && (
                                <motion.div key="rozv" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <div className="flex justify-between items-end mb-8">
                                        <div>
                                            <h2 className="text-4xl font-black uppercase tracking-tight text-white mb-2">Plán <span className="text-orange">Rozvozů</span></h2>
                                            <p className="text-text-muted font-bold text-sm uppercase tracking-widest opacity-60">Logistika a doručování</p>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-1.5 shadow-inner">
                                                <button
                                                    onClick={() => {
                                                        let prevWeek = viewDate.week - 1;
                                                        let prevYear = viewDate.year;
                                                        if (prevWeek < 1) { prevWeek = 52; prevYear--; }
                                                        setViewDate({ week: prevWeek, year: prevYear });
                                                    }}
                                                    className="p-2 text-orange hover:bg-orange/10 rounded-xl transition-all"
                                                >
                                                    <ChevronLeft size={20} />
                                                </button>
                                                <div className="px-4 py-1 flex flex-col items-center">
                                                    <span className="font-black text-white text-lg leading-none">T{viewDate.week}</span>
                                                    <span className="text-[9px] font-black text-text-muted uppercase tracking-widest">W{viewDate.week} {viewDate.year}</span>
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        let nextWeek = viewDate.week + 1;
                                                        let nextYear = viewDate.year;
                                                        if (nextWeek > 52) { nextWeek = 1; nextYear++; }
                                                        setViewDate({ week: nextWeek, year: nextYear });
                                                    }}
                                                    className="p-2 text-orange hover:bg-orange/10 rounded-xl transition-all"
                                                >
                                                    <ChevronRight size={20} />
                                                </button>
                                            </div>

                                            <div className="flex items-center gap-3 bg-white/5 px-6 py-4 rounded-2xl border border-white/10 shadow-inner">
                                                <Filter size={18} className="text-text-muted" />
                                                <select value={driverFilter} onChange={(e) => setDriverFilter(e.target.value)} className="bg-transparent text-white font-black text-sm focus:outline-none focus:border-orange appearance-none pr-4">
                                                    <option value="Všichni" className="bg-bg-dark">Všichni řidiči</option>
                                                    {staff.filter(s => s.role === 'driver' || s.role === 'both').map(s => (
                                                        <option key={s.id} value={s.name} className="bg-bg-dark">{s.name.toUpperCase()}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <button
                                                onClick={() => setShowMap(!showMap)}
                                                className={`bg-white/5 border p-4 rounded-2xl transition-all shadow-glow-hover active:scale-90 ${showMap ? 'border-orange text-orange' : 'border-white/10 text-white hover:bg-orange/10 hover:border-orange/30 hover:text-orange'}`}
                                                title="Zobrazit mapu"
                                            >
                                                <MapIcon size={22} />
                                            </button>
                                            <button className="bg-white/5 border border-white/10 p-4 rounded-2xl text-white hover:bg-orange/10 hover:border-orange/30 hover:text-orange transition-all shadow-glow-hover active:scale-90" title="Tisk itineráře">
                                                <Printer size={22} />
                                            </button>
                                        </div>
                                    </div>

                                    {showMap && (
                                        <div className="mb-8">
                                            <DeliveryMap deliveries={deliveries.filter(d => {
                                                const matchesDriver = driverFilter === 'Všichni' || d.driver === driverFilter;
                                                const info = getWeekInfo(d.date);
                                                return matchesDriver && info.week === viewDate.week && info.year === viewDate.year;
                                            })} />
                                        </div>
                                    )}

                                    <DeliveryTable
                                        loading={loading}
                                        onRowClick={(d) => {
                                            const relatedSale = sales.find(s => s.id === d.saleId || s.id === d.id);
                                            if (relatedSale) setEditingSale(relatedSale);
                                        }}
                                        deliveries={deliveries.filter(d => {
                                            const matchesDriver = driverFilter === 'Všichni' || d.driver === driverFilter;
                                            const info = getWeekInfo(d.date);
                                            const matchesWeek = info.week === viewDate.week && info.year === viewDate.year;
                                            return matchesDriver && matchesWeek;
                                        })}
                                    />
                                </motion.div>
                            )}

                            {activeTab === 'reklamace' && (
                                <motion.div key="rekl" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <h2 className="text-4xl font-black uppercase tracking-tight text-white mb-8">Evidence <span className="text-orange">Reklamací</span></h2>
                                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm shadow-2xl overflow-hidden relative">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 blur-[100px] pointer-events-none"></div>
                                        <div className="relative mb-8">
                                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
                                            <input type="text" placeholder="Hledat v reklamacích..." className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-white font-bold focus:outline-none focus:border-orange/50 shadow-inner" />
                                        </div>
                                        <ComplaintTable loading={loading} complaints={complaints} />
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'grafy' && (
                                <motion.div key="graf" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
                                        <div>
                                            <h2 className="text-4xl font-black uppercase tracking-tight text-white mb-2">Analýza <span className="text-orange">Výkonu</span></h2>
                                            <p className="text-text-muted font-bold text-sm uppercase tracking-widest opacity-60">Kompletní finanční přehled</p>
                                        </div>
                                        <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-1.5 backdrop-blur-3xl">
                                            <div className="flex p-0.5 bg-black/20 rounded-xl">
                                                <button
                                                    onClick={() => setGraphView('monthly')}
                                                    className={`px-5 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] transition-all ${graphView === 'monthly' ? 'bg-orange text-white shadow-glow-sm scale-105 z-10' : 'text-text-muted hover:text-white'}`}
                                                >
                                                    Měsíční
                                                </button>
                                                <button
                                                    onClick={() => setGraphView('weekly')}
                                                    className={`px-5 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] transition-all ${graphView === 'weekly' ? 'bg-orange text-white shadow-glow-sm scale-105 z-10' : 'text-text-muted hover:text-white'}`}
                                                >
                                                    Týdenní
                                                </button>
                                            </div>

                                            {graphView === 'weekly' && (
                                                <div className="flex items-center gap-2 px-3 border-l border-white/10 ml-2">
                                                    <button
                                                        onClick={() => {
                                                            let prevWeek = viewDate.week - 1;
                                                            let prevYear = viewDate.year;
                                                            if (prevWeek < 1) { prevWeek = 52; prevYear--; }
                                                            setViewDate({ week: prevWeek, year: prevYear });
                                                        }}
                                                        className="text-orange hover:bg-orange/10 p-1.5 rounded-xl transition-all active:scale-90"
                                                    >
                                                        <ChevronLeft size={18} />
                                                    </button>
                                                    <span className="text-xs font-black text-white whitespace-nowrap px-2">T{viewDate.week} / {viewDate.year}</span>
                                                    <button
                                                        onClick={() => {
                                                            let nextWeek = viewDate.week + 1;
                                                            let nextYear = viewDate.year;
                                                            if (nextWeek > 52) { nextWeek = 1; nextYear++; }
                                                            setViewDate({ week: nextWeek, year: nextYear });
                                                        }}
                                                        className="text-orange hover:bg-orange/10 p-1.5 rounded-xl transition-all active:scale-90"
                                                    >
                                                        <ChevronRight size={18} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* 1. TOP METRICS GRID - DŮLEŽITÉ INFO NAHORU */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col shadow-inner group hover:border-orange/30 transition-all">
                                            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] mb-4">Tržby {graphView === 'weekly' ? 'týden' : 'měsíc'}</p>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-3xl font-black text-white tracking-tighter">{currentRevenue.toLocaleString()}</span>
                                                <span className="text-xs font-black text-text-muted opacity-40 uppercase">Kč</span>
                                            </div>
                                        </div>
                                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col shadow-inner group hover:border-orange/30 transition-all">
                                            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] mb-4">Zisk {graphView === 'weekly' ? 'týden' : 'měsíc'}</p>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-3xl font-black text-orange tracking-tighter">{graphSales.reduce((s, x) => s + (Number(x.profitCZK) || 0), 0).toLocaleString()}</span>
                                                <span className="text-xs font-black text-text-muted opacity-40 uppercase">Kč</span>
                                            </div>
                                        </div>
                                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col shadow-inner group hover:border-emerald-500/30 transition-all">
                                            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] mb-4">Srovnání s minulým týdnem</p>
                                            <div className="flex items-center gap-3">
                                                <span className="text-3xl font-black text-white tracking-tighter">
                                                    {last10Weeks[9].revenue >= last10Weeks[8].revenue ? '+' : '-'}{Math.abs(Math.round(((last10Weeks[9].revenue - (last10Weeks[8].revenue || 1)) / (last10Weeks[8].revenue || 1)) * 100))}%
                                                </span>
                                                <TrendingUp className={last10Weeks[9].revenue >= last10Weeks[8].revenue ? 'text-emerald-500' : 'text-red-500'} size={24} />
                                            </div>
                                        </div>
                                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col shadow-inner group hover:border-blue-500/30 transition-all">
                                            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] mb-4">Trend Profitability</p>
                                            <div className="flex items-center gap-3">
                                                <span className="text-3xl font-black text-white tracking-tighter">
                                                    {Math.round((last10Weeks[9].profit / (last10Weeks[9].revenue || 1)) * 100)}%
                                                </span>
                                                <DollarSign className="text-blue-500" size={24} />
                                            </div>
                                        </div>
                                        <div className="bg-orange/10 border border-orange/20 rounded-3xl p-6 flex flex-col shadow-glow-sm group hover:bg-orange/20 transition-all relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-2"><TrendingUp size={16} className={revenueGrowth > 0 ? 'text-emerald-400' : 'text-red-400'} /></div>
                                            <p className="text-[10px] font-black text-orange uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                                AI Predikce <span className="text-[8px] bg-orange/20 px-1.5 py-0.5 rounded border border-orange/10">BETA</span>
                                            </p>
                                            <div className="flex flex-col">
                                                <span className="text-2xl font-black text-white tracking-tighter">
                                                    {Math.round(predictedMonthlyRevenue / 1000)}k <span className="text-sm font-bold opacity-40">CZK</span>
                                                </span>
                                                <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest mt-1">Očekávané tržby / měsíc</p>
                                                <p className="text-[10px] font-black text-emerald-400 mt-2">+{Math.round(predictedMonthlyProfit / 1000)}k <span className="text-[8px] opacity-60">Předp. zisk</span></p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 2. MAIN CHARTS SECTION */}
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                                        {/* Weekly Trend - Bigger */}
                                        <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-[32px] p-8 flex flex-col shadow-2xl relative overflow-hidden">
                                            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 blur-[120px] pointer-events-none"></div>
                                            <div className="flex justify-between items-center mb-10">
                                                <div className="text-white font-black text-lg uppercase tracking-[0.2em] flex items-center gap-3">
                                                    <BarChart2 className="text-blue-500" size={20} />
                                                    Vývoj tržeb v čase
                                                </div>
                                                <div className="text-[9px] font-black text-text-muted uppercase tracking-widest px-3 py-1 bg-white/5 rounded-full border border-white/5">Trend (10 týdnů)</div>
                                            </div>
                                            <div className="flex items-end gap-3 flex-1 w-full pt-10 min-h-[350px]">
                                                {last10Weeks.map((w, i) => (
                                                    <div key={i} className="flex-1 flex flex-col items-center gap-6">
                                                        <div className="w-full relative group flex flex-col items-end h-full justify-end">
                                                            <motion.div
                                                                initial={{ height: 0 }}
                                                                animate={{ height: `${(w.revenue / maxWeekRevenue) * 100}%` }}
                                                                transition={{ duration: 1, ease: "easeOut", delay: i * 0.05 }}
                                                                className={`w-full ${w.isCurrent ? 'bg-orange shadow-glow' : 'bg-white/10 group-hover:bg-white/20'} rounded-t-xl transition-all relative cursor-pointer`}
                                                            >
                                                                <div className="absolute -top-12 left-1/2 -translate-x-1/2 text-[10px] font-black text-white opacity-0 group-hover:opacity-100 transition-all bg-black/80 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10 whitespace-nowrap z-30 shadow-2xl">
                                                                    {w.revenue.toLocaleString()} Kč
                                                                </div>
                                                            </motion.div>
                                                        </div>
                                                        <span className={`text-[9px] font-black tracking-widest ${w.isCurrent ? 'text-orange' : 'text-text-muted'}`}>{w.label}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Seller Performance - Compact but sleek */}
                                        <div className="bg-white/5 border border-white/10 rounded-[32px] p-8 flex flex-col items-center shadow-2xl relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-br from-orange/5 to-transparent pointer-events-none"></div>
                                            <div className="text-white font-black text-lg mb-10 uppercase tracking-[0.2em] w-full text-center">Tým Výkon</div>
                                            <div className="flex items-end gap-6 flex-1 w-full pt-10 min-h-[350px]">
                                                {sortedSellers.map(([name, data], i) => (
                                                    <div key={name} className="flex-1 flex flex-col items-center gap-6">
                                                        <motion.div
                                                            initial={{ height: 0 }}
                                                            animate={{ height: `${(data.profit / maxSellerProfit) * 100}%` }}
                                                            transition={{ duration: 1, ease: "easeOut", delay: i * 0.1 }}
                                                            className="w-full bg-gradient-to-t from-orange/20 to-orange/60 border-x border-t border-orange/40 rounded-t-xl shadow-glow relative group cursor-help"
                                                        >
                                                            <div className="absolute -top-12 left-1/2 -translate-x-1/2 text-[10px] font-black text-white opacity-0 group-hover:opacity-100 transition-all bg-black/80 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10 whitespace-nowrap z-30 shadow-2xl">
                                                                {data.profit.toLocaleString()} Kč
                                                            </div>
                                                        </motion.div>
                                                        <span className="text-[9px] uppercase font-black tracking-[0.1em] text-text-muted truncate w-full text-center">{name.split(' ')[0]}</span>
                                                    </div>
                                                ))}
                                                {sortedSellers.length === 0 && (
                                                    <div className="w-full text-center text-text-muted opacity-10 font-black uppercase tracking-[0.3em] flex flex-col items-center justify-center gap-4">
                                                        <Users size={32} />
                                                        No Data
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* 3. GOALS & SYSTEM HEALTH SECTION */}
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-sm">
                                            <div className="flex justify-between mb-4 items-center">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.3em] mb-1">Status Plnění Cílů</span>
                                                    <h4 className="text-xs font-black text-white uppercase tracking-widest">{graphView === 'monthly' ? 'Měsíční' : 'Týdenní'} Target</h4>
                                                </div>
                                                <div className="flex flex-col items-end">
                                                    <span className="text-orange font-black text-2xl tracking-tighter">{completionRate}%</span>
                                                    <span className="text-[9px] text-text-muted font-bold">{currentRevenue.toLocaleString()} / {periodTarget.toLocaleString()} Kč</span>
                                                </div>
                                            </div>
                                            <div className="h-3 bg-black/40 rounded-full overflow-hidden border border-white/10 p-0.5">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${completionRate}%` }}
                                                    transition={{ duration: 1.5, ease: "easeInOut" }}
                                                    className={`h-full rounded-full shadow-glow ${completionRate >= 100 ? 'bg-emerald-400' : 'bg-orange'}`}
                                                ></motion.div>
                                            </div>
                                        </div>

                                        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-sm">
                                            <div className="flex justify-between mb-4 items-center">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.3em] mb-1">Health Score Rozvozů</span>
                                                    <h4 className="text-xs font-black text-white uppercase tracking-widest">Spolehlivost Doručení</h4>
                                                </div>
                                                <div className="flex flex-col items-end">
                                                    <span className="text-emerald-500 font-black text-2xl tracking-tighter">{healthScore}%</span>
                                                    <span className="text-[9px] text-text-muted font-bold text-right">Zpracováno {graphDeliveries.filter(d => d.status === 'delivered').length} / {graphDeliveries.length}</span>
                                                </div>
                                            </div>
                                            <div className="h-3 bg-black/40 rounded-full overflow-hidden border border-white/10 p-0.5">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${healthScore}%` }}
                                                    transition={{ duration: 1.5, ease: "easeInOut" }}
                                                    className="h-full bg-emerald-500 rounded-full shadow-glow"
                                                ></motion.div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'system' && (
                                <motion.div key="sys" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex items-center gap-4">
                                            {systemSubTab !== 'menu' && (
                                                <button onClick={() => setSystemSubTab('menu')} className="p-2 bg-white/5 rounded-xl hover:bg-white/10 text-orange transition-all active:scale-90">
                                                    <ChevronLeft size={24} />
                                                </button>
                                            )}
                                            <h2 className="text-4xl font-black uppercase tracking-tight text-white font-black uppercase tracking-tight text-white mb-0">
                                                {systemSubTab === 'menu' ? 'Administrace ' : systemSubTab === 'personnel' ? 'Správa ' : systemSubTab === 'settings' ? 'Globální ' : 'Historie '}
                                                <span className="text-orange">
                                                    {systemSubTab === 'menu' ? 'Systému' : systemSubTab === 'personnel' ? 'Personálu' : systemSubTab === 'settings' ? 'Nastavení' : 'Prodejů'}
                                                </span>
                                            </h2>
                                        </div>
                                    </div>

                                    {systemSubTab === 'menu' && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                            {[
                                                { label: 'Personál', icon: Users, desc: 'Správa týmu', action: () => setSystemSubTab('personnel') },
                                                { label: 'Import Dat', icon: Download, desc: 'CSV / XLSX Import', action: () => fileInputRef.current?.click() },
                                                { label: 'Smazat vše', icon: X, desc: 'Čistý štít (Reset)', action: handleWipeData, danger: true },
                                                { label: 'Nastavení', icon: Settings, desc: 'Systémové parametry', action: () => setSystemSubTab('settings') },
                                            ].map(item => (
                                                <button key={item.label} onClick={item.action} className={`bg-white/5 border border-white/10 p-8 rounded-3xl text-left hover:border-orange/40 transition-all group shadow-glow-hover active:scale-95 ${item.danger ? 'hover:bg-red-500/5 hover:border-red-500/40' : 'hover:bg-orange/5'}`}>
                                                    <div className={`w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 transition-all transform group-hover:-rotate-6 shadow-inner ${item.danger ? 'group-hover:bg-red-500/20' : 'group-hover:bg-orange/20'}`}>
                                                        <item.icon size={28} className={`transition-colors ${item.danger ? 'text-red-500' : 'text-text-muted group-hover:text-orange'}`} />
                                                    </div>
                                                    <h3 className="text-white font-black uppercase tracking-[0.2em] text-sm mb-2">{item.label}</h3>
                                                    <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest opacity-60 leading-relaxed">{item.desc}</p>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {systemSubTab === 'personnel' && (
                                        <StaffManager
                                            staff={staff}
                                            onAdd={async (name, role) => {
                                                await addStaff({ name, role, createdAt: new Date().toISOString() });
                                                loadData();
                                            }}
                                            onDelete={async (id) => {
                                                if (confirm('Opravdu smazat tohoto pracovníka?')) {
                                                    await deleteStaff(id);
                                                    loadData();
                                                }
                                            }}
                                        />
                                    )}

                                    {systemSubTab === 'settings' && (
                                        <div className="max-w-xl bg-white/5 border border-white/10 p-10 rounded-[40px] space-y-10 shadow-2xl backdrop-blur-md">
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-text-muted ml-2">Měsíční cílový obrat (CZK)</label>
                                                <div className="relative">
                                                    <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 text-orange" size={24} />
                                                    <input
                                                        type="number"
                                                        value={monthlyTarget}
                                                        onChange={e => setMonthlyTarget(Number(e.target.value))}
                                                        className="w-full bg-black/40 border border-white/10 rounded-2xl py-6 pl-16 pr-8 text-white font-black text-3xl focus:border-orange outline-none transition-all shadow-glow"
                                                    />
                                                </div>
                                                <p className="text-[9px] text-text-muted uppercase font-black tracking-widest opacity-40 ml-2">Tato hodnota ovlivňuje výpočet % plnění na dashboardu.</p>
                                            </div>
                                            <button
                                                onClick={() => { setSystemSubTab('menu'); loadData(); }}
                                                className="w-full bg-orange p-6 rounded-2xl font-black uppercase tracking-[0.2em] text-white shadow-glow hover:scale-105 active:scale-95 transition-all"
                                            >
                                                Uložit a synchronizovat
                                            </button>
                                        </div>
                                    )}

                                    {systemSubTab === 'history' && (
                                        <div className="bg-white/5 border border-white/10 rounded-[40px] p-8 shadow-2xl overflow-hidden relative">
                                            <div className="absolute top-0 right-0 w-64 h-64 bg-orange/5 blur-[100px] pointer-events-none"></div>
                                            <div className="flex justify-between items-center mb-6">
                                                <h3 className="text-xl font-black uppercase tracking-widest text-white">Historie systémových změn</h3>
                                                <button onClick={() => setSystemSubTab('menu')} className="text-text-muted hover:text-white transition-colors uppercase text-[10px] font-black tracking-widest flex items-center gap-2">
                                                    <ChevronLeft size={16} /> Zpět do menu
                                                </button>
                                            </div>
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left">
                                                    <thead>
                                                        <tr className="border-b border-white/10 text-text-muted uppercase text-[9px] font-black tracking-[0.2em] opacity-40">
                                                            <th className="p-4">Čas</th>
                                                            <th className="p-4">Akce</th>
                                                            <th className="p-4">Typ</th>
                                                            <th className="p-4">Detaily</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-white/5">
                                                        {auditLogs.map(log => (
                                                            <tr key={log.id} className="text-xs font-bold hover:bg-white/5 transition-colors">
                                                                <td className="p-4 text-text-muted">{log.timestamp?.toDate ? log.timestamp.toDate().toLocaleString() : 'Právě teď'}</td>
                                                                <td className="p-4">
                                                                    <span className={`px-2 py-1 rounded text-[8px] uppercase font-black ${log.action === 'create' ? 'bg-emerald-500/10 text-emerald-400' :
                                                                        log.action === 'delete' ? 'bg-red-500/10 text-red-500' :
                                                                            'bg-blue-500/10 text-blue-400'
                                                                        }`}>
                                                                        {log.action === 'create' ? 'Nový' : log.action === 'delete' ? 'Smazáno' : 'Změna'}
                                                                    </span>
                                                                </td>
                                                                <td className="p-4 uppercase text-text-muted text-[10px]">{log.targetType}</td>
                                                                <td className="p-4 text-white opacity-80 max-w-xs truncate">
                                                                    {log.changes ? JSON.stringify(log.changes) : log.targetId}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    )}

                                    <input type="file" ref={fileInputRef} onChange={handleImportFile} accept=".csv, .xlsx, .xls" className="hidden" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </main >

            <AnimatePresence>
                {isFormOpen && (
                    <SaleFormModal staff={staff} onClose={() => setIsFormOpen(false)} onSave={() => { setIsFormOpen(false); loadData(); }} />
                )}
                {editingSale && (
                    <SaleFormModal
                        staff={staff}
                        initialData={editingSale}
                        onClose={() => setEditingSale(null)}
                        onSave={() => { setEditingSale(null); loadData(); }}
                    />
                )}
            </AnimatePresence>
        </div >
    );
};

const TransactionTable: React.FC<{ loading: boolean, sales: SaleRecord[], onRowClick?: (sale: SaleRecord) => void, isMobile?: boolean }> = ({ loading, sales, onRowClick, isMobile }) => {
    if (loading) return (
        <div className="flex flex-col items-center justify-center py-32 gap-6 opacity-30">
            <div className="w-12 h-12 border-4 border-orange/10 border-t-orange rounded-full animate-spin"></div>
            <p className="font-black text-text-muted uppercase tracking-[0.3em] text-xs">Synchronizace databází...</p>
        </div>
    );
    return (
        <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                    <tr className="border-b border-white/10 text-text-muted uppercase text-[9px] font-black tracking-[0.25em]">
                        <th className="p-6">Datum</th>
                        <th className="p-6">Položka & Detaily</th>
                        {!isMobile && <th className="p-6">Prodejce</th>}
                        <th className="p-6 text-right">Prodej (CZK)</th>
                        {!isMobile && <th className="p-6 text-right">Čistý Zisk</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {sales.map(sale => (
                        <tr key={sale.id} onClick={() => onRowClick?.(sale)} className="hover:bg-white/5 transition-all group cursor-pointer border-l-2 border-transparent hover:border-orange">
                            <td className="p-6 whitespace-nowrap">
                                <span className="font-black text-white/40 group-hover:text-white transition-colors text-sm">{sale.date}</span>
                            </td>
                            <td className="p-6">
                                <div className="font-black text-white uppercase tracking-tight text-lg leading-tight mb-1">{sale.item}</div>
                                <div className="flex gap-2 items-center">
                                    <span className="text-[10px] text-text-muted font-black uppercase tracking-widest px-1.5 py-0.5 bg-white/5 rounded border border-white/5">{sale.brand}</span>
                                    <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">{sale.model}</span>
                                </div>
                            </td>
                            {!isMobile && (
                                <td className="p-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange/20 to-orange/40 flex items-center justify-center text-xs font-black text-orange border border-orange/30 shadow-inner group-hover:scale-110 transition-transform">{sale.seller?.charAt(0)}</div>
                                        <span className="text-sm font-black text-white tracking-wide uppercase">{sale.seller}</span>
                                    </div>
                                </td>
                            )}
                            <td className="p-6 text-right">
                                <div className="font-black text-white text-lg">{sale.salePriceCZK?.toLocaleString()} Kč</div>
                                {isMobile && <div className="text-[9px] text-orange/80 uppercase font-black tracking-widest mt-1">Zisk: {sale.profitCZK?.toLocaleString()} Kč</div>}
                            </td>
                            {!isMobile && (
                                <td className="p-6 text-right">
                                    <span className={`px-4 py-2 rounded-xl font-black text-xs uppercase tracking-[0.15em] transition-all inline-block ${sale.profitCZK > 0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-glow-sm group-hover:bg-emerald-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                                        {sale.profitCZK > 0 ? '+' : ''}{sale.profitCZK?.toLocaleString()} Kč
                                    </span>
                                </td>
                            )}
                        </tr>
                    ))}
                    {sales.length === 0 && (
                        <tr><td colSpan={5} className="p-24 text-center text-text-muted font-black uppercase tracking-[0.4em] text-xs opacity-20">Databáze je prázdná</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

const DeliveryTable: React.FC<{ loading: boolean, deliveries: DeliveryRecord[], onRowClick?: (delivery: DeliveryRecord) => void }> = ({ loading, deliveries, onRowClick }) => {
    if (loading) return <div className="text-center py-32 opacity-30 animate-pulse font-black uppercase tracking-widest">Připravuji itinerář...</div>;
    return (
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 overflow-x-auto shadow-2xl backdrop-blur-sm">
            <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                    <tr className="border-b border-white/10 text-text-muted uppercase text-[9px] font-black tracking-[0.25em]">
                        <th className="p-6">Řidič</th>
                        <th className="p-6">Způsob / Položka</th>
                        <th className="p-6">Město</th>
                        <th className="p-6">Zákazník & Adresa</th>
                        <th className="p-6">Telefon</th>
                        <th className="p-6 text-right">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {deliveries.map(d => (
                        <tr key={d.id} onClick={() => onRowClick?.(d)} className="hover:bg-white/5 transition-all group cursor-pointer border-l-2 border-transparent hover:border-orange">
                            <td className="p-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-orange/10 flex items-center justify-center text-orange group-hover:scale-110 transition-transform shadow-inner">
                                        <Truck size={16} />
                                    </div>
                                    <span className="font-black text-white uppercase tracking-wider text-sm">{d.driver}</span>
                                </div>
                            </td>
                            <td className="p-6">
                                <div className="text-sm text-white font-black uppercase tracking-tight mb-1">{d.item}</div>
                                <div className="text-[10px] text-text-muted font-black opacity-30 uppercase tracking-widest">Doručit do týdne</div>
                            </td>
                            <td className="p-6">
                                <span className="text-sm font-black text-orange uppercase tracking-widest">{d.deliveryCity}</span>
                            </td>
                            <td className="p-6">
                                <div className="text-xs text-white font-black uppercase tracking-widest mb-1">{d.customerName}</div>
                                <div className="text-[10px] text-text-muted font-medium opacity-50 truncate max-w-[200px]">{d.address}</div>
                            </td>
                            <td className="p-6">
                                <a href={`tel:${d.phone}`} onClick={(e) => e.stopPropagation()} className="text-xs font-black text-text-muted hover:text-orange transition-colors flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-md bg-white/5 flex items-center justify-center"><Plus size={12} className="rotate-45" /></div>
                                    {d.phone}
                                </a>
                            </td>
                            <td className="p-6 text-right">
                                <span className={`px-3 py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-[0.2em] ${d.status === 'delivered' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-glow-sm' :
                                    d.status === 'in_progress' ? 'bg-blue-500/10 border-blue-500/30 text-blue-400 shadow-glow-sm' :
                                        'bg-white/5 border-white/10 text-white opacity-40'
                                    }`}>
                                    {d.status === 'delivered' ? 'Doručeno' :
                                        d.status === 'in_progress' ? 'Na cestě' :
                                            'V přípravě'}
                                </span>
                            </td>
                        </tr>
                    ))}
                    {deliveries.length === 0 && (
                        <tr><td colSpan={6} className="p-24 text-center text-text-muted font-black uppercase tracking-[0.4em] text-xs opacity-20">Žádné aktivní rozvozy</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

const ComplaintTable: React.FC<{ loading: boolean, complaints: ComplaintRecord[] }> = ({ loading, complaints }) => {
    if (loading) return <div className="text-center py-32 opacity-30 animate-pulse font-black uppercase tracking-widest">Kontrola archivu...</div>;
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                    <tr className="border-b border-white/10 text-text-muted uppercase text-[9px] font-black tracking-[0.25em]">
                        <th className="p-6">Datum nahlášení</th>
                        <th className="p-6">Předmět reklamace</th>
                        <th className="p-6">Technická Specifikace</th>
                        <th className="p-6 text-right">Poškozená strana</th>
                        <th className="p-6 text-right">Protokol</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {complaints.map(c => (
                        <tr key={c.id} className="hover:bg-white/5 transition-all group">
                            <td className="p-6 text-xs text-white/30 group-hover:text-white/70 transition-colors font-black">{c.date}</td>
                            <td className="p-6">
                                <div className="font-black text-white uppercase tracking-tight text-base mb-1 group-hover:text-orange transition-colors">{c.item}</div>
                                <div className="text-[10px] text-text-muted font-black uppercase tracking-[0.15em] opacity-40">{c.brand} {c.model} ({c.year})</div>
                            </td>
                            <td className="p-6 text-[10px] text-text-muted font-black uppercase tracking-widest leading-relaxed max-w-[200px]">{c.noteType}</td>
                            <td className="p-6 text-right text-sm font-black text-white uppercase tracking-wide">{c.customerName}</td>
                            <td className="p-6 text-right">
                                <button className="p-3 bg-white/5 rounded-xl text-orange hover:bg-orange hover:text-white transition-all transform hover:rotate-90 pointer-events-auto active:scale-95 shadow-glow-sm">
                                    <ChevronRight size={20} />
                                </button>
                            </td>
                        </tr>
                    ))}
                    {complaints.length === 0 && (
                        <tr><td colSpan={5} className="p-24 text-center text-text-muted font-black uppercase tracking-[0.4em] text-xs opacity-20">Žádné historické reklamace</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

const SaleFormModal: React.FC<{ staff: Staff[], initialData?: SaleRecord, onClose: () => void, onSave: () => void }> = ({ staff, initialData, onClose, onSave }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<Partial<SaleRecord>>(initialData || {
        item: '', brand: '', model: '', conditionNote: '', supplier: '',
        exchangeRatePLN: 5.6, seller: '', date: new Date().toISOString().split('T')[0],
        purchasePricePLN: 0, purchasePriceCZK: 0, salePriceCZK: 0, profitCZK: 0,
        driver: '', deliveryCity: '', destinationCity: '',
        customerName: '', deliveryAddress: '', primaryPhone: '', backupPhone: '',
        deliveryStatus: 'pending'
    });

    const handleChange = (field: keyof SaleRecord, value: any) => {
        setFormData(prev => {
            const next = { ...prev, [field]: value };
            if (field === 'purchasePricePLN' || field === 'exchangeRatePLN') {
                const exchange = Number(next.exchangeRatePLN) || 5.6;
                const pln = Number(next.purchasePricePLN) || 0;
                next.purchasePriceCZK = Math.round(pln * exchange);
            }
            if (field === 'salePriceCZK' || field === 'purchasePricePLN' || field === 'exchangeRatePLN') {
                const exchange = Number(next.exchangeRatePLN) || 5.6;
                const pln = Number(next.purchasePricePLN) || 0;
                const purchCZK = Math.round(pln * exchange);
                next.profitCZK = (Number(next.salePriceCZK) || 0) - purchCZK;
            }
            return next;
        });
    };

    const handleSubmit = async () => {
        try {
            if (initialData?.id) {
                await updateSale(initialData.id, formData);
            } else {
                await addSale(formData as Omit<SaleRecord, 'id'>);
            }
            onSave();
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async () => {
        if (initialData?.id && confirm('Opravdu chcete tuto transakci smazat?')) {
            await deleteSale(initialData.id);
            onSave();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="bg-[#0a0a0b] border border-white/10 rounded-[40px] w-full max-w-4xl overflow-hidden shadow-[0_0_100px_rgba(249,115,22,0.1)] flex flex-col max-h-[90vh]">
                <div className="border-b border-white/10 p-8 flex justify-between items-center bg-white/5">
                    <div>
                        <h2 className="text-3xl font-black uppercase tracking-tight text-white mb-1">{initialData ? 'Detail' : 'Nová'} <span className="text-orange">Transakce</span></h2>
                        <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.3em] opacity-60">{initialData ? `ID: ${initialData.id}` : 'Zadávání dat do centrálního registru'}</p>
                    </div>
                    <button onClick={onClose} className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-text-muted hover:text-white hover:bg-white/10 transition-all border border-white/5 active:scale-90"><X size={24} /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                    <div className="flex justify-between mb-16 relative">
                        <div className="absolute top-1/2 left-0 right-0 h-1 bg-white/5 -translate-y-1/2 z-0 rounded-full"></div>
                        <div className="absolute top-1/2 left-0 h-1 bg-orange -translate-y-1/2 z-0 transition-all duration-700 shadow-[0_0_20px_#f97316] rounded-full" style={{ width: `${(step - 1) * 50}%` }}></div>
                        {[{ num: 1, label: 'Položka' }, { num: 2, label: 'Lidé & Ceny' }, { num: 3, label: 'Logistika' }].map(s => (
                            <div key={s.num} className="relative z-10 flex flex-col items-center gap-4">
                                <div className={`w-16 h-16 rounded-[22px] flex items-center justify-center font-black text-lg transition-all duration-700 transform ${step >= s.num ? 'bg-orange text-white shadow-glow scale-110' : 'bg-black border-2 border-white/10 text-white/20'}`}>{s.num}</div>
                                <span className={`text-[11px] uppercase font-black tracking-[0.25em] transition-colors duration-700 ${step >= s.num ? 'text-white' : 'text-white/20'}`}>{s.label}</span>
                            </div>
                        ))}
                    </div>

                    {step === 1 && (
                        <div className="space-y-10 animate-fadeIn">
                            <div className="group"><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em] group-focus-within:text-orange transition-colors">Název položeného zboží *</label><input type="text" className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black text-xl focus:outline-none focus:border-orange/50 shadow-inner transition-all placeholder:text-white/5" value={formData.item} onChange={e => handleChange('item', e.target.value)} placeholder="NAPŘ. MOTOR 2.0 TDI" /></div>
                            <div className="grid grid-cols-2 gap-8">
                                <div><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Značka</label><input type="text" className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner transition-all" value={formData.brand} onChange={e => handleChange('brand', e.target.value)} /></div>
                                <div><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Modelová řada</label><input type="text" className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner transition-all" value={formData.model} onChange={e => handleChange('model', e.target.value)} /></div>
                            </div>
                            <div><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Dodavatel / Zdroj</label><input type="text" className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner transition-all" value={formData.supplier} onChange={e => handleChange('supplier', e.target.value)} /></div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-10 animate-fadeIn">
                            <div className="grid grid-cols-2 gap-8">
                                <div><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Odpovědný prodejce *</label><select className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner appearance-none transition-all cursor-pointer" value={formData.seller} onChange={e => handleChange('seller', e.target.value)}><option value="">VYBERTE PERSONÁL</option>{staff.filter(s => s.role === 'seller' || s.role === 'both').map(s => <option key={s.id} value={s.name}>{s.name.toUpperCase()}</option>)}</select></div>
                                <div><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Datum evidence</label><input type="date" className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner transition-all" value={formData.date} onChange={e => handleChange('date', e.target.value)} /></div>
                            </div>
                            <div className="grid grid-cols-3 gap-8 pt-10 border-t border-white/5">
                                <div><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Kurz PLN</label><input type="number" step="0.1" className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner" value={formData.exchangeRatePLN} onChange={e => handleChange('exchangeRatePLN', e.target.value)} /></div>
                                <div className="col-span-2 relative"><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Nákupní cena (PLN)</label><input type="number" className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner" value={formData.purchasePricePLN} onChange={e => handleChange('purchasePricePLN', e.target.value)} /><p className="absolute right-5 top-12 text-xs font-black text-orange group-hover:scale-110 transition-transform bg-orange/10 px-2 py-1 rounded">~ {formData.purchasePriceCZK?.toLocaleString()} Kč</p></div>
                            </div>
                            <div className="bg-gradient-to-br from-orange/10 to-transparent border-2 border-orange/40 rounded-[30px] p-10 mt-10 shadow-[0_0_30px_rgba(249,115,22,0.1)] relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-orange/5 blur-[50px] pointer-events-none"></div>
                                <label className="block text-[11px] font-black text-orange mb-4 uppercase tracking-[0.4em] text-center">Finální prodejní cena (CZK) *</label>
                                <input type="number" className="w-full bg-black/40 border-2 border-orange/50 rounded-2xl p-6 text-white font-black text-5xl text-center focus:outline-none focus:border-orange transition-all shadow-glow tracking-tighter" value={formData.salePriceCZK} onChange={e => handleChange('salePriceCZK', e.target.value)} />
                                <div className="mt-6 flex flex-col items-center gap-2">
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-text-muted opacity-60">Předpokládaný výtěžek tržby:</span>
                                    <span className={`text-4xl font-black tracking-tighter ${formData.profitCZK! > 0 ? 'text-emerald-400' : 'text-red-500'} drop-shadow-lg`}>{formData.profitCZK?.toLocaleString()} Kč</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-10 animate-fadeIn">
                            <div className="bg-white/5 p-8 rounded-3xl border border-white/5">
                                <h3 className="text-orange font-black uppercase tracking-[0.3em] text-xs mb-8 flex items-center gap-3"><Users size={18} /> Logistika & Rozvoz</h3>
                                <div className="space-y-8">
                                    <div className="grid grid-cols-2 gap-8">
                                        <div><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Odpovědný Řidič *</label><select className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner appearance-none transition-all cursor-pointer" value={formData.driver} onChange={e => handleChange('driver', e.target.value)}><option value="">VYBERTE ŘIDIČE</option>{staff.filter(s => s.role === 'driver' || s.role === 'both').map(s => <option key={s.id} value={s.name}>{s.name.toUpperCase()}</option>)}</select></div>
                                        <div><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Cílové město</label><input type="text" className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner" value={formData.deliveryCity} onChange={e => handleChange('deliveryCity', e.target.value)} /></div>
                                    </div>
                                    <div><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Jméno klienta / Název firmy</label><input type="text" className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner" value={formData.customerName} onChange={e => handleChange('customerName', e.target.value)} /></div>
                                    <div><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Kontakt (Telefon)</label><input type="text" className="w-full bg-black border-2 border-white/5 rounded-2xl p-5 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner" value={formData.primaryPhone} onChange={e => handleChange('primaryPhone', e.target.value)} /></div>
                                    <div><label className="block text-[10px] font-black text-text-muted mb-3 uppercase tracking-[0.2em]">Adresa doručení (plná)</label><textarea className="w-full bg-black border-2 border-white/5 rounded-2xl p-6 text-white font-black focus:outline-none focus:border-orange/50 shadow-inner min-h-[120px] resize-none" value={formData.deliveryAddress} onChange={e => handleChange('deliveryAddress', e.target.value)} /></div>
                                    <div>
                                        <label className="block text-[10px] font-black text-orange mb-3 uppercase tracking-[0.2em]">Aktuální Status Rozvozu</label>
                                        <div className="grid grid-cols-3 gap-4">
                                            {[
                                                { id: 'pending', label: 'V přípravě', color: 'bg-white/5 text-white' },
                                                { id: 'in_progress', label: 'Na cestě', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
                                                { id: 'delivered', label: 'Doručeno', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' }
                                            ].map(s => (
                                                <button
                                                    key={s.id}
                                                    onClick={() => handleChange('deliveryStatus', s.id)}
                                                    className={`p-4 rounded-2xl font-black uppercase text-[10px] tracking-widest border transition-all ${formData.deliveryStatus === s.id ? s.color + ' border-orange shadow-glow-sm scale-105' : 'bg-black/40 border-white/5 text-text-muted opacity-40 hover:opacity-100'}`}
                                                >
                                                    {s.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="border-t border-white/10 p-10 flex justify-between bg-black">
                    <div className="flex gap-4">
                        <button onClick={() => setStep(p => Math.max(1, p - 1))} disabled={step === 1} className="px-10 py-5 rounded-[22px] border-2 border-white/5 text-text-muted font-black hover:bg-white/5 hover:text-white disabled:opacity-10 transition-all uppercase text-xs tracking-[0.2em] active:scale-95">{"<"} Zpět</button>
                        {initialData && (
                            <button onClick={handleDelete} className="px-10 py-5 rounded-[22px] border-2 border-red-500/10 text-red-500 font-black hover:bg-red-500/10 transition-all uppercase text-xs tracking-[0.2em] active:scale-95">Smazat</button>
                        )}
                    </div>
                    {step < 3 ? (
                        <button onClick={() => setStep(p => p + 1)} className="bg-white/10 border-2 border-white/5 px-12 py-5 rounded-[22px] text-white font-black hover:bg-white/20 transition-all uppercase text-xs tracking-[0.2em] shadow-glow-hover active:scale-95">Pokračovat {">"}</button>
                    ) : (
                        <button onClick={handleSubmit} disabled={!formData.item || !formData.seller || !formData.salePriceCZK || !formData.driver} className="bg-orange px-16 py-5 rounded-[22px] text-white font-black shadow-glow hover:bg-orange-dark hover:scale-105 transition-all uppercase text-xs tracking-[0.25em] disabled:opacity-50">
                            {initialData ? 'Uložit změny' : 'Synchronizovat data !'}
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

const StaffManager: React.FC<{
    staff: Staff[],
    onAdd: (name: string, role: 'seller' | 'driver' | 'both') => void,
    onDelete: (id: string) => void
}> = ({ staff, onAdd, onDelete }) => {
    const [newName, setNewName] = useState('');
    const [newRole, setNewRole] = useState<'seller' | 'driver' | 'both'>('seller');

    return (
        <div className="space-y-8">
            <div className="bg-white/5 p-8 rounded-3xl border border-white/10 flex flex-col md:flex-row items-end gap-6 shadow-2xl backdrop-blur-sm">
                <div className="flex-1 w-full space-y-3">
                    <label className="text-[10px] font-black uppercase text-text-muted tracking-[0.2em] ml-2">Jméno zaměstnance</label>
                    <input
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        placeholder="Např. Jiří Novák"
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-white font-black focus:border-orange/50 outline-none transition-all shadow-inner"
                    />
                </div>
                <div className="w-full md:w-64 space-y-3">
                    <label className="text-[10px] font-black uppercase text-text-muted tracking-[0.2em] ml-2">Pracovní role</label>
                    <select
                        value={newRole}
                        onChange={e => setNewRole(e.target.value as any)}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-white font-black focus:border-orange/50 outline-none transition-all shadow-inner appearance-none cursor-pointer"
                    >
                        <option value="seller" className="bg-bg-dark">Prodejce</option>
                        <option value="driver" className="bg-bg-dark">Řidič</option>
                        <option value="both" className="bg-bg-dark">Prodejce & Řidič</option>
                    </select>
                </div>
                <button
                    onClick={() => { if (newName) { onAdd(newName, newRole); setNewName(''); } }}
                    className="bg-orange px-10 py-5 rounded-2xl text-white font-black shadow-glow hover:scale-105 active:scale-95 transition-all text-xs uppercase tracking-widest whitespace-nowrap"
                >
                    PŘIDAT ČLENA
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {staff.map(s => (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        key={s.id}
                        className="bg-white/5 border border-white/10 p-7 rounded-[32px] flex justify-between items-center group hover:border-orange/40 transition-all shadow-glow-hover"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-orange/10 rounded-2xl flex items-center justify-center text-orange font-black group-hover:scale-110 transition-transform">
                                {s.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="text-white font-black text-lg tracking-tight mb-0.5">{s.name}</p>
                                <p className="text-[10px] text-orange/60 font-black uppercase tracking-[0.2em]">{s.role === 'both' ? 'Prodejce & Řidič' : s.role === 'seller' ? 'Prodejce' : 'Řidič'}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => onDelete(s.id)}
                            className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all active:scale-90"
                        >
                            <X size={18} />
                        </button>
                    </motion.div>
                ))}
            </div>
        </div>
    )
}
