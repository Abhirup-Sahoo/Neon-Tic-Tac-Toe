import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Home } from './pages/Home';
import { Game } from './pages/Game';
import { Settings } from './pages/Settings';
import { Profile } from './pages/Profile';
import { MultiplayerLobby } from './pages/MultiplayerLobby';
import { GameModeSelection } from './pages/GameModeSelection';
import { Matchmaking } from './pages/Matchmaking';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { About } from './pages/About';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { AuthProvider } from './components/AuthProvider';
import { ErrorBoundary } from './components/ErrorBoundary';

const Background = () => {
  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden bg-[#0a0a0a]">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/30 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/30 blur-[120px]" />
    </div>
  );
};

export const AnimatedRoutes = () => {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/mode" element={<GameModeSelection />} />
        <Route path="/matchmaking" element={<Matchmaking />} />
        <Route path="/game" element={<Game />} />
        <Route path="/lobby" element={<MultiplayerLobby />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  const [loading, setLoading] = useState(true);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div className="min-h-screen text-white font-sans selection:bg-blue-500/30">
          <Background />
          
          <AnimatePresence mode="wait">
            {loading ? (
              <LoadingScreen key="loading" onComplete={() => setLoading(false)} />
            ) : (
              <motion.main 
                key="main"
                initial={{ opacity: 0, filter: "blur(10px)", scale: 0.95 }}
                animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="container mx-auto px-4 py-8 min-h-screen flex flex-col"
              >
                <AuthProvider>
                  <AnimatedRoutes />
                </AuthProvider>
              </motion.main>
            )}
          </AnimatePresence>
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
