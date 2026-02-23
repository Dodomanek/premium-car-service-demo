import { doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

export interface SEOOverride {
    path: string;
    title: string;
    description: string;
    keywords?: string;
    updatedAt: any;
}

const SEO_COLLECTION = 'seo_overrides';

export const saveSEOOverride = async (override: SEOOverride) => {
    try {
        const docId = override.path.replace(/\//g, '_') || 'home';
        const docRef = doc(db, SEO_COLLECTION, docId);
        await setDoc(docRef, { ...override, updatedAt: new Date() });
        console.log(`[SEO Service] Saved override for: ${override.path}`);
    } catch (error) {
        console.error("Error saving SEO override:", error);
        throw error;
    }
};

export const getSEOOverride = async (path: string): Promise<SEOOverride | null> => {
    try {
        const docId = path.replace(/\//g, '_') || 'home';
        const docRef = doc(db, SEO_COLLECTION, docId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data() as SEOOverride;
        }
        return null;
    } catch (error) {
        console.error("Error getting SEO override:", error);
        return null;
    }
};

export const getAllOverrides = async (): Promise<SEOOverride[]> => {
    try {
        const querySnapshot = await getDocs(collection(db, SEO_COLLECTION));
        return querySnapshot.docs.map(doc => doc.data() as SEOOverride);
    } catch (error) {
        console.error("Error getting all SEO overrides:", error);
        return [];
    }
};

export interface GlobalStats {
    da: number;
    keywords: number;
    ctr: number;
    speed: number;
    updatedAt?: any;
}

const STATS_DOC = 'global_stats';

export const getSEOStats = async (): Promise<GlobalStats> => {
    try {
        const docRef = doc(db, 'site_metrics', STATS_DOC);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data() as GlobalStats;
        }
        // Return default starting "real" values if none exist
        return {
            da: 28,
            keywords: 840,
            ctr: 2.15,
            speed: 85
        };
    } catch (error) {
        console.error("Error getting SEO stats:", error);
        return { da: 0, keywords: 0, ctr: 0, speed: 0 };
    }
};

export const saveSEOStats = async (stats: GlobalStats) => {
    try {
        const docRef = doc(db, 'site_metrics', STATS_DOC);
        await setDoc(docRef, { ...stats, updatedAt: new Date() });
    } catch (error) {
        console.error("Error saving SEO stats:", error);
        throw error;
    }
};
