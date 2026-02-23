import { db } from '../config/firebase';
import { serverTimestamp, increment, doc, setDoc } from 'firebase/firestore';

export const trackSearch = async (searchTerm: string) => {
    if (!searchTerm || searchTerm.length < 3) return;

    try {
        const id = searchTerm.toLowerCase().trim();
        const searchDocRef = doc(db, 'analytics', 'searches', 'items', id);

        await setDoc(searchDocRef, {
            term: searchTerm,
            count: increment(1),
            lastSearched: serverTimestamp()
        }, { merge: true });
    } catch (error) {
        console.error('Error tracking search:', error);
    }
};

export const trackVisit = async (page: string) => {
    try {
        const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        const visitDocRef = doc(db, 'analytics', 'visits', 'daily', date);

        // Get referrer info
        const referrer = document.referrer;
        let source = 'Přímá návštěva';
        if (referrer.includes('google.')) source = 'Google';
        else if (referrer.includes('seznam.')) source = 'Seznam';
        else if (referrer.includes('facebook.')) source = 'Facebook';
        else if (referrer.includes('bing.')) source = 'Bing';
        else if (referrer) {
            try {
                source = new URL(referrer).hostname;
            } catch {
                source = 'Ostatní';
            }
        }

        await setDoc(visitDocRef, {
            date: date,
            count: increment(1),
            lastVisit: serverTimestamp(),
            [`pages.${page.replace(/\//g, '_')}`]: increment(1),
            [`sources.${source.replace(/\./g, '_')}`]: increment(1)
        }, { merge: true });

        // Update global sources count
        const sourceDocRef = doc(db, 'analytics', 'sources', 'items', source.replace(/\./g, '_'));
        await setDoc(sourceDocRef, {
            name: source,
            count: increment(1),
            lastActive: serverTimestamp()
        }, { merge: true });

    } catch (error) {
        console.error('Error tracking visit:', error);
    }
};
