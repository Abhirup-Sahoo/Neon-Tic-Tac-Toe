import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Users, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useAppStore } from '../store/useAppStore';
import { auth, loginWithGoogle, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firebaseErrors';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useGameStore } from '../store/useGameStore';

export const MultiplayerLobby = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAppStore();
  const { initGame, setRoom } = useGameStore();
  const [loading, setLoading] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        
        let stats = { wins: 0, losses: 0, draws: 0, xp: 0, level: 1 };
        if (userSnap.exists()) {
          stats = userSnap.data().stats;
        } else {
          await setDoc(userRef, {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName,
            stats,
            createdAt: serverTimestamp(),
            lastLogin: serverTimestamp()
          });
        }
        
        setUser({
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName,
          stats
        });
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, [setUser]);

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error("Auth Error:", err);
      setError(err.message || 'Failed to sign in. Please try again.');
    }
    setLoading(false);
  };

  const createRoom = async () => {
    if (!user) return;
    setLoading(true);
    
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const roomRef = doc(db, 'rooms', roomId);
    
    await setDoc(roomRef, {
      roomId,
      hostId: user.uid,
      status: 'waiting',
      boardSize: 3,
      gameState: {
        board: Array(9).fill(null),
        xIsNext: true,
        winner: null,
        winningLine: null
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }).catch(e => {
      handleFirestoreError(e, OperationType.WRITE, `rooms/${roomId}`);
      throw e;
    });

    initGame('online', 3);
    setRoom(roomId, 'X');
    navigate('/game');
    setLoading(false);
  };

  const joinRoom = async () => {
    if (!user || !joinCode) return;
    
    // Input validation
    const code = joinCode.trim().toUpperCase();
    if (code.length < 5 || code.length > 8 || !/^[A-Z0-9]+$/.test(code)) {
      setError('Invalid room code format.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const roomRef = doc(db, 'rooms', code);
      const roomSnap = await getDoc(roomRef);

      if (roomSnap.exists()) {
        const roomData = roomSnap.data();
        if (roomData.status === 'waiting') {
          await updateDoc(roomRef, {
            guestId: user.uid,
            status: 'playing',
            updatedAt: serverTimestamp()
          });
          
          initGame('online', roomData.boardSize);
          setRoom(roomData.roomId, 'O');
          navigate('/game');
        } else {
          setError('Room is already full or in progress.');
        }
      } else {
        setError('Room not found.');
      }
    } catch (e: any) {
      handleFirestoreError(e, OperationType.GET, `rooms/${code}`);
      setError('Failed to join room. Please check the code and try again.');
    }
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full"
    >
      <Button variant="ghost" className="self-start mb-8 -ml-4" onClick={() => navigate('/')}>
        <ArrowLeft className="mr-2 h-5 w-5" /> Back
      </Button>

      <h1 className="text-4xl font-bold mb-8 tracking-tight">Multiplayer</h1>

      {!user ? (
        <Card className="w-full text-center space-y-6 py-12">
          <Users className="mx-auto h-16 w-16 text-blue-500 mb-4" />
          <h2 className="text-2xl font-bold">Sign In Required</h2>
          <p className="text-gray-400">Please sign in to play online.</p>
          {error && <p className="text-red-400 text-sm font-medium">{error}</p>}
          <Button variant="primary" size="lg" onClick={handleLogin} disabled={loading} className="w-full">
            {loading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : 'Sign in with Google'}
          </Button>
        </Card>
      ) : (
        <div className="w-full space-y-6">
          <Card className="p-8">
            <h2 className="text-2xl font-bold mb-6 text-center">Create Game</h2>
            <Button variant="primary" size="lg" className="w-full" onClick={createRoom} disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Plus className="mr-2 h-5 w-5" /> Create Private Room</>}
            </Button>
          </Card>

          <Card className="p-8">
            <h2 className="text-2xl font-bold mb-6 text-center">Join Game</h2>
            <div className="flex space-x-3">
              <input 
                type="text" 
                placeholder="Enter Room Code" 
                value={joinCode}
                onChange={e => setJoinCode(e.target.value)}
                className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 text-lg font-medium text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={6}
              />
              <Button variant="primary" size="lg" onClick={joinRoom} disabled={loading || !joinCode}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Join'}
              </Button>
            </div>
            {error && <p className="text-red-400 mt-4 text-center text-sm">{error}</p>}
          </Card>
        </div>
      )}
    </motion.div>
  );
};
