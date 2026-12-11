import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  OperationType,
  handleFirestoreError,
  clampStr,
  clampStrList,
} from '../firebase';
import { AuthUser } from '../types';

interface ProfileUpdateInput {
  fullName?: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  phone?: string;
  preferredLanguage?: string;
  abhaId?: string;
  allergies?: string[];
  chronicConditions?: string[];
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  loading: boolean;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: ProfileUpdateInput) => Promise<{ success: boolean; error?: string }>;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mapDocToAuthUser(uid: string, data: Record<string, any>): AuthUser {
  return {
    id: uid,
    email: String(data.email || ''),
    full_name: String(data.fullName || 'HealPulse Patient'),
    role: 'patient',
    age: typeof data.age === 'number' ? data.age : 32,
    gender: String(data.gender || 'Not Specified'),
    blood_group: String(data.bloodGroup || 'O+'),
    phone: String(data.phone || ''),
    preferred_language: String(data.preferredLanguage || 'English'),
    abha_id: String(data.abhaId || ''),
    allergies: Array.isArray(data.allergies) ? data.allergies : [],
    chronic_conditions: Array.isArray(data.chronicConditions) ? data.chronicConditions : [],
    emergency_contact_name: String(data.emergencyContactName || ''),
    emergency_contact_phone: String(data.emergencyContactPhone || ''),
  };
}

function generateAbhaId(uid: string): string {
  const digits = uid.replace(/[^0-9]/g, '').padEnd(12, '483210924810').slice(0, 12);
  return `91-${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8, 12)}`;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const ensureUserProfile = useCallback(async (fbUser: FirebaseUser) => {
    const userPath = `users/${fbUser.uid}`;
    const userRef = doc(db, 'users', fbUser.uid);

    let snap;
    try {
      snap = await getDoc(userRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }

    if (snap && snap.exists()) {
      setUser(mapDocToAuthUser(fbUser.uid, snap.data()));
      return;
    }

    const initialProfile = {
      uid: fbUser.uid,
      email: clampStr(fbUser.email, 150, 'patient@healpulse.app'),
      fullName: clampStr(fbUser.displayName, 100, 'HealPulse Patient'),
      role: 'patient' as const,
      age: 32,
      gender: 'Not Specified',
      bloodGroup: 'O+',
      phone: clampStr(fbUser.phoneNumber, 30, '+91 98765 43210'),
      preferredLanguage: 'English',
      abhaId: generateAbhaId(fbUser.uid),
      allergies: [] as string[],
      chronicConditions: [] as string[],
      emergencyContactName: 'Primary Contact',
      emergencyContactPhone: '+91 98765 00000',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(userRef, initialProfile);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }

    // Seed initial medication reminders once upon profile creation
    const pillDefaults = [
      { id: 'pill_1', medicine: 'Amoxicillin 500mg', dosage: '1 tablet after food', scheduledTime: '08:00 AM', status: 'taken' },
      { id: 'pill_2', medicine: 'Paracetamol 500mg', dosage: '1 tablet for mild fever', scheduledTime: '02:00 PM', status: 'pending' },
      { id: 'pill_3', medicine: 'Cetirizine 10mg', dosage: '1 tablet before sleep', scheduledTime: '09:00 PM', status: 'upcoming' },
    ];

    try {
      const batch = writeBatch(db);
      for (const p of pillDefaults) {
        const pillRef = doc(db, 'users', fbUser.uid, 'pillReminders', p.id);
        batch.set(pillRef, {
          userId: fbUser.uid,
          medicine: p.medicine,
          dosage: p.dosage,
          scheduledTime: p.scheduledTime,
          status: p.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${fbUser.uid}/pillReminders`);
    }

    setUser(mapDocToAuthUser(fbUser.uid, initialProfile));
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser && fbUser.emailVerified) {
        try {
          await ensureUserProfile(fbUser);
        } catch (err) {
          console.error('Failed to load Firestore user profile:', err);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setAuthReady(true);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [ensureUserProfile]);

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await ensureUserProfile(result.user);
      }
      setIsAuthModalOpen(false);
      return { success: true };
    } catch (err: any) {
      console.error('Google Sign-In error:', err);
      return {
        success: false,
        error: err?.message || 'Google sign-in was cancelled or failed.',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
    }
  };

  const updateProfile = async (formData: ProfileUpdateInput) => {
    const currentFbUser = auth.currentUser;
    if (!currentFbUser || !user) {
      return { success: false, error: 'Please sign in first to update your cloud profile.' };
    }

    const userPath = `users/${currentFbUser.uid}`;
    const userRef = doc(db, 'users', currentFbUser.uid);

    const parsedAge =
      typeof formData.age === 'number' && !Number.isNaN(formData.age)
        ? Math.min(150, Math.max(0, Math.round(formData.age)))
        : user.age ?? 32;

    const payload = {
      fullName: clampStr(formData.fullName ?? user.full_name, 100, user.full_name),
      age: parsedAge,
      gender: clampStr(formData.gender ?? user.gender, 32, 'Not Specified'),
      bloodGroup: clampStr(formData.bloodGroup ?? user.blood_group, 10, 'O+'),
      phone: clampStr(formData.phone ?? user.phone, 30, ''),
      preferredLanguage: clampStr(formData.preferredLanguage ?? user.preferred_language, 40, 'English'),
      abhaId: clampStr(formData.abhaId ?? user.abha_id, 40, generateAbhaId(currentFbUser.uid)),
      allergies: clampStrList(formData.allergies ?? user.allergies, 20, 80),
      chronicConditions: clampStrList(formData.chronicConditions ?? user.chronic_conditions, 20, 80),
      emergencyContactName: clampStr(formData.emergencyContactName ?? user.emergency_contact_name, 100, ''),
      emergencyContactPhone: clampStr(formData.emergencyContactPhone ?? user.emergency_contact_phone, 30, ''),
      updatedAt: serverTimestamp(),
    };

    try {
      await updateDoc(userRef, payload);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              full_name: payload.fullName,
              age: payload.age,
              gender: payload.gender,
              blood_group: payload.bloodGroup,
              phone: payload.phone,
              preferred_language: payload.preferredLanguage,
              abha_id: payload.abhaId,
              allergies: payload.allergies,
              chronic_conditions: payload.chronicConditions,
              emergency_contact_name: payload.emergencyContactName,
              emergency_contact_phone: payload.emergencyContactPhone,
            }
          : null
      );
      return { success: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  };

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        authReady,
        loading,
        signInWithGoogle,
        logout,
        updateProfile,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
