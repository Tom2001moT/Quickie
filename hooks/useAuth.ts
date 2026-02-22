import { useState, useEffect } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, firestore as db } from '../services/firebase';
import { UserRole } from '../types';

interface AuthStatus {
    user: FirebaseUser | null;
    role: UserRole | 'customer' | null;
    loading: boolean;
}

export const useAuth = (): AuthStatus => {
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [role, setRole] = useState<UserRole | 'customer' | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                // Fetch custom role from Firestore
                const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                if (userDoc.exists()) {
                    setRole(userDoc.data().role as UserRole);
                } else {
                    setRole('customer'); // Default fallback
                }
            } else {
                setUser(null);
                setRole(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    return { user, role, loading };
};
