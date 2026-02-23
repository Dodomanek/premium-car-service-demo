import { db } from '../config/firebase';
import {
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    query,
    orderBy
} from 'firebase/firestore';

export interface Staff {
    id: string;
    name: string;
    role: 'seller' | 'driver' | 'both';
    createdAt: string;
}

const COLLECTION_NAME = 'personnel';

export const getStaff = async (): Promise<Staff[]> => {
    const q = query(collection(db, COLLECTION_NAME), orderBy('name', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    })) as Staff[];
};

export const addStaff = async (staff: Omit<Staff, 'id'>) => {
    return await addDoc(collection(db, COLLECTION_NAME), staff);
};

export const deleteStaff = async (id: string) => {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
};
