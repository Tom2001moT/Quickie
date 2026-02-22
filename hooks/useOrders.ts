import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { firestore as db } from '../services/firebase';
import { Order, UserRole } from '../types';

export const useOrders = (userId: string | undefined, role: UserRole | string | undefined | null) => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId || !role) return;

        const ordersRef = collection(db, 'orders');
        let q;

        switch (role) {
            case 'CUSTOMER':
            case 'customer':
                q = query(ordersRef, where('customerId', '==', userId));
                break;
            case 'VENDOR':
            case 'vendor':
                q = query(ordersRef, where('vendorId', '==', userId));
                break;
            case 'ADMIN':
            case 'admin':
                q = query(ordersRef);
                break;
            default:
                return;
        }

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const ordersData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Order[];

            // Sort in memory to avoid requiring complex composite indexes in Firestore
            ordersData.sort((a, b) => b.createdAt - a.createdAt);

            setOrders(ordersData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching orders:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [userId, role]);

    return { orders, loading };
};
