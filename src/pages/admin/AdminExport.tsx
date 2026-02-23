import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Download,
    FileJson,
    FileText,
    Database,
    LayoutDashboard,
    Car,
    Mail,
    BarChart3,
    LogOut,
    ExternalLink,
    CheckCircle2,
    Copy,
    Share2,
    Monitor
} from 'lucide-react';
import { motors } from '../../data/motors';
import { products } from '../../data/shop';
import { useAuth } from '../../context/AuthContext';

export const AdminExport: React.FC = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [copied, setCopied] = useState<string | null>(null);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handleCopy = (text: string, type: string) => {
        navigator.clipboard.writeText(text);
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
    };

    const generateHeurekaXML = () => {
        const baseUrl = 'https://www.yourdomain.com';
        let xml = '<?xml version="1.0" encoding="utf-8"?>\n<SHOP>\n';

        motors.forEach(motor => {
            xml += '  <SHOPITEM>\n';
            xml += `    <ITEM_ID>${motor.code || motor.name}</ITEM_ID>\n`;
            xml += `    <PRODUCTNAME>${motor.brand} ${motor.name}</PRODUCTNAME>\n`;
            xml += `    <DESCRIPTION>Repasovaný motor ${motor.brand} ${motor.name} (${motor.code}). Výkon: ${motor.power}, Palivo: ${motor.fuel}.</DESCRIPTION>\n`;
            xml += `    <URL>${baseUrl}/motors?search=${encodeURIComponent(motor.name)}</URL>\n`;
            xml += `    <PRICE_VAT>0</PRICE_VAT>\n`; // Cena dohodou
            xml += `    <MANUFACTURER>${motor.brand}</MANUFACTURER>\n`;
            xml += `    <CATEGORYTEXT>Auto-moto | Náhradní díly pro automobily | Motory a jejich části | Kompletní motory</CATEGORYTEXT>\n`;
            xml += '  </SHOPITEM>\n';
        });

        products.forEach(product => {
            xml += '  <SHOPITEM>\n';
            xml += `    <ITEM_ID>${product.id}</ITEM_ID>\n`;
            xml += `    <PRODUCTNAME>${product.name}</PRODUCTNAME>\n`;
            xml += `    <DESCRIPTION>${product.description}</DESCRIPTION>\n`;
            xml += `    <URL>${baseUrl}/shop</URL>\n`;
            xml += `    <IMGURL>${product.image}</IMGURL>\n`;
            xml += `    <PRICE_VAT>${product.price.replace(/[^0-9]/g, '')}</PRICE_VAT>\n`;
            xml += `    <CATEGORYTEXT>Auto-moto | Aditiva</CATEGORYTEXT>\n`;
            xml += '  </SHOPITEM>\n';
        });

        xml += '</SHOP>';
        return xml;
    };

    const generateZboziXML = () => {
        const baseUrl = 'https://www.yourdomain.com';
        let xml = '<?xml version="1.0" encoding="utf-8"?>\n<SHOP>\n';

        motors.forEach(motor => {
            xml += '  <SHOPITEM>\n';
            xml += `    <ITEM_ID>${motor.code || motor.name}</ITEM_ID>\n`;
            xml += `    <PRODUCT>${motor.brand} ${motor.name}</PRODUCT>\n`;
            xml += `    <DESCRIPTION>Repasovaný motor ${motor.brand} ${motor.name} (${motor.code}). Výkon: ${motor.power}, Palivo: ${motor.fuel}.</DESCRIPTION>\n`;
            xml += `    <URL>${baseUrl}/motors?search=${encodeURIComponent(motor.name)}</URL>\n`;
            xml += `    <PRICE>0</PRICE>\n`;
            xml += `    <DELIVERY_DATE>0</DELIVERY_DATE>\n`;
            xml += '  </SHOPITEM>\n';
        });

        xml += '</SHOP>';
        return xml;
    };

    const generateWEDOSExport = () => {
        // Data format prepared for WEDOS SQL import or backup
        const data = {
            metadata: {
                source: 'yourdomain.com',
                exported_at: new Date().toISOString(),
                version: '2.0'
            },
            motors: motors,
            products: products
        };
        return JSON.stringify(data, null, 2);
    };

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
        { icon: Car, label: 'Motory', path: '/admin/motors' },
        { icon: Mail, label: 'Poptávky', path: '/admin/inquiries' },
        { icon: BarChart3, label: 'Statistiky', path: '/admin/stats' },
        { icon: Monitor, label: 'Mockup', path: '/admin/mockup' },
        { icon: Share2, label: 'Exporty', path: '/admin/export', active: true },
    ];

    return (
        <div className="min-h-screen bg-bg-dark flex">
            {/* Sidebar */}
            <aside className="w-72 bg-white/5 border-r border-white/10 p-6 flex flex-col hidden lg:flex">
                <div className="mb-12">
                    <h1 className="text-2xl font-black uppercase tracking-tight">
                        Vymen<span className="text-orange">Motor</span>
                    </h1>
                    <p className="text-xs text-text-muted mt-1">Admin Panel</p>
                </div>
                <nav className="flex-1 space-y-2">
                    {menuItems.map((item) => (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold ${item.active ? 'bg-orange text-white' : 'text-text-muted hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <item.icon size={20} /> {item.label}
                        </button>
                    ))}
                </nav>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-all font-bold"
                >
                    <LogOut size={20} /> Odhlásit se
                </button>
            </aside>

            <main className="flex-1 p-8 overflow-y-auto">
                <div className="mb-12">
                    <h2 className="text-4xl font-black uppercase tracking-tight mb-2">
                        Export <span className="text-gradient">Dat</span>
                    </h2>
                    <p className="text-text-muted">Připravte data pro srovnávače a dopravní systémy.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Heureka Export Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-8 border border-white/10"
                    >
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                                <FileJson size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black uppercase tracking-tight">Heureka XML Feed</h3>
                                <p className="text-xs text-text-muted">Standardní export pro Heureka.cz</p>
                            </div>
                        </div>

                        <div className="bg-black/40 rounded-xl p-4 mb-6 max-h-48 overflow-y-auto border border-white/5">
                            <pre className="text-[10px] text-text-muted font-mono leading-relaxed">
                                {generateHeurekaXML()}
                            </pre>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => handleCopy(generateHeurekaXML(), 'heureka')}
                                className="flex-1 bg-white/5 border border-white/10 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-xs"
                            >
                                {copied === 'heureka' ? <CheckCircle2 size={16} className="text-green-500" /> : <Copy size={16} />}
                                {copied === 'heureka' ? 'ZKOPÍROVÁNO' : 'KOPÍROVAT XML'}
                            </button>
                            <button className="p-3 bg-orange/10 text-orange rounded-xl hover:bg-orange hover:text-white transition-all">
                                <ExternalLink size={18} />
                            </button>
                        </div>
                    </motion.div>

                    {/* Zboží.cz Export Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="glass-card p-8 border border-white/10"
                    >
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center text-red-500">
                                <FileJson size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black uppercase tracking-tight">Zboží.cz XML Feed</h3>
                                <p className="text-xs text-text-muted">Export pro Seznam Zboží.cz</p>
                            </div>
                        </div>

                        <div className="bg-black/40 rounded-xl p-4 mb-6 max-h-48 overflow-y-auto border border-white/5">
                            <pre className="text-[10px] text-text-muted font-mono leading-relaxed">
                                {generateZboziXML()}
                            </pre>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => handleCopy(generateZboziXML(), 'zbozi')}
                                className="flex-1 bg-white/5 border border-white/10 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-xs"
                            >
                                {copied === 'zbozi' ? <CheckCircle2 size={16} className="text-green-500" /> : <Copy size={16} />}
                                {copied === 'zbozi' ? 'ZKOPÍROVÁNO' : 'KOPÍROVAT XML'}
                            </button>
                        </div>
                    </motion.div>

                    {/* WEDOS Export Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass-card p-8 border border-white/10"
                    >
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-orange/10 rounded-xl flex items-center justify-center text-orange">
                                <Database size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black uppercase tracking-tight">WEDOS Data Backup</h3>
                                <p className="text-xs text-text-muted">Kompletní JSON pro hosting WEDOS</p>
                            </div>
                        </div>

                        <div className="bg-black/40 rounded-xl p-4 mb-6 max-h-48 overflow-y-auto border border-white/5">
                            <pre className="text-[10px] text-text-muted font-mono leading-relaxed">
                                {generateWEDOSExport()}
                            </pre>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => handleCopy(generateWEDOSExport(), 'wedos')}
                                className="flex-1 bg-white/5 border border-white/10 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-xs"
                            >
                                {copied === 'wedos' ? <CheckCircle2 size={16} className="text-green-500" /> : <Copy size={16} />}
                                {copied === 'wedos' ? 'ZKOPÍROVÁNO' : 'KOPÍROVAT JSON'}
                            </button>
                            <button className="p-3 bg-orange/10 text-orange rounded-xl hover:bg-orange hover:text-white transition-all">
                                <Download size={18} />
                            </button>
                        </div>
                    </motion.div>

                    {/* CSV Export Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass-card p-8 border border-white/10 md:col-span-2"
                    >
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 text-white">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center text-green-500">
                                    <FileText size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black uppercase tracking-tight">Seznam veškerého zboží (CSV)</h3>
                                    <p className="text-xs text-text-muted">Export vhodný pro Excel nebo Google Tabulky</p>
                                </div>
                            </div>

                            <button className="w-full md:w-auto px-8 py-4 bg-orange rounded-2xl font-black flex items-center justify-center gap-2 shadow-glow hover:scale-105 transition-all uppercase tracking-widest text-sm">
                                <Download size={20} /> Stáhnout kompletní tabulku
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                                <p className="text-[10px] text-text-muted uppercase font-black mb-1">Počet položek</p>
                                <p className="text-2xl font-black">{motors.length + products.length}</p>
                            </div>
                            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                                <p className="text-[10px] text-text-muted uppercase font-black mb-1">Motory</p>
                                <p className="text-2xl font-black text-orange">{motors.length}</p>
                            </div>
                            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                                <p className="text-[10px] text-text-muted uppercase font-black mb-1">Příslušenství</p>
                                <p className="text-2xl font-black text-blue-500">{products.length}</p>
                            </div>
                            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                                <p className="text-[10px] text-text-muted uppercase font-black mb-1">Poslední export</p>
                                <p className="text-2xl font-black">Dnes</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </main>
        </div>
    );
};
