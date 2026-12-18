import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Play, Settings as SettingsIcon, User, Globe, Users } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { audioManager } from '../lib/audioManager';

export const Home = () => {
  const navigate = useNavigate();

  useEffect(() => {
    audioManager.playBgm('bgm_home');
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full space-y-12"
    >
      <div className="text-center space-y-4">
        <motion.h1 
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="text-5xl md:text-7xl font-bold tracking-tighter bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text drop-shadow-sm"
        >
          TIC TAC TOE
        </motion.h1>
        <p className="text-gray-400 text-lg md:text-xl font-medium tracking-wide">
          The ultimate premium experience
        </p>
      </div>

      <div className="flex flex-col w-full space-y-4">
        <Button variant="primary" size="lg" onClick={() => navigate('/matchmaking')} className="w-full text-xl shadow-purple-500/20 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 border-none">
          <Globe className="mr-3 h-6 w-6" /> Random Match
        </Button>
        <Button variant="glass" size="lg" onClick={() => navigate('/mode')} className="w-full text-xl shadow-blue-500/20">
          <Play className="mr-3 h-6 w-6" /> Play Offline
        </Button>
        <Button variant="glass" size="lg" onClick={() => navigate('/lobby')} className="w-full text-xl">
          <Users className="mr-3 h-6 w-6" /> Custom Room
        </Button>
        
        <div className="grid grid-cols-2 gap-4 pt-4">
          <Button variant="glass" onClick={() => navigate('/profile')}>
            <User className="mr-2 h-5 w-5" /> Profile
          </Button>
          <Button variant="glass" onClick={() => navigate('/settings')}>
            <SettingsIcon className="mr-2 h-5 w-5" /> Settings
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
