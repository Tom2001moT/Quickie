import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { firestore as db } from '../services/firebase';
import { Product } from '../types';

export const useProducts = (filterType: 'vendor' | 'shop', filterId: string) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!filterId) return;

        let q;
        const productsRef = collection(db, 'products');

        if (filterType === 'vendor') {
            // Vendor Panel: Fetch ALL products belonging to this vendor
            q = query(productsRef, where('vendorId', '==', filterId));
        } else if (filterType === 'shop') {
            // Customer View: Fetch only AVAILABLE products for a specific shop
            q = query(productsRef, where('shopId', '==', filterId), where('isAvailable', '==', true));
        } else {
            return;
        }


        const unsubscribe = onSnapshot(q, (snapshot) => {
            const productsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Product[];
            setProducts(productsData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching products:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [filterType, filterId]);

    return { products, loading };
};
