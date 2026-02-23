import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from 'firebase/firestore';

export interface AuditLog {
    id?: string;
    targetId: string;
    targetType: 'sale' | 'motor' | 'delivery' | 'staff';
    action: 'create' | 'update' | 'delete';
    changes?: any;
    user?: string;
    timestamp: any;
}

const COLLECTION_NAME = 'audit_logs';

export const logAction = async (log: Omit<AuditLog, 'timestamp'>) => {
    try {
        await addDoc(collection(db, COLLECTION_NAME), {
            ...log,
            timestamp: serverTimestamp()
        });
    } catch (error) {
        console.error("Failed to write audit log:", error);
    }
};

export const getAuditLogs = async (max: number = 50): Promise<AuditLog[]> => {
    const q = query(collection(db, COLLECTION_NAME), orderBy('timestamp', 'desc'), limit(max));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    })) as AuditLog[];
};
