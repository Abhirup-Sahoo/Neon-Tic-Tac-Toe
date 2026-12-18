import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useAppStore } from '../store/useAppStore';
import { auth, loginWithGoogle, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firebaseErrors';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp, getDocs, query, collection, where, orderBy, limit, runTransaction, deleteDoc } from 'firebase/firestore';
import { useGameStore } from '../store/useGameStore';
import { cn } from '../lib/utils';
import { audioManager } from '../lib/audioManager';

// Reuse loading animations
const DrawX = ({ className }: { className?: string }) => (
  <motion.svg viewBox="0 0 100 100" className={cn("w-full h-full p-2", className)}>
    <motion.path
      d="M 25 25 L 75 75"
      stroke="currentColor"
      strokeWidth="12"
      strokeLinecap="round"
      fill="transparent"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    />
    <motion.path
      d="M 75 25 L 25 75"
      stroke="currentColor"
      strokeWidth="12"
      strokeLinecap="round"
      fill="transparent"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, ease: "easeOut", delay: 0.15 }}
    />
  </motion.svg>
);

const DrawO = ({ className }: { className?: string }) => (
  <motion.svg viewBox="0 0 100 100" className={cn("w-full h-full p-2", className)}>
    <motion.circle
      cx="50"
      cy="50"
      r="30"
      stroke="currentColor"
      strokeWidth="12"
      strokeLinecap="round"
      fill="transparent"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    />
  </motion.svg>
);

export const Matchmaking = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAppStore();
  const { initGame, setRoom } = useGameStore();
  
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [matchStatus, setMatchStatus] = useState<'searching' | 'matched'>('searching');
  const [opponent, setOpponent] = useState<any>(null);
  const [countdown, setCountdown] = useState(3);
  const [searchText, setSearchText] = useState("Searching for players...");
  
  const timeoutRef = useRef<any>(null);
  const activeMatchmaking = useRef<boolean>(false);

  useEffect(() => {
    audioManager.playBgm('bgm_loading');
    return () => audioManager.stopBgm();
  }, []);

  useEffect(() => {
    if (matchStatus === 'searching' && user) {
      audioManager.playSfx('sfx_radar'); // Start radar sound
    } else {
      audioManager.stopSfx('sfx_radar');
    }
  }, [matchStatus, user]);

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

  const [loginError, setLoginError] = useState('');

  const handleLogin = async () => {
    setLoadingLogin(true);
    setLoginError('');
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error("Auth Error:", err);
      setLoginError(err.message || 'Failed to sign in. Please try again.');
    }
    setLoadingLogin(false);
  };

  useEffect(() => {
    if (!user) return;
    
    let unsubscribeSnap: any = null;
    let isMounted = true;
    activeMatchmaking.current = true;
    
    const myRef = doc(db, 'matchmaking', user.uid);
    
    const joinQueue = async () => {
      await setDoc(myRef, {
        uid: user.uid,
        displayName: user.displayName,
        stats: user.stats,
        status: 'searching',
        joinedAt: serverTimestamp(),
        roomId: null,
        opponent: null,
        role: null
      }).catch(e => handleFirestoreError(e, OperationType.WRITE, `matchmaking/${user.uid}`));

      unsubscribeSnap = onSnapshot(myRef, (snap) => {
        if (!isMounted) return;
        const data = snap.data();
        if (data?.status === 'matched' && data.roomId) {
           activeMatchmaking.current = false;
           setMatchStatus('matched');
           setOpponent(data.opponent);
           audioManager.playSfx('sfx_match_found');
           audioManager.stopSfx('sfx_radar');
           
           initGame('online', 3);
           setRoom(data.roomId, data.role);
           
           // Start countdown
           let c = 3;
           const int = setInterval(() => {
             c--;
             setCountdown(c);
             if (c > 0) {
               audioManager.playSfx('sfx_countdown');
             }
             if (c <= 0) {
               audioManager.playSfx('sfx_go');
               clearInterval(int);
               navigate('/game');
             }
           }, 1000);
        }
      }, (e) => handleFirestoreError(e, OperationType.GET, `matchmaking/${user.uid}`));
      
      findOpponent();
    };

    const findOpponent = async () => {
      if (!isMounted || !activeMatchmaking.current) return;
      
      try {
        const q = query(collection(db, 'matchmaking'), where('status', '==', 'searching'), orderBy('joinedAt'), limit(10));
        const snaps = await getDocs(q);
        const opponents = snaps.docs.filter(d => d.id !== user.uid);
        
        if (opponents.length > 0) {
          const opp = opponents[0];
          
          await runTransaction(db, async (transaction) => {
            const oppRef = doc(db, 'matchmaking', opp.id);
            const oppDoc = await transaction.get(oppRef);
            if (!oppDoc.exists() || oppDoc.data().status !== 'searching') {
              throw new Error('Opponent unavailable');
            }
            
            const myDoc = await transaction.get(myRef);
            if (!myDoc.exists() || myDoc.data().status !== 'searching') {
               throw new Error('I am no longer searching');
            }

            const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
            const roomRef = doc(db, 'rooms', roomId);
            
            transaction.set(roomRef, {
              roomId,
              hostId: user.uid,
              guestId: opp.id,
              status: 'playing',
              boardSize: 3,
              gameState: {
                board: Array(9).fill(null),
                xIsNext: true,
                winner: null,
                winningLine: null
              },
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });

            transaction.update(oppRef, {
              status: 'matched',
              roomId,
              role: 'O',
              opponent: { uid: user.uid, displayName: user.displayName, stats: user.stats }
            });

            transaction.update(myRef, {
              status: 'matched',
              roomId,
              role: 'X',
              opponent: { uid: oppDoc.data().uid, displayName: oppDoc.data().displayName, stats: oppDoc.data().stats }
            });
          }).catch(e => {
            if (e.message !== 'Opponent unavailable' && e.message !== 'I am no longer searching') {
               handleFirestoreError(e, OperationType.WRITE, `matchmaking`);
            }
            throw e;
          });
          // Transaction success, onSnapshot will handle the rest
        } else {
          // No opponents, wait and retry
          if (activeMatchmaking.current) {
            timeoutRef.current = setTimeout(findOpponent, 3000);
          }
        }
      } catch {
        // Transaction failed (someone else grabbed them or they cancelled)
        if (activeMatchmaking.current) {
          timeoutRef.current = setTimeout(findOpponent, 1500);
        }
      }
    };
    
    joinQueue();

    // Text rotation
    const textInt = setInterval(() => {
       const texts = ["Searching for players...", "Finding the best opponent...", "Checking connection...", "Almost ready..."];
       setSearchText(prev => {
         const idx = texts.indexOf(prev);
         return texts[(idx + 1) % texts.length];
       });
    }, 3000);

    return () => {
      isMounted = false;
      activeMatchmaking.current = false;
      if (unsubscribeSnap) unsubscribeSnap();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      clearInterval(textInt);
      // Clean up queue doc if still searching
      if (user) {
        getDoc(myRef).then(d => {
          if (d.exists() && d.data().status === 'searching') {
            deleteDoc(myRef);
          }
        });
      }
    };
  }, [user, navigate, initGame, setRoom]);

  const handleCancel = () => {
    activeMatchmaking.current = false;
    navigate('/');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full"
    >
      {!user ? (
        <Card className="w-full text-center space-y-6 py-12">
          <h2 className="text-2xl font-bold">Sign In Required</h2>
          <p className="text-gray-400">Please sign in to play online matchmaking.</p>
          {loginError && <p className="text-red-400 text-sm font-medium">{loginError}</p>}
          <Button variant="primary" size="lg" onClick={handleLogin} disabled={loadingLogin} className="w-full">
            {loadingLogin ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : 'Sign in with Google'}
          </Button>
          <Button variant="ghost" onClick={() => navigate('/')}>Cancel</Button>
        </Card>
      ) : matchStatus === 'searching' ? (
        <div className="w-full flex flex-col items-center space-y-8">
          <motion.h2 
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            className="text-3xl font-bold text-center tracking-tight"
          >
            Matchmaking
          </motion.h2>

          <div className="relative w-48 h-48">
            <motion.div 
              animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border-t-2 border-r-2 border-blue-500/50"
            />
            <motion.div 
              animate={{ rotate: -360 }} transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              className="absolute inset-4 rounded-full border-b-2 border-l-2 border-purple-500/50"
            />
            
            <div className="absolute inset-0 flex items-center justify-center space-x-2">
               <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }}>
                 <DrawX className="w-12 h-12 text-blue-400" />
               </motion.div>
               <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity, delay: 1 }}>
                 <DrawO className="w-12 h-12 text-pink-400" />
               </motion.div>
            </div>
          </div>
          
          <AnimatePresence mode="wait">
            <motion.p
              key={searchText}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-lg font-medium text-gray-400"
            >
              {searchText}
            </motion.p>
          </AnimatePresence>

          <Button variant="outline" size="lg" onClick={handleCancel} className="w-full max-w-xs mt-8">
            Cancel
          </Button>
        </div>
      ) : (
        <div className="w-full flex flex-col items-center space-y-12">
          <motion.h2 
            initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="text-4xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 drop-shadow-lg"
          >
            MATCH FOUND!
          </motion.h2>

          <div className="flex items-center justify-center w-full space-x-4 md:space-x-8">
            {/* Player Card */}
            <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="flex flex-col items-center bg-white/5 p-4 rounded-2xl border border-white/10 shadow-lg w-32 md:w-40">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-3xl font-bold mb-3 shadow-[0_0_20px_rgba(59,130,246,0.5)]">
                {user.displayName?.charAt(0).toUpperCase()}
              </div>
              <h3 className="font-bold text-lg text-center truncate w-full">{user.displayName}</h3>
              <p className="text-gray-400 text-sm">Level {user.stats?.level || 1}</p>
              <p className="text-xs text-blue-300 mt-1">
                Win Rate: {user.stats?.wins ? Math.round((user.stats.wins / (user.stats.wins + (user.stats.losses || 0))) * 100) : 0}%
              </p>
            </motion.div>

            <div className="text-2xl font-bold text-gray-500 italic px-2">VS</div>

            {/* Opponent Card */}
            <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="flex flex-col items-center bg-white/5 p-4 rounded-2xl border border-white/10 shadow-lg w-32 md:w-40">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-pink-500 to-purple-700 rounded-full flex items-center justify-center text-3xl font-bold mb-3 shadow-[0_0_20px_rgba(236,72,153,0.5)]">
                {opponent?.displayName?.charAt(0).toUpperCase() || '?'}
              </div>
              <h3 className="font-bold text-lg text-center truncate w-full">{opponent?.displayName || 'Opponent'}</h3>
              <p className="text-gray-400 text-sm">Level {opponent?.stats?.level || 1}</p>
              <p className="text-xs text-pink-300 mt-1">
                Win Rate: {opponent?.stats?.wins ? Math.round((opponent.stats.wins / (opponent.stats.wins + (opponent.stats.losses || 0))) * 100) : 0}%
              </p>
            </motion.div>
          </div>
          
          <motion.div 
             key={countdown}
             initial={{ scale: 1.5, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             exit={{ scale: 0.5, opacity: 0 }}
             className="text-6xl font-bold mt-8 drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]"
          >
            {countdown > 0 ? countdown : "GO!"}
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};
