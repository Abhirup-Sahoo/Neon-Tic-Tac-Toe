import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Undo2, Redo2, Pause, Play, Link2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firebaseErrors';
import { Button } from '../components/ui/Button';
import { Board } from '../components/board/Board';
import { useGameStore } from '../store/useGameStore';
import { getAIMove } from '../game/ai';
import { isBoardFull, validateGameState } from '../game/engine';
import { useAppStore } from '../store/useAppStore';
import { audioManager } from '../lib/audioManager';

export const Game = () => {
  const navigate = useNavigate();
  const { user } = useAppStore();
  const { 
    board, boardSize, xIsNext, winner, winningLine, mode, difficulty,
    history, historyStep, isPaused, roomId, onlineRole, 
    makeMove, undo, redo, reset, setPaused, syncState
  } = useGameStore();

  const [aiIsThinking, setAiIsThinking] = useState(false);
  const [opponentConnected, setOpponentConnected] = useState(false);
  const [showCopied, setShowCopied] = useState(false);
  const [roomData, setRoomData] = useState<any>(null);

  const isDraw = !winner && isBoardFull(board);
  const aiPlayer = 'O';

  useEffect(() => {
    audioManager.playBgm('bgm_game');
    return () => audioManager.stopBgm();
  }, []);

  // Multiplayer Listener
  useEffect(() => {
    if (mode === 'online' && roomId) {
      const roomRef = doc(db, 'rooms', roomId);
      const unsubscribe = onSnapshot(roomRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setRoomData(data);
          if (data.status === 'playing') {
            setOpponentConnected(true);
          }
          if (data.gameState) {
            const currentState = useGameStore.getState();
            // Check if this is an opponent's move (their turn just finished)
            // By checking if the incoming state is different from our state
            const isDifferent = JSON.stringify(currentState.board) !== JSON.stringify(data.gameState.board);
            if (isDifferent) {
              const isValid = validateGameState(
                currentState.board, 
                data.gameState.board, 
                currentState.boardSize, 
                currentState.xIsNext, 
                data.gameState.xIsNext, 
                data.gameState.winner, 
                data.gameState.winningLine || null
              );
              if (isValid) {
                syncState(data.gameState.board, data.gameState.xIsNext, data.gameState.winner, data.gameState.winningLine || null);
              } else {
                console.error("Invalid move from server detected. Cheating?");
                // Could disconnect here or show error
                // Just sync the state to what the server says to stay in sync, 
                // but wait, if it's invalid, we should probably ignore it and let it desync
                // Actually, the server is the source of truth in Firebase, but we want to prevent fake win submissions.
                // Let's just ignore the invalid state, effectively disconnecting.
              }
            } else {
              // Same board, just sync for initial loads or same-state updates
              syncState(data.gameState.board, data.gameState.xIsNext, data.gameState.winner, data.gameState.winningLine || null);
            }
          }
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, `rooms/${roomId}`);
      });
      return () => unsubscribe();
    }
  }, [mode, roomId, syncState]);

  // Sync moves to Firestore
  useEffect(() => {
    if (mode === 'online' && roomId && onlineRole === (xIsNext ? 'O' : 'X')) {
      // It means we just made a move (it was our turn, now it's not)
      // Wait, better to sync on EVERY board change if we made the move.
      // But we can just sync if we are the one who moved.
      const syncToDb = async () => {
        try {
          const roomRef = doc(db, 'rooms', roomId);
          await updateDoc(roomRef, {
            gameState: {
              board,
              xIsNext,
              winner,
              winningLine: winningLine || null
            },
            updatedAt: serverTimestamp()
          });
        } catch (e) {
          handleFirestoreError(e, OperationType.UPDATE, `rooms/${roomId}`);
        }
      };
      // Only the person who made the move should sync it to avoid loops
      // We know we made the move if current turn is not ours but we just clicked
      // A simple way is to check if it's NOT our turn currently (meaning we just finished our turn)
      // BUT if we sync state from DB, it will also trigger this effect.
      // To prevent loop: only sync if it's our opponent's turn NOW.
      if (onlineRole === (xIsNext ? 'O' : 'X')) {
        syncToDb();
      }
    }
  }, [board, xIsNext, winner, winningLine, mode, onlineRole, roomId]);

  // Win stats update
  useEffect(() => {
    const updateStats = async () => {
      try {
        if (mode === 'online' && user && winner) {
          if (winner === onlineRole) {
             // update wins
             const userRef = doc(db, 'users', user.uid);
             await updateDoc(userRef, {
               'stats.wins': (user.stats?.wins || 0) + 1,
               'stats.xp': (user.stats?.xp || 0) + 100,
             });
          } else if (winner !== onlineRole) {
             // update losses
             const userRef = doc(db, 'users', user.uid);
             await updateDoc(userRef, {
               'stats.losses': (user.stats?.losses || 0) + 1,
               'stats.xp': (user.stats?.xp || 0) + 10,
             });
          }
        } else if (mode === 'online' && user && isDraw) {
           const userRef = doc(db, 'users', user.uid);
           await updateDoc(userRef, {
             'stats.draws': (user.stats?.draws || 0) + 1,
             'stats.xp': (user.stats?.xp || 0) + 25,
           });
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `users/${user?.uid}`);
      }
    };
    if (winner || isDraw) {
      updateStats();
    }
  }, [winner, isDraw, mode, onlineRole, user]);

  // Win effects
  useEffect(() => {
    if (winner) {
      if (mode === 'online') {
        if (winner === onlineRole) {
          audioManager.playBgm('bgm_victory', 500);
          audioManager.playSfx('sfx_victory');
        } else {
          audioManager.playBgm('bgm_defeat', 500);
        }
      } else {
        if (winner === 'X') {
          audioManager.playBgm('bgm_victory', 500);
          audioManager.playSfx('sfx_victory');
        } else {
          // AI wins or player O wins locally
          audioManager.playBgm('bgm_defeat', 500);
        }
      }
      
      if (winner === 'X') {
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#60A5FA', '#3B82F6'] });
      } else {
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#F472B6', '#EC4899'] });
      }
    } else if (isDraw) {
      audioManager.playBgm('bgm_defeat', 500);
    }
  }, [winner, isDraw, mode, onlineRole]);

  useEffect(() => {
    if (mode === 'ai' && !xIsNext && !winner && !isDraw && !isPaused) {
      setAiIsThinking(true);
      audioManager.playSfx('sfx_ai_thinking');
      const timer = setTimeout(() => {
        const move = getAIMove(board, boardSize, difficulty, aiPlayer);
        if (move !== -1) {
          audioManager.playSfx('sfx_ai_move');
          makeMove(move);
        }
        audioManager.stopSfx('sfx_ai_thinking');
        setAiIsThinking(false);
      }, 600);
      return () => {
        clearTimeout(timer);
        audioManager.stopSfx('sfx_ai_thinking');
      }
    }
  }, [board, xIsNext, winner, isDraw, mode, difficulty, boardSize, isPaused, makeMove]);

  const handleCellClick = (index: number) => {
    if (mode === 'ai' && !xIsNext) return;
    if (mode === 'online' && onlineRole !== (xIsNext ? 'X' : 'O')) return; // Not our turn
    if (mode === 'online' && !opponentConnected) return; // Wait for opponent
    makeMove(index);
  };

  const copyRoomId = () => {
    if (roomId) {
      navigator.clipboard.writeText(roomId);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    }
  };

  const getStatusMessage = () => {
    if (mode === 'online' && !opponentConnected) return "Waiting for opponent...";
    if (winner) return winner === onlineRole ? "You Win!" : mode === 'online' ? "You Lose!" : `${winner} Wins!`;
    if (isDraw) return "It's a Draw!";
    if (mode === 'ai' && aiIsThinking) return "AI is thinking...";
    if (mode === 'online') return onlineRole === (xIsNext ? 'X' : 'O') ? "Your Turn" : "Opponent's Turn";
    return `${xIsNext ? 'X' : 'O'}'s Turn`;
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-between max-w-2xl mx-auto w-full py-4 md:py-8">
      {/* Header */}
      <div className="w-full flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-6 w-6" />
        </Button>
        
        {mode === 'online' && roomId && (
          <Button variant="glass" size="sm" onClick={copyRoomId} className="flex space-x-2 relative">
            <Link2 className="h-4 w-4" /> 
            <span>{roomId}</span>
            <AnimatePresence>
              {showCopied && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute -top-10 bg-white text-black text-xs px-2 py-1 rounded"
                >
                  Copied!
                </motion.div>
              )}
            </AnimatePresence>
          </Button>
        )}

        <div className="flex space-x-2">
          {mode === 'local' && (
            <>
              <Button variant="ghost" size="icon" onClick={undo} disabled={historyStep === 0}>
                <Undo2 className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={redo} disabled={historyStep === history.length - 1}>
                <Redo2 className="h-5 w-5" />
              </Button>
            </>
          )}
          {mode !== 'online' && (
            <>
              <Button variant="ghost" size="icon" onClick={() => setPaused(!isPaused)}>
                {isPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={reset}>
                <RotateCcw className="h-5 w-5" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Status */}
      <div className="h-24 flex flex-col items-center justify-center text-center space-y-2">
        <AnimatePresence mode="wait">
          <motion.h2
            key={getStatusMessage()}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-3xl md:text-5xl font-bold tracking-tight text-white/90 drop-shadow-md"
          >
            {getStatusMessage()}
          </motion.h2>
        </AnimatePresence>
        
        {mode === 'online' && roomData && opponentConnected && (
          <div className="flex items-center space-x-4 text-sm font-medium text-gray-300">
             <div className="flex items-center space-x-2 bg-white/10 px-3 py-1 rounded-full">
               <span className={onlineRole === 'X' ? 'text-blue-400' : 'text-pink-400'}>You: {onlineRole}</span>
             </div>
             <div className="flex items-center space-x-2 bg-white/10 px-3 py-1 rounded-full">
               <span className={onlineRole === 'X' ? 'text-pink-400' : 'text-blue-400'}>
                 Opponent: {onlineRole === 'X' ? 'O' : 'X'}
               </span>
             </div>
          </div>
        )}
      </div>

      {/* Board */}
      <div className="flex-1 flex items-center justify-center w-full my-8">
        <div className="relative">
          <Board
            board={board}
            size={boardSize}
            winningLine={winningLine}
            onCellClick={handleCellClick}
            disabled={!!winner || isDraw || isPaused || aiIsThinking || (mode === 'online' && (!opponentConnected || onlineRole !== (xIsNext ? 'X' : 'O')))}
          />
          
          <AnimatePresence>
            {isPaused && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-10 bg-black/60 backdrop-blur-sm rounded-3xl flex items-center justify-center"
              >
                <div className="text-2xl font-bold text-white tracking-widest uppercase">Paused</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer / Game Over actions */}
      <div className="h-20 flex items-center justify-center w-full">
        <AnimatePresence>
          {(winner || isDraw) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex space-x-4"
            >
              {mode !== 'online' && (
                <Button variant="primary" size="lg" onClick={reset} className="min-w-[150px]">
                  Play Again
                </Button>
              )}
              <Button variant="glass" size="lg" onClick={() => navigate('/mode')} className="min-w-[150px]">
                Change Mode
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
