'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { initializeUserStats } from '@/services/users.service';

// 1. Define the shape of our Context
type AuthContextType = {
  uid: any;
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
};

// 2. Create the Context with default values
const AuthContext = createContext<AuthContextType>({
  uid: null,
  user: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
});

// 3. Export a custom hook to use it easily
export const useAuth = () => useContext(AuthContext);

// 4. Create the Provider Component
export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Listen for Firebase Auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      setUser(currentUser);

      // Initialize user stats in Firestore when user logs in
      if (currentUser) {
        try {
          console.log('AuthProvider: Initializing user stats for', currentUser.uid);
          await initializeUserStats(currentUser.uid, {
            displayName: currentUser.displayName || undefined,
            photoURL: currentUser.photoURL || undefined,
            email: currentUser.email || undefined,
          });
          console.log('AuthProvider: User stats initialized successfully');
        } catch (error: any) {
          console.error('AuthProvider: Error initializing user stats:', error);
          console.error('AuthProvider: Error code:', error.code);
          console.error('AuthProvider: Error message:', error.message);
          // Don't block the app if stats initialization fails
        }
      }

      setLoading(false); // STOP LOADING when we get user status
    });
    return () => unsubscribe();
  }, []);

  // Login Function
  const login = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error('Login Error:', error);
      // Ignore popup closed by user error
      if (error.code !== 'auth/popup-closed-by-user') {
        // Could add toast notification here if needed
      }
    }
  };

  // Logout Function
  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout Error:', error);
    }
  };

  // 5. Wrap children with the Provider
  return (
    <AuthContext.Provider value={{ uid: user?.uid || null, user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
