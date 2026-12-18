import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Share2, Globe, FileText, Mail } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const About = () => {
  const navigate = useNavigate();

  const details = [
    { label: 'Game Name', value: 'Tic-Tac-Toe' },
    { label: 'Developer', value: 'The Grow Studio' },
    { label: 'Version', value: '1.0.0' },
    { label: 'Release Year', value: '2026' },
    { label: 'Platform', value: 'Android • Web • Desktop' },
    { label: 'Build', value: 'Production' },
  ];

  const features = [
    'Online Multiplayer',
    'Random Matchmaking',
    'Friend Challenges',
    'AI Opponents',
    'Leaderboards',
    'Achievements',
    'Cloud Save',
    'Premium Themes',
    'Beautiful Animations',
    'Cross-Platform Support',
  ];

  const technologies = [
    'React',
    'TypeScript',
    'Tailwind CSS',
    'Firebase',
    'Framer Motion',
  ];

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Tic-Tac-Toe',
          text: 'Play the most premium Tic-Tac-Toe game online!',
          url: window.location.origin,
        });
      } catch {
        // user cancelled or share failed
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col w-full max-w-3xl mx-auto pb-12"
    >
      <div className="sticky top-0 z-10 flex items-center mb-8 bg-[#0a0a0a]/80 backdrop-blur-xl py-4 border-b border-white/10">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="mr-4">
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
          About
        </h1>
      </div>

      <div className="flex flex-col items-center mb-12">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15 }}
          className="relative w-32 h-32 flex items-center justify-center bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl shadow-[0_0_40px_rgba(139,92,246,0.4)] border border-white/20 mb-6"
        >
          <motion.div
             animate={{ rotate: [0, 5, -5, 0] }}
             transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
             className="text-6xl"
          >
            🎮
          </motion.div>
          <motion.div 
             animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
             transition={{ duration: 2, repeat: Infinity }}
             className="absolute inset-0 bg-white/20 rounded-3xl blur-md"
          />
        </motion.div>
        
        <h2 className="text-4xl font-black tracking-tight mb-2">Tic-Tac-Toe</h2>
        <p className="text-blue-400 font-medium">By The Grow Studio</p>
      </div>

      <div className="space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
          <h3 className="text-xl font-bold mb-4 border-b border-white/10 pb-2 text-white">Application Information</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {details.map((detail) => (
              <div key={detail.label} className="flex flex-col space-y-1">
                <span className="text-xs text-gray-500 uppercase tracking-wider font-bold">{detail.label}</span>
                <span className="text-sm font-medium text-gray-200">{detail.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
          <h3 className="text-xl font-bold mb-3 border-b border-white/10 pb-2 text-white">About The Game</h3>
          <p className="text-gray-300 leading-relaxed mb-4">
            Tic-Tac-Toe is a modern multiplayer strategy game featuring beautiful animations, intelligent AI, real-time online gameplay, friend challenges, achievements, cloud synchronization, and a premium user experience.
          </p>
          <p className="text-gray-300 leading-relaxed mb-6">
            Designed for players of all ages with smooth performance, elegant visuals, and competitive online matches.
          </p>
          <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Features</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
             {features.map((feature, i) => (
               <div key={i} className="flex items-center space-x-2 text-gray-300 bg-white/5 px-3 py-2 rounded-lg border border-white/5 shadow-sm hover:bg-white/10 transition-colors">
                 <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                 <span className="text-sm font-medium">{feature}</span>
               </div>
             ))}
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
          <h3 className="text-xl font-bold mb-4 border-b border-white/10 pb-2 text-white">Built With</h3>
          <div className="flex flex-wrap gap-2">
            {technologies.map((tech, i) => (
              <span key={i} className="px-3 py-1.5 bg-blue-500/10 text-blue-300 border border-blue-500/20 rounded-full text-sm font-medium">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-6">
          <Button variant="glass" className="w-full justify-center shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-shadow">
            <Star className="w-4 h-4 mr-2 text-amber-400" /> Rate App
          </Button>
          <Button variant="glass" className="w-full justify-center shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-shadow" onClick={handleShare}>
            <Share2 className="w-4 h-4 mr-2 text-blue-400" /> Share App
          </Button>
          <Button variant="glass" className="w-full justify-center shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-shadow" onClick={() => window.location.href = 'https://www.thegrowstudio.com'}>
            <Globe className="w-4 h-4 mr-2 text-green-400" /> Official Website
          </Button>
          <Button variant="glass" className="w-full justify-center shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-shadow" onClick={() => navigate('/privacy')}>
            <FileText className="w-4 h-4 mr-2 text-gray-400" /> Privacy Policy
          </Button>
          <Button variant="glass" className="w-full justify-center sm:col-span-2 lg:col-span-1 shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-shadow" onClick={() => window.location.href = 'mailto:contact@thegrowstudio.com'}>
            <Mail className="w-4 h-4 mr-2 text-purple-400" /> Contact Developer
          </Button>
        </div>

        <div className="flex flex-col items-center justify-center pt-12 pb-4 text-center">
          <p className="text-gray-500 text-sm font-medium">© 2026 The Grow Studio</p>
          <p className="text-gray-600 text-xs mt-1">All Rights Reserved.</p>
        </div>
      </div>
    </motion.div>
  );
};
