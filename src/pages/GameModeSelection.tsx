import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Bot, Users, ArrowLeft, Grid3X3 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useGameStore } from '../store/useGameStore';
import { GameMode, Difficulty } from '../types';

export const GameModeSelection = () => {
  const navigate = useNavigate();
  const initGame = useGameStore(state => state.initGame);
  
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedMode, setSelectedMode] = useState<GameMode>('local');
  const [boardSize, setBoardSize] = useState<number>(3);

  const handleModeSelect = (mode: GameMode) => {
    setSelectedMode(mode);
    setStep(2);
  };

  const handleStart = (difficulty?: Difficulty) => {
    initGame(selectedMode, boardSize, difficulty);
    navigate('/game');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full"
    >
      <Button variant="ghost" className="self-start mb-8 -ml-4" onClick={() => step === 1 ? navigate('/') : setStep(1)}>
        <ArrowLeft className="mr-2 h-5 w-5" /> Back
      </Button>

      {step === 1 ? (
        <div className="w-full space-y-6">
          <h2 className="text-3xl font-bold text-center mb-8">Select Mode</h2>
          <Card className="hover:bg-white/5 cursor-pointer transition-colors" onClick={() => handleModeSelect('ai')}>
            <div className="flex items-center space-x-6">
              <div className="p-4 bg-blue-500/20 rounded-2xl text-blue-400">
                <Bot className="h-8 w-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Player vs AI</h3>
                <p className="text-gray-400">Challenge the computer</p>
              </div>
            </div>
          </Card>
          <Card className="hover:bg-white/5 cursor-pointer transition-colors" onClick={() => handleModeSelect('local')}>
            <div className="flex items-center space-x-6">
              <div className="p-4 bg-purple-500/20 rounded-2xl text-purple-400">
                <Users className="h-8 w-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Local 2 Player</h3>
                <p className="text-gray-400">Play with a friend on this device</p>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <div className="w-full space-y-8">
          <h2 className="text-3xl font-bold text-center mb-4">Configuration</h2>
          
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-300 flex items-center"><Grid3X3 className="mr-2 h-5 w-5" /> Board Size</h3>
            <div className="grid grid-cols-3 gap-3">
              {[3, 4, 5].map(size => (
                <Button 
                  key={size}
                  variant={boardSize === size ? 'primary' : 'glass'}
                  onClick={() => setBoardSize(size)}
                >
                  {size}x{size}
                </Button>
              ))}
            </div>
          </div>

          {selectedMode === 'ai' ? (
            <div className="space-y-4 pt-4">
              <h3 className="text-lg font-medium text-gray-300">Difficulty</h3>
              <div className="grid grid-cols-2 gap-3">
                {(['easy', 'medium', 'hard', 'impossible'] as Difficulty[]).map(diff => (
                  <Button 
                    key={diff}
                    variant="glass"
                    className="capitalize"
                    onClick={() => handleStart(diff)}
                  >
                    {diff}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
             <div className="pt-8">
               <Button variant="primary" size="lg" className="w-full text-xl" onClick={() => handleStart()}>
                 Start Game
               </Button>
             </div>
          )}
        </div>
      )}
    </motion.div>
  );
};
