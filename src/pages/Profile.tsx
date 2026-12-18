import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Award, Trophy, Target, Activity, LogOut, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useAppStore } from '../store/useAppStore';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';

export const Profile = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAppStore();
  const [loggingOut, setLoggingOut] = useState(false);

  const stats = user?.stats || {
    wins: 0,
    losses: 0,
    draws: 0,
    xp: 0,
    level: 1
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error("Failed to log out", error);
    }
    setLoggingOut(false);
  };

  const totalGames = stats.wins + stats.losses + stats.draws;
  const winRate = totalGames === 0 ? 0 : Math.round((stats.wins / totalGames) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col max-w-2xl mx-auto w-full"
    >
      <div className="flex items-center mb-8">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="-ml-4 mr-4">
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-3xl font-bold">Profile</h1>
      </div>

      {!user ? (
        <Card className="text-center py-12">
          <div className="w-20 h-20 bg-gray-800 rounded-full mx-auto mb-6 flex items-center justify-center">
            <Award className="h-10 w-10 text-gray-500" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Not Signed In</h2>
          <p className="text-gray-400 mb-8">Sign in to track your stats, earn XP, and level up.</p>
          <Button variant="primary" size="lg" onClick={() => navigate('/lobby')}>
            Sign in via Multiplayer
          </Button>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6 text-center md:text-left">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-4xl font-bold shadow-lg shadow-purple-500/30">
              {user.displayName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold">{user.displayName || 'Player'}</h2>
              <p className="text-gray-400 flex items-center justify-center md:justify-start mt-1">
                Level {stats.level} <Award className="ml-2 h-4 w-4 text-yellow-500" />
              </p>
              
              <div className="mt-4 bg-gray-800 rounded-full h-2 w-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500" 
                  style={{ width: `${(stats.xp % 1000) / 10}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2 text-right">{stats.xp % 1000} / 1000 XP</p>
            </div>
          </Card>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 text-center">
              <Trophy className="h-6 w-6 mx-auto mb-2 text-yellow-500" />
              <div className="text-3xl font-bold">{stats.wins}</div>
              <div className="text-sm text-gray-400">Wins</div>
            </Card>
            <Card className="p-4 text-center">
              <Target className="h-6 w-6 mx-auto mb-2 text-red-500" />
              <div className="text-3xl font-bold">{stats.losses}</div>
              <div className="text-sm text-gray-400">Losses</div>
            </Card>
            <Card className="p-4 text-center">
              <Activity className="h-6 w-6 mx-auto mb-2 text-blue-500" />
              <div className="text-3xl font-bold">{stats.draws}</div>
              <div className="text-sm text-gray-400">Draws</div>
            </Card>
            <Card className="p-4 text-center">
              <Award className="h-6 w-6 mx-auto mb-2 text-purple-500" />
              <div className="text-3xl font-bold">{winRate}%</div>
              <div className="text-sm text-gray-400">Win Rate</div>
            </Card>
          </div>
          <div className="flex justify-center pt-8">
            <Button variant="ghost" onClick={handleLogout} disabled={loggingOut} className="text-red-400 hover:text-red-300 hover:bg-red-900/20">
              {loggingOut ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <LogOut className="h-5 w-5 mr-2" />}
              Sign Out
            </Button>
          </div>
        </div>
      )}
    </motion.div>
  );
};
