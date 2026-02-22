import React, { createContext, useContext } from 'react';
import { User, UserRole } from '../types';
import { DataService } from '../services/dataService';
import { auth } from '../services/firebase';
import { useAuth as useFirebaseAuth } from '../hooks/useAuth';

interface AuthContextType {
  user: User | null;
  login: (uid: string, email: string, role: UserRole, displayName?: string, photoURL?: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => Promise<void>;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isVendor: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Use the newly created custom hook to listen to Firebase Auth
  const { user: firebaseUser, role, loading: fbLoading } = useFirebaseAuth();

  // We still need the full 'User' profile from the database, not just the Firebase Auth user object
  const [userProfile, setUserProfile] = React.useState<User | null>(null);
  const [loadingProfile, setLoadingProfile] = React.useState(true);

  React.useEffect(() => {
    const fetchProfile = async () => {
      if (firebaseUser) {
        // Find existing profile in local storage or fetch it if needed.
        // Wait, dataService.login() creates and caches it. Let's just grab the cache or wait for login.
        const currentLocal = DataService.getCurrentUser();
        if (currentLocal && currentLocal.id === firebaseUser.uid) {
          setUserProfile(currentLocal);
        } else {
          // Need to fetch from firestore if they reloaded page
          try {
            const u = await DataService.getUserById(firebaseUser.uid);
            if (u) {
              setUserProfile(u);
              localStorage.setItem('ftc_current_user', JSON.stringify(u));
            } else {
              // Edge case: Firebase Auth exists but Database user somehow doesn't. 
              // Usually handled by DataService.login(), but we clear it to be safe.
              localStorage.removeItem('ftc_current_user');
            }
          } catch (e) {
            console.warn("Failed to fetch user profile on reload:", e);
          }
        }
      } else {
        setUserProfile(null);
      }
      setLoadingProfile(false);
    };

    fetchProfile();
  }, [firebaseUser]);


  const login = async (uid: string, email: string, role: UserRole, displayName?: string, photoURL?: string) => {
    const loggedUser = await DataService.login(uid, email, role, displayName, photoURL);
    setUserProfile(loggedUser);
  };

  const logout = () => {
    DataService.logout();
    auth.signOut().catch(() => { }); // Also sign out from Firebase
    setUserProfile(null);
  };

  const updateUser = async (updatedUser: User) => {
    await DataService.updateUserProfile(updatedUser);
    setUserProfile(updatedUser);
  };

  return (
    <AuthContext.Provider value={{
      user: userProfile,
      login,
      logout,
      updateUser,
      isAuthenticated: !!firebaseUser || !!userProfile,
      isAdmin: userProfile?.role === UserRole.ADMIN || role === 'ADMIN',
      isVendor: userProfile?.role === UserRole.VENDOR || role === 'VENDOR',
      isLoading: fbLoading || loadingProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};