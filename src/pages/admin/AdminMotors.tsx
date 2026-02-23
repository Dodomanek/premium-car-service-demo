import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Save,
    X,
    Image as ImageIcon,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Upload,
    Download,
    History,
    RotateCcw
} from 'lucide-react';
import { collection, query, getDocs, doc, updateDoc, deleteDoc, addDoc, writeBatch, serverTimestamp, orderBy, limit, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { getImageUrl } from '../../utils/imageUtils';
import { generateMockup } from '../../services/geminiService';
import { motors as initialMotors } from '../../data/motors';
import * as Papa from 'papaparse';
import { AdminSidebar } from '../../components/admin/AdminSidebar';

interface MotorData {
    id?: string;
    brand: string;
    name: string;
    price: string;
    stock: string;
    type: string;
    code?: string;
    power?: string;
    year?: string;
    fuel?: string;
    image?: string;
    active?: boolean;
    createdAt?: any;
}

export const AdminMotors: React.FC = () => {
    const [motors, setMotors] = useState<MotorData[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingMotor, setEditingMotor] = useState<MotorData | null>(null);
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [showHistory, setShowHistory] = useState(false);
    const [checkpoints, setCheckpoints] = useState<any[]>([]);
    const [selectedMotors, setSelectedMotors] = useState<string[]>([]);
    const [isAiGenerating, setIsAiGenerating] = useState(false);
    const [testPreset, setTestPreset] = useState<any>(null);

    useEffect(() => {
        loadMotors();
        loadCheckpoints();
        fetchTestPreset();
    }, []);

    const fetchTestPreset = async () => {
        try {
            const presetsRef = doc(db, 'settings', 'mockup-presets');
            const presetSnap = await getDoc(presetsRef);
            if (presetSnap.exists()) {
                const presets = presetSnap.data().data || [];
                console.log("[AdminMotors] Fetched presets:", presets.map((p: any) => p.name));
                const test = presets.find((p: any) => p.name.toUpperCase().trim() === 'TEST');
                if (test) {
                    console.log("[AdminMotors] Found TEST preset:", test.name);
                    setTestPreset(test);
                } else {
                    console.warn("[AdminMotors] TEST preset not found in settings.");
                }
            }
        } catch (err) {
            console.error("[AdminMotors] Error fetching TEST preset:", err);
        }
    };

    const loadMotors = async () => {
        try {
            setLoading(true);
            const q = query(collection(db, 'motors'));
            const querySnapshot = await getDocs(q);

            let dbMotors: MotorData[] = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as MotorData[];

            // In-memory sort to ensure motors without createdAt field (older additions) still show up
            dbMotors.sort((a, b) => {
                const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
                const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
                return dateB.getTime() - dateA.getTime();
            });

            // Check if we need to sync static motors to DB
            // Only sync if the DB is completely empty to avoid duplicates
            const needsSync = dbMotors.length === 0 && initialMotors.length > 0;

            if (needsSync) {
                const batch = writeBatch(db);
                initialMotors.forEach(staticMotor => {
                    const exists = dbMotors.find(m => m.code === staticMotor.code && m.name === staticMotor.name);
                    if (!exists) {
                        const newRef = doc(collection(db, 'motors'));
                        batch.set(newRef, {
                            ...staticMotor,
                            active: true,
                            createdAt: serverTimestamp()
                        });
                    }
                });
                await batch.commit();

                // Reload to get everything from DB
                const newSnapshot = await getDocs(collection(db, 'motors'));
                dbMotors = newSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as MotorData[];

                // Re-sort after reload
                dbMotors.sort((a, b) => {
                    const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
                    const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
                    return dateB.getTime() - dateA.getTime();
                });
            }

            setMotors(dbMotors);
        } catch (error) {
            console.error('Error loading motors:', error);
            setMessage({ type: 'error', text: 'Nepodařilo se načíst motory' });
        } finally {
            setLoading(false);
        }
    };

    const loadCheckpoints = async () => {
        try {
            const q = query(collection(db, 'checkpoints'), orderBy('timestamp', 'desc'), limit(10));
            const snapshot = await getDocs(q);
            setCheckpoints(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (error) {
            console.error('Error loading checkpoints:', error);
        }
    };

    const createCheckpoint = async (description: string) => {
        try {
            // Get current motors state
            const snapshot = await getDocs(collection(db, 'motors'));
            const currentMotors = snapshot.docs.map(doc => ({ ...doc.data() }));

            await addDoc(collection(db, 'checkpoints'), {
                timestamp: serverTimestamp(),
                description,
                count: currentMotors.length,
                motors: currentMotors
            });
            loadCheckpoints();
        } catch (error) {
            console.error('Error creating checkpoint:', error);
        }
    };

    const restoreCheckpoint = async (checkpoint: any) => {
        if (!window.confirm(`Opravdu chcete obnovit stav z ${new Date(checkpoint.timestamp?.toDate()).toLocaleString()}? Současná data budou nahrazena.`)) return;

        setActionLoading(true);
        try {
            // 1. Delete all current motors
            const snapshot = await getDocs(collection(db, 'motors'));
            const deleteBatch = writeBatch(db);
            snapshot.docs.forEach(doc => deleteBatch.delete(doc.ref));
            await deleteBatch.commit();

            // 2. Restore motors from checkpoint
            const restoreBatch = writeBatch(db);
            const motorsRef = collection(db, 'motors');
            checkpoint.motors.forEach((motor: any) => {
                const newDocRef = doc(motorsRef);
                restoreBatch.set(newDocRef, motor);
            });
            await restoreBatch.commit();

            setMessage({ type: 'success', text: 'Obnova proběhla úspěšně' });
            loadMotors();
            setShowHistory(false);
        } catch (error) {
            console.error('Error restoring checkpoint:', error);
            setMessage({ type: 'error', text: 'Chyba při obnově dat' });
        } finally {
            setActionLoading(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingMotor) return;

        setActionLoading(true);
        try {
            const { id, ...data } = editingMotor;
            if (editingMotor.id?.startsWith('static-') || !editingMotor.id) {
                // Add new to Firestore
                await addDoc(collection(db, 'motors'), {
                    ...data,
                    createdAt: serverTimestamp()
                });
            } else {
                // Update existing
                const motorRef = doc(db, 'motors', editingMotor.id);
                await updateDoc(motorRef, {
                    ...data,
                    createdAt: serverTimestamp() // Update timestamp to move to top
                } as any);
            }

            setMessage({ type: 'success', text: 'Motor byl úspěšně uložen' });
            setEditingMotor(null);
            setIsAddingNew(false);
            loadMotors();
        } catch (error) {
            console.error('Error saving motor:', error);
            setMessage({ type: 'error', text: 'Chyba při ukládání motoru' });
        } finally {
            setActionLoading(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const handleDelete = async (id: string) => {
        if (!id || id.startsWith('static-')) {
            setMotors(motors.filter(m => m.id !== id));
            return;
        }

        if (!window.confirm('Opravdu chcete tento motor smazat?')) return;

        setActionLoading(true);
        try {
            await deleteDoc(doc(db, 'motors', id));
            setMessage({ type: 'success', text: 'Motor byl smazán' });
            loadMotors();
        } catch (error) {
            console.error('Error deleting motor:', error);
            setMessage({ type: 'error', text: 'Chyba při mazání motoru' });
        } finally {
            setActionLoading(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const handleBulkUpload = async (files: FileList) => {
        if (!editingMotor) return;
        setIsAiGenerating(true);
        const newImages: string[] = [];

        try {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const base64 = await new Promise<string>((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.readAsDataURL(file);
                });

                if (testPreset) {
                    // Generate AI Mockup
                    const mockupUrl = await generateMockup(
                        [{ id: 'prod', name: 'product', mimeType: file.type, data: base64 }],
                        testPreset.prompt,
                        "",
                        Math.floor(Math.random() * 100000)
                    );
                    newImages.push(mockupUrl);
                } else {
                    newImages.push(base64);
                }
            }

            if (newImages.length > 0) {
                setEditingMotor({ ...editingMotor, image: newImages[0] });
                const successMsg = `Nahráno ${newImages.length} fotek ${testPreset ? 's AI efektem TEST' : ''}`;
                setMessage({ type: 'success', text: successMsg });
                setTimeout(() => setMessage(null), 3000);
            }
        } catch (error: any) {
            console.error("[AdminMotors] Bulk upload/AI error:", error);
            const errMsg = error.message || 'Neznámá chyba';
            setMessage({
                type: 'error',
                text: `Chyba při nahrávání: ${errMsg}`
            });
            // No auto-dismiss for errors
        } finally {
            setIsAiGenerating(false);
        }
    };

    const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: async (results) => {
                const data = results.data as any[];
                if (data.length === 0) {
                    setMessage({ type: 'error', text: 'Soubor je prázdný' });
                    return;
                }

                if (!window.confirm(`Opravdu chcete nahrát ${data.length} motorů?`)) return;

                setActionLoading(true);
                try {
                    // Create checkpoint before import
                    await createCheckpoint(`Před importem (${data.length} motorů)`);

                    const batch = writeBatch(db);
                    const motorsRef = collection(db, 'motors');

                    data.forEach(item => {
                        const newDocRef = doc(motorsRef);
                        // Map CSV headers to our motor structure
                        batch.set(newDocRef, {
                            brand: item.Značka || item.brand || '',
                            name: item.Model || item.name || '',
                            price: item.Cena || item.price || '',
                            stock: 'Skladem',
                            type: item.Typ || item.type || 'Repasovaný',
                            code: item.Kód || item.code || '',
                            power: item.Výkon || item.power || '',
                            year: item.Rok || item.year || '',
                            fuel: item.Palivo || item.fuel || 'Diesel',
                            image: item.Obrázek || item.image || ''
                        });
                    });

                    await batch.commit();
                    setMessage({ type: 'success', text: `Úspěšně nahráno ${data.length} motorů` });
                    loadMotors();
                } catch (error) {
                    console.error('Error uploading CSV:', error);
                    setMessage({ type: 'error', text: 'Chyba při nahrávání tabulky' });
                } finally {
                    setActionLoading(false);
                    setTimeout(() => setMessage(null), 3000);
                    // Reset input
                    e.target.value = '';
                }
            },
            error: (error) => {
                console.error('CSV Parsing error:', error);
                setMessage({ type: 'error', text: 'Chyba při čtení souboru' });
            }
        });
    };

    const downloadCsvTemplate = () => {
        // Create CSV with BOM for Excel to recognize UTF-8
        const csvContent = "\uFEFFMotor,Značka,Kód motoru,Cena,Skladem,Typ,Výkon,Rok,Palivo,Obrázek\nCrafter (DAU),Volkswagen,DAU,110 552 Kč,Skladem,Repasovaný,103 kW,2018,Diesel,";
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "yourbrand-sablona-importu.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const toggleSelectAll = () => {
        if (selectedMotors.length === filteredMotors.length) {
            setSelectedMotors([]);
        } else {
            setSelectedMotors(filteredMotors.map(m => m.id!));
        }
    };

    const toggleSelect = (id: string) => {
        setSelectedMotors(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleBulkDelete = async () => {
        if (!selectedMotors.length) return;
        if (!window.confirm(`Opravdu chcete smazat ${selectedMotors.length} vybraných motorů?`)) return;

        setActionLoading(true);
        try {
            const batch = writeBatch(db);
            selectedMotors.forEach(id => {
                batch.delete(doc(db, 'motors', id));
            });
            await batch.commit();
            setMessage({ type: 'success', text: `Úspěšně smazáno ${selectedMotors.length} motorů` });
            setSelectedMotors([]);
            loadMotors();
        } catch (error) {
            console.error('Bulk delete error:', error);
            setMessage({ type: 'error', text: 'Chyba při hromadném mazání' });
        } finally {
            setActionLoading(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const handleBulkToggleActive = async (active: boolean) => {
        if (!selectedMotors.length) return;

        setActionLoading(true);
        try {
            const batch = writeBatch(db);
            selectedMotors.forEach(id => {
                batch.update(doc(db, 'motors', id), { active });
            });
            await batch.commit();
            setMessage({ type: 'success', text: 'Stav motorů byl aktualizován' });
            setSelectedMotors([]);
            loadMotors();
        } catch (error) {
            console.error('Bulk toggle error:', error);
            setMessage({ type: 'error', text: 'Chyba při aktualizaci stavu' });
        } finally {
            setActionLoading(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const deleteInactiveMotors = async () => {
        const inactive = motors.filter(m => m.active === false && m.id);
        if (inactive.length === 0) {
            alert('Žádné neaktivní motory k smazání.');
            return;
        }
        if (!window.confirm(`Opravdu chcete smazat VŠECHNY neaktivní motory (${inactive.length})?`)) return;

        setActionLoading(true);
        try {
            const batch = writeBatch(db);
            inactive.forEach(m => {
                batch.delete(doc(db, 'motors', m.id!));
            });
            await batch.commit();
            setMessage({ type: 'success', text: `Úspěšně smazáno ${inactive.length} neaktivních motorů` });
            loadMotors();
        } catch (error) {
            console.error('Delete inactive error:', error);
            setMessage({ type: 'error', text: 'Chyba při mazání neaktivních motorů' });
        } finally {
            setActionLoading(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const fixAllStocks = async () => {
        if (!window.confirm('Všechny motory budou nastaveny jako "Skladem". Pokračovat?')) return;
        setActionLoading(true);
        try {
            const batch = writeBatch(db);
            motors.forEach(m => {
                if (m.id) {
                    batch.update(doc(db, 'motors', m.id), { stock: 'Skladem' });
                }
            });
            await batch.commit();
            setMessage({ type: 'success', text: 'Všechny položky byly nastaveny na Skladem' });
            loadMotors();
        } catch (error) {
            console.error('Error fixing stocks:', error);
            setMessage({ type: 'error', text: 'Chyba při hromadné aktualizaci' });
        } finally {
            setActionLoading(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const filteredMotors = motors.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (m.code && m.code.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-bg-dark flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-orange animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-bg-dark flex">
            <AdminSidebar />

            <main className="flex-1 p-8 overflow-y-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                    <div>
                        <h2 className="text-4xl font-black uppercase tracking-tight mb-2">
                            Správa <span className="text-gradient">Motorů</span>
                        </h2>
                        <p className="text-text-muted">Přidávejte nebo nahrávejte motory hromadně.</p>
                    </div>
                    <div className="flex flex-wrap gap-4">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={fixAllStocks}
                            className="bg-orange/10 border border-orange/20 px-6 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-orange/20 transition-all text-orange"
                        >
                            <RotateCcw size={20} /> OPRAVIT DOSTUPNOST
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={deleteInactiveMotors}
                            className="bg-red-500/10 border border-red-500/20 px-6 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-red-500/20 transition-all text-red-500"
                        >
                            <Trash2 size={20} /> SMAZAT NEAKTIVNÍ
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowHistory(true)}
                            className="bg-white/5 border border-white/10 px-6 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-white/10 transition-all text-text-muted hover:text-white"
                        >
                            <History size={20} /> HISTORIE
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={downloadCsvTemplate}
                            className="bg-white/5 border border-white/10 px-6 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-white/10 transition-all"
                        >
                            <Download size={20} /> ŠABLONA
                        </motion.button>

                        <div className="relative">
                            <input
                                type="file"
                                accept=".csv"
                                onChange={handleCsvUpload}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                title="Nahrát CSV tabulku"
                            />
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="bg-blue-500/20 text-blue-500 border border-blue-500/30 px-6 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-500/30 transition-all"
                            >
                                <Upload size={20} /> NAHRÁT TABULKU
                            </motion.button>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                                setEditingMotor({
                                    brand: '',
                                    name: '',
                                    price: '',
                                    stock: 'Skladem',
                                    type: 'Repasovaný',
                                    fuel: 'Diesel',
                                    active: true
                                });
                                setIsAddingNew(true);
                            }}
                            className="bg-orange px-6 py-4 rounded-2xl font-black flex items-center gap-2 shadow-glow btn-magnetic ripple"
                        >
                            <Plus size={20} /> <span className="relative z-10">PŘIDAT MOTOR</span>
                        </motion.button>
                    </div>
                </div>

                {/* Notifications */}
                <AnimatePresence>
                    {message && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className={`mb-8 p-4 rounded-2xl border flex items-center gap-3 ${message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'
                                }`}
                        >
                            {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                            <p className="font-bold">{message.text}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Filters */}
                <div className="relative mb-8">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
                    <input
                        type="text"
                        placeholder="Hledat motory..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white outline-none focus:border-orange/50 transition-all font-bold"
                    />
                </div>

                {/* Bulk Actions Bar */}
                {selectedMotors.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-6 p-4 bg-orange/10 border border-orange/20 rounded-2xl flex items-center justify-between"
                    >
                        <div className="flex items-center gap-4">
                            <span className="text-sm font-black text-orange">Vybráno {selectedMotors.length} položek</span>
                            <div className="h-4 w-px bg-orange/20" />
                            <button
                                onClick={() => handleBulkToggleActive(true)}
                                className="text-xs font-black uppercase tracking-widest text-white hover:text-orange transition-colors"
                            >
                                Aktivovat
                            </button>
                            <button
                                onClick={() => handleBulkToggleActive(false)}
                                className="text-xs font-black uppercase tracking-widest text-white hover:text-orange transition-colors"
                            >
                                Deaktivovat
                            </button>
                        </div>
                        <button
                            onClick={handleBulkDelete}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all"
                        >
                            <Trash2 size={14} /> Smazat vybrané
                        </button>
                    </motion.div>
                )}

                {/* Motors Table/Grid */}
                <div className="glass-card border border-white/10 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 border-b border-white/10">
                                <tr>
                                    <th className="px-6 py-4 w-12 text-center">
                                        <input
                                            type="checkbox"
                                            className="w-4 h-4 rounded border-white/10 bg-white/5 text-orange focus:ring-orange"
                                            checked={selectedMotors.length === filteredMotors.length && filteredMotors.length > 0}
                                            onChange={toggleSelectAll}
                                        />
                                    </th>
                                    <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-text-muted">Motor</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-text-muted">Stav</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-text-muted">Značka</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-text-muted">Cena</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-text-muted text-right">Akce</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                <AnimatePresence mode="popLayout">
                                    {filteredMotors.map((motor) => (
                                        <motion.tr
                                            layout
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            key={motor.id}
                                            className={`hover:bg-white/5 transition-colors group ${!motor.active && motor.active !== undefined ? 'opacity-50' : ''}`}
                                        >
                                            <td className="px-6 py-4 text-center">
                                                <input
                                                    type="checkbox"
                                                    className="w-4 h-4 rounded border-white/10 bg-white/5 text-orange focus:ring-orange"
                                                    checked={selectedMotors.includes(motor.id!)}
                                                    onChange={() => toggleSelect(motor.id!)}
                                                />
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center overflow-hidden">
                                                        {motor.image ? (
                                                            <img src={getImageUrl(motor.image)} alt={motor.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <ImageIcon size={20} className="text-text-muted" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold flex items-center gap-2">
                                                            {motor.name}
                                                            {(!motor.active && motor.active !== undefined) && (
                                                                <span className="text-[8px] bg-red-500/20 text-red-500 px-1.5 py-0.5 rounded uppercase font-black">Neaktivní</span>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-text-muted">{motor.code || 'Bez kódu'}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-xs font-bold leading-none flex items-center gap-1.5 ${motor.stock.toLowerCase().includes('skladem') || parseInt(motor.stock) > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                    <div className={`w-1.5 h-1.5 rounded-full ${motor.stock.toLowerCase().includes('skladem') || parseInt(motor.stock) > 0 ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                                                    {motor.stock}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="bg-white/5 px-3 py-1 rounded-full text-xs font-bold border border-white/10">
                                                    {motor.brand}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 font-black text-orange whitespace-nowrap">
                                                {motor.price}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setEditingMotor(motor);
                                                            setIsAddingNew(false);
                                                        }}
                                                        className="p-2 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(motor.id!)}
                                                        className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {/* Edit Modal */}
            <AnimatePresence>
                {(editingMotor || isAddingNew) && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => {
                                setEditingMotor(null);
                                setIsAddingNew(false);
                            }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-bg-dark border border-white/10 rounded-[2.5rem] p-8 md:p-12 shadow-2xl overflow-y-auto max-h-[90vh]"
                        >
                            <button
                                onClick={() => {
                                    setEditingMotor(null);
                                    setIsAddingNew(false);
                                }}
                                className="absolute top-6 right-6 text-text-muted hover:text-white transition-colors"
                            >
                                <X size={24} />
                            </button>

                            <h3 className="text-3xl font-black uppercase tracking-tight mb-8">
                                {isAddingNew ? 'Přidat nový' : 'Upravit'} <span className="text-orange">Motor</span>
                            </h3>

                            <form onSubmit={handleSave} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-text-muted">Motor / Model</label>
                                        <input
                                            type="text"
                                            required
                                            value={editingMotor?.name || ''}
                                            onChange={(e) => setEditingMotor({ ...editingMotor!, name: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-orange/50"
                                            placeholder="Např. Crafter (DAU)"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-text-muted">Značka</label>
                                        <input
                                            type="text"
                                            required
                                            value={editingMotor?.brand || ''}
                                            onChange={(e) => setEditingMotor({ ...editingMotor!, brand: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-orange/50"
                                            placeholder="Např. Volkswagen"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-text-muted">Kód motoru</label>
                                        <input
                                            type="text"
                                            value={editingMotor?.code || ''}
                                            onChange={(e) => setEditingMotor({ ...editingMotor!, code: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-orange/50"
                                            placeholder="Např. DAU"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-text-muted">Cena</label>
                                        <div className="flex gap-2">
                                            <select
                                                value={editingMotor?.price === 'Cena dohodou' ? 'Cena dohodou' : 'numeric'}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setEditingMotor({
                                                        ...editingMotor!,
                                                        price: val === 'Cena dohodou' ? 'Cena dohodou' : ''
                                                    });
                                                }}
                                                className="w-1/3 bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-orange/50"
                                            >
                                                <option value="numeric">Částka</option>
                                                <option value="Cena dohodou">Dohodou</option>
                                            </select>
                                            <input
                                                type="text"
                                                required={editingMotor?.price !== 'Cena dohodou'}
                                                disabled={editingMotor?.price === 'Cena dohodou'}
                                                value={editingMotor?.price === 'Cena dohodou' ? '' : (editingMotor?.price || '')}
                                                onChange={(e) => setEditingMotor({ ...editingMotor!, price: e.target.value })}
                                                className={`flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-orange/50 ${editingMotor?.price === 'Cena dohodou' ? 'opacity-30' : ''}`}
                                                placeholder={editingMotor?.price === 'Cena dohodou' ? '---' : 'Např. 110 552 Kč'}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-text-muted">Skladovost</label>
                                        <select
                                            required
                                            value={editingMotor?.stock || 'Skladem'}
                                            onChange={(e) => setEditingMotor({ ...editingMotor!, stock: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-orange/50"
                                        >
                                            <option value="Skladem">Skladem</option>
                                            <option value="Na objednávku">Na objednávku</option>
                                            <option value="Na dotaz">Na dotaz</option>
                                            <option value="Vyprodáno">Vyprodáno</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-text-muted">Typ</label>
                                        <select
                                            value={editingMotor?.type || ''}
                                            onChange={(e) => setEditingMotor({ ...editingMotor!, type: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-orange/50"
                                        >
                                            <option value="Repasovaný">Repasovaný</option>
                                            <option value="Použitý">Použitý</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-text-muted">Aktivní</label>
                                        <div className="flex items-center gap-4 py-2">
                                            <button
                                                type="button"
                                                onClick={() => setEditingMotor({ ...editingMotor!, active: true })}
                                                className={`flex-1 py-3 rounded-xl font-bold transition-all ${editingMotor?.active ? 'bg-green-500 text-white shadow-glow-sm scale-105' : 'bg-white/5 text-text-muted hover:text-white'}`}
                                            >
                                                ANO
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditingMotor({ ...editingMotor!, active: false })}
                                                className={`flex-1 py-3 rounded-xl font-bold transition-all ${!editingMotor?.active ? 'bg-red-500 text-white shadow-glow-sm scale-105' : 'bg-white/5 text-text-muted hover:text-white'}`}
                                            >
                                                NE
                                            </button>
                                        </div>
                                    </div>

                                    <div className="col-span-full space-y-4">
                                        <label className="text-xs font-black uppercase tracking-widest text-text-muted">Fotografie motoru</label>

                                        <div
                                            className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center transition-all cursor-pointer ${isAiGenerating ? 'border-orange/50 bg-orange/5 opacity-50 pointer-events-none' : 'border-white/10 hover:border-orange/30 bg-white/5 hover:bg-white/10'}`}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                if (e.dataTransfer.files) handleBulkUpload(e.dataTransfer.files);
                                            }}
                                            onClick={() => document.getElementById('bulk-upload-input')?.click()}
                                        >
                                            {isAiGenerating ? (
                                                <div className="flex flex-col items-center gap-3">
                                                    <Loader2 className="animate-spin text-orange" size={40} />
                                                    <p className="font-black text-orange uppercase tracking-widest text-xs">AI Gneruje Mockup TEST...</p>
                                                </div>
                                            ) : (
                                                <>
                                                    <Upload size={40} className="text-orange mb-4" />
                                                    <p className="font-bold text-lg mb-1">Hromadný upload s AI</p>
                                                    <p className="text-xs text-text-muted text-center max-w-xs">
                                                        Přetáhněte sem fotky z mobilu. Automaticky vygenerujeme profesionální mockup v uloženém stylu <span className="text-orange font-bold font-mono">TEST</span>.
                                                    </p>
                                                </>
                                            )}
                                            <input
                                                id="bulk-upload-input"
                                                type="file"
                                                multiple
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => e.target.files && handleBulkUpload(e.target.files)}
                                            />
                                        </div>

                                        {editingMotor?.image && (
                                            <div className="relative group rounded-2xl overflow-hidden border border-white/10 aspect-video bg-black/50">
                                                <img
                                                    src={getImageUrl(editingMotor.image)}
                                                    alt="Preview"
                                                    className="w-full h-full object-contain"
                                                />
                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingMotor({ ...editingMotor, image: '' })}
                                                        className="p-3 bg-red-500 rounded-full text-white"
                                                    >
                                                        <Trash2 size={20} />
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 gap-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">Nebo vložte URL</label>
                                            <div className="relative">
                                                <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                                                <input
                                                    type="text"
                                                    value={editingMotor?.image || ''}
                                                    onChange={(e) => setEditingMotor({ ...editingMotor!, image: e.target.value })}
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 outline-none focus:border-orange/50 text-sm"
                                                    placeholder="https://..."
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingMotor(null);
                                            setIsAddingNew(false);
                                        }}
                                        className="flex-1 bg-white/5 border border-white/10 py-4 rounded-xl font-bold hover:bg-white/10 transition-all"
                                    >
                                        Zrušit
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={actionLoading}
                                        className="flex-1 bg-orange py-4 rounded-xl font-black flex items-center justify-center gap-2 shadow-glow disabled:opacity-50"
                                    >
                                        {actionLoading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                        Uložit změny
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* History Modal */}
            <AnimatePresence>
                {showHistory && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowHistory(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-xl bg-bg-dark border border-white/10 rounded-[2.5rem] p-8 md:p-12 shadow-2xl overflow-y-auto max-h-[90vh]"
                        >
                            <button
                                onClick={() => setShowHistory(false)}
                                className="absolute top-6 right-6 text-text-muted hover:text-white transition-colors"
                            >
                                <X size={24} />
                            </button>

                            <h3 className="text-3xl font-black uppercase tracking-tight mb-8">
                                Historie <span className="text-orange">Změn</span>
                            </h3>

                            <div className="space-y-4">
                                {checkpoints.length > 0 ? (
                                    checkpoints.map((cp) => (
                                        <div key={cp.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex justify-between items-center group">
                                            <div>
                                                <p className="font-bold text-white">{cp.description}</p>
                                                <p className="text-xs text-text-muted">
                                                    {cp.timestamp?.toDate ? new Date(cp.timestamp.toDate()).toLocaleString() : 'Právě teď'} • {cp.count} položek
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => restoreCheckpoint(cp)}
                                                disabled={actionLoading}
                                                className="bg-orange/10 text-orange p-3 rounded-xl hover:bg-orange hover:text-white transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest"
                                            >
                                                <RotateCcw size={14} /> VRÁTIT
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-12 opacity-50">
                                        <History size={48} className="mx-auto mb-4" />
                                        <p>Zatím žádné body k obnovení</p>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={() => setShowHistory(false)}
                                className="w-full mt-8 bg-white/5 border border-white/10 py-4 rounded-xl font-bold hover:bg-white/10 transition-all text-text-muted"
                            >
                                Zavřít
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
