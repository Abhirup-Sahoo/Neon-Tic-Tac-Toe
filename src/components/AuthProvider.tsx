import React, { useEffect } from 'react';
import { onAuthStateChanged, getRedirectResult } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firebaseErrors';
import { useAppStore } from '../store/useAppStore';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setUser } = useAppStore();

  useEffect(() => {
    const handleUserAuth = async (firebaseUser: any) => {
      try {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data();
          setUser({
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || userData.displayName || 'Player',
            stats: userData.stats || { wins: 0, losses: 0, draws: 0, xp: 0, level: 1 }
          });
        } else {
          const newUser = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'Player',
            email: firebaseUser.email,
            stats: { wins: 0, losses: 0, draws: 0, xp: 0, level: 1 },
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          };
          await setDoc(userRef, newUser);
          setUser({
            uid: newUser.uid,
            displayName: newUser.displayName,
            stats: newUser.stats
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
      }
    };

    // Check for redirect result in case of mobile login
    getRedirectResult(auth).then(async (result) => {
      if (result?.user) {
        await handleUserAuth(result.user);
      }
    }).catch(error => {
      console.error("Redirect auth error:", error);
    });

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        await handleUserAuth(firebaseUser);
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, [setUser]);

  return <>{children}</>;
};
