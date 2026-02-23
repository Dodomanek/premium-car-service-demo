import { collection, getDocs, addDoc, updateDoc, doc, deleteDoc, query, orderBy, Timestamp, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { logAction } from './auditService';

export interface SaleRecord {
    id?: string;
    item: string;
    brand: string;
    model: string;
    conditionNote: string;
    supplier: string;
    exchangeRatePLN: number;
    seller: string;
    date: string;
    purchasePricePLN: number;
    purchasePriceCZK: number;
    salePriceCZK: number;
    profitCZK: number;
    driver: string;
    deliveryCity: string;
    destinationCity: string;
    customerName: string;
    deliveryAddress: string;
    primaryPhone: string;
    backupPhone: string;
    deliveryStatus?: 'pending' | 'in_progress' | 'delivered';
    createdAt?: any;
}

export interface DeliveryRecord {
    id?: string;
    saleId?: string;
    driver: string;
    item: string;
    customerName: string;
    deliveryCity: string;
    address: string;
    phone: string;
    status: 'pending' | 'in_progress' | 'delivered';
    date: string;
}

export interface ComplaintRecord {
    id?: string;
    date: string;
    item: string;
    brand: string;
    model: string;
    year: string;
    noteType: string;
    companyNote2: string;
    customerName: string;
    status: 'open' | 'resolved' | 'rejected';
}

const SALES_COLLECTION = 'sales';
const DELIVERIES_COLLECTION = 'deliveries';
const COMPLAINTS_COLLECTION = 'complaints';

// Sales Functions
export const getSales = async (): Promise<SaleRecord[]> => {
    try {
        const q = query(collection(db, SALES_COLLECTION), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const sales: SaleRecord[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            sales.push({
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate?.() || new Date(data.createdAt)
            } as SaleRecord);
        });
        return sales;
    } catch (error) {
        console.error("Error getting sales:", error);
        throw error;
    }
};

export const addSale = async (sale: Omit<SaleRecord, 'id'>): Promise<string> => {
    try {
        const finalData = {
            ...sale,
            createdAt: Timestamp.now()
        };
        const docRef = await addDoc(collection(db, SALES_COLLECTION), finalData);

        // Auto-create delivery record
        if (sale.driver) {
            await addDoc(collection(db, DELIVERIES_COLLECTION), {
                saleId: docRef.id,
                driver: sale.driver,
                item: sale.item,
                customerName: sale.customerName,
                deliveryCity: sale.deliveryCity,
                address: sale.deliveryAddress,
                phone: sale.primaryPhone,
                status: sale.deliveryStatus || 'pending',
                date: sale.date
            });
        }
        await logAction({
            targetId: docRef.id,
            targetType: 'sale',
            action: 'create',
            changes: { item: sale.item, customer: sale.customerName }
        });

        return docRef.id;
    } catch (error) {
        console.error("Error adding sale:", error);
        throw error;
    }
};

export const bulkAddSales = async (sales: Omit<SaleRecord, 'id'>[]): Promise<void> => {
    try {
        const promises = sales.map(sale => addSale(sale));
        await Promise.all(promises);
    } catch (error) {
        console.error("Error bulk adding sales:", error);
        throw error;
    }
};

// Deliveries Functions
export const getDeliveries = async (): Promise<DeliveryRecord[]> => {
    try {
        const querySnapshot = await getDocs(collection(db, DELIVERIES_COLLECTION));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DeliveryRecord));
    } catch (error) {
        console.error("Error getting deliveries:", error);
        return [];
    }
};

// Complaints Functions
export const getComplaints = async (): Promise<ComplaintRecord[]> => {
    try {
        const querySnapshot = await getDocs(collection(db, COMPLAINTS_COLLECTION));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ComplaintRecord));
    } catch (error) {
        console.error("Error getting complaints:", error);
        return [];
    }
};

export const updateSale = async (id: string, sale: Partial<SaleRecord>): Promise<void> => {
    try {
        const docRef = doc(db, SALES_COLLECTION, id);
        await updateDoc(docRef, sale);

        // Sync delivery record
        const deliveryQuery = query(collection(db, DELIVERIES_COLLECTION), where('saleId', '==', id));
        const deliverySnapshot = await getDocs(deliveryQuery);

        if (!deliverySnapshot.empty) {
            const deliveryDoc = deliverySnapshot.docs[0];
            const deliveryRef = doc(db, DELIVERIES_COLLECTION, deliveryDoc.id);
            await updateDoc(deliveryRef, {
                driver: sale.driver ?? deliveryDoc.data().driver,
                item: sale.item ?? deliveryDoc.data().item,
                customerName: sale.customerName ?? deliveryDoc.data().customerName,
                deliveryCity: sale.deliveryCity ?? deliveryDoc.data().deliveryCity,
                address: sale.deliveryAddress ?? deliveryDoc.data().address,
                phone: sale.primaryPhone ?? deliveryDoc.data().phone,
                date: sale.date ?? deliveryDoc.data().date,
                status: sale.deliveryStatus ?? deliveryDoc.data().status
            });
        } else if (sale.driver) {
            // Create if it didn't exist but now has a driver
            const currentSale = (await getDocs(query(collection(db, SALES_COLLECTION), where('__name__', '==', id)))).docs[0]?.data();
            if (currentSale) {
                await addDoc(collection(db, DELIVERIES_COLLECTION), {
                    saleId: id,
                    driver: sale.driver,
                    item: sale.item || currentSale.item,
                    customerName: sale.customerName || currentSale.customerName,
                    deliveryCity: sale.deliveryCity || currentSale.deliveryCity,
                    address: sale.deliveryAddress || currentSale.deliveryAddress,
                    phone: sale.primaryPhone || currentSale.primaryPhone,
                    status: 'pending',
                    date: sale.date || currentSale.date
                });
            }
        }
        await logAction({
            targetId: id,
            targetType: 'sale',
            action: 'update',
            changes: sale
        });
    } catch (error) {
        console.error("Error updating sale:", error);
        throw error;
    }
};

export const deleteSale = async (id: string): Promise<void> => {
    try {
        const docRef = doc(db, SALES_COLLECTION, id);
        await deleteDoc(docRef);

        // Delete associated delivery
        const deliveryQuery = query(collection(db, DELIVERIES_COLLECTION), where('saleId', '==', id));
        const deliverySnapshot = await getDocs(deliveryQuery);
        for (const d of deliverySnapshot.docs) {
            await deleteDoc(doc(db, DELIVERIES_COLLECTION, d.id));
        }
        await logAction({
            targetId: id,
            targetType: 'sale',
            action: 'delete'
        });
    } catch (error) {
        console.error("Error deleting sale:", error);
        throw error;
    }
};

export const deleteAllSales = async (): Promise<void> => {
    try {
        const salesSnapshot = await getDocs(collection(db, SALES_COLLECTION));
        const deliveriesSnapshot = await getDocs(collection(db, DELIVERIES_COLLECTION));

        const deletePromises = [
            ...salesSnapshot.docs.map(d => deleteDoc(doc(db, SALES_COLLECTION, d.id))),
            ...deliveriesSnapshot.docs.map(d => deleteDoc(doc(db, DELIVERIES_COLLECTION, d.id)))
        ];

        await Promise.all(deletePromises);
        await logAction({
            targetId: 'all',
            targetType: 'sale',
            action: 'delete',
            changes: { count: deletePromises.length }
        });
    } catch (error) {
        console.error("Error deleting all sales:", error);
        throw error;
    }
};
