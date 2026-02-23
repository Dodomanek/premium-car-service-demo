import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    LayoutDashboard,
    Car,
    Mail,
    BarChart3,
    Share2,
    Settings,
    LogOut,
    Monitor
} from 'lucide-react';
import { motion } from 'framer-motion';
import { db } from '../../config/firebase';
import { doc, getDoc, setDoc, collection, query, getDocs, orderBy, updateDoc, serverTimestamp } from 'firebase/firestore';

export const AdminMockup: React.FC = () => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const iframeRef = React.useRef<HTMLIFrameElement>(null);

    // Persistence Bridge for Iframe
    React.useEffect(() => {
        const handleMessage = async (event: MessageEvent) => {
            // Safety check for message data
            if (!event.data || typeof event.data !== 'object') return;

            if (event.data.type === 'GET_MOCKUP_DATA') {
                try {
                    // Load Presets
                    const presetsRef = doc(db, 'settings', 'mockup-presets');
                    const presetsSnap = await getDoc(presetsRef);

                    // Load Gallery (from collection to avoid 1MB limit)
                    const mockupsQuery = query(collection(db, 'mockup-gallery'), orderBy('createdAt', 'desc'));
                    const mockupsSnap = await getDocs(mockupsQuery);
                    const mockupsData = mockupsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                    console.log(`[Bridge] Fetched ${mockupsData.length} mockups from collection`);

                    // Load Assets (from collection)
                    const assetsQuery = query(collection(db, 'mockup-assets'));
                    const assetsSnap = await getDocs(assetsQuery);
                    const assetsData = assetsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                    // Load Motors for assignment
                    const motorsQuery = query(collection(db, 'motors'));
                    const motorsSnap = await getDocs(motorsQuery);
                    const motorsData = motorsSnap.docs.map(doc => ({
                        id: doc.id,
                        brand: doc.data().brand,
                        name: doc.data().name,
                        code: doc.data().code
                    }));

                    console.log(`[Bridge] Sending data to Iframe. Total chunks: ${mockupsData.length} mockups.`);
                    iframeRef.current?.contentWindow?.postMessage({
                        type: 'MOCKUP_DATA_LOADED',
                        presets: presetsSnap.exists() ? presetsSnap.data().data : [],
                        mockups: mockupsData,
                        assets: assetsData,
                        motors: motorsData
                    }, '*');
                } catch (err) {
                    console.error("Error loading mockup data:", err);
                }
            } else if (event.data.type === 'SAVE_MOCKUP_ENTITY') {
                const { key, data } = event.data;

                if ((key === 'sku-mockups' || key === 'sku-assets') && Array.isArray(data)) {
                    // Save as individual documents to bypass 1MB limit
                    const targetCollection = key === 'sku-mockups' ? 'mockup-gallery' : 'mockup-assets';
                    try {
                        for (const item of data) {
                            if (!item.id) continue;
                            const size = JSON.stringify(item).length;
                            if (size > 1000000) {
                                console.warn(`Item ${item.id} in ${key} is too large (${(size / 1024).toFixed(1)}KB). Cloud save might fail.`);
                            }
                            await setDoc(doc(db, targetCollection, item.id), {
                                ...item,
                                updatedAt: new Date()
                            }, { merge: true });
                        }
                        console.log(`Synced ${data.length} items to ${targetCollection}`);
                    } catch (err) {
                        console.error(`Error saving ${key} to ${targetCollection}:`, err);
                    }
                } else {
                    const docId = key === 'sku-custom-styles' ? 'mockup-presets' : null;
                    if (docId) {
                        try {
                            await setDoc(doc(db, 'settings', docId), {
                                data: data,
                                updatedAt: new Date()
                            });
                        } catch (err) {
                            console.error(`Error saving ${key}:`, err);
                        }
                    }
                }
            } else if (event.data.type === 'ASSIGN_MOCKUP_TO_MOTOR') {
                const { motorId, imageUrl } = event.data;
                console.log(`Attempting to assign image to motor ${motorId}...`);
                try {
                    const motorRef = doc(db, 'motors', motorId);
                    await updateDoc(motorRef, {
                        image: imageUrl,
                        createdAt: serverTimestamp() // Move to top of the list
                    });

                    console.log("Assignment successful!");
                    // Notify success back to iframe
                    iframeRef.current?.contentWindow?.postMessage({
                        type: 'ASSIGN_SUCCESS'
                    }, '*');
                } catch (err) {
                    console.error("Error assigning mockup:", err);
                    iframeRef.current?.contentWindow?.postMessage({
                        type: 'ASSIGN_ERROR',
                        message: err instanceof Error ? err.message : "Unknown error"
                    }, '*');
                }
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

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
        { icon: Monitor, label: 'Mockup', path: '/admin/mockup', active: true },
        { icon: BarChart3, label: 'Statistiky', path: '/admin/stats' },
        { icon: Share2, label: 'Exporty', path: '/admin/export' },
        { icon: Settings, label: 'Nastavení', path: '/admin/dashboard' },
    ];

    return (
        <div className="min-h-screen bg-bg-dark flex">
            {/* Sidebar */}
            <motion.aside
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                className="w-72 bg-white/5 border-r border-white/10 p-6 flex flex-col hidden lg:flex"
            >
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
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${item.active
                                ? 'bg-orange text-white'
                                : 'text-text-muted hover:bg-white/5 hover:text-white'
                                } font-bold`}
                        >
                            <item.icon size={20} />
                            <span className="flex-1 text-left">{item.label}</span>
                        </button>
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
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-all font-bold"
                    >
                        <LogOut size={20} />
                        Odhlásit se
                    </button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 h-screen overflow-hidden relative bg-black">
                <iframe
                    ref={iframeRef}
                    src="/admin-tools/mockup/index.html"
                    className="w-full h-full border-none"
                    title="Produktový Mockup"
                    onError={() => console.error("Iframe failed to load")}
                />
            </main>
        </div>
    );
};
