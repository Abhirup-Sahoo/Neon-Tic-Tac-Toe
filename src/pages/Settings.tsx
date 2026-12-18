import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Monitor, Smartphone, Moon, Sun, Volume2, Vibrate, Palette, VolumeX, Music, Play } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useAppStore } from '../store/useAppStore';
import { audioManager, syncAudioSettings } from '../lib/audioManager';

export const Settings = () => {
  const navigate = useNavigate();
  const { settings, updateSettings } = useAppStore();

  useEffect(() => {
    syncAudioSettings(settings);
  }, [settings]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col max-w-2xl mx-auto w-full pb-12"
    >
      <div className="flex items-center mb-8">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="-ml-4 mr-4">
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-3xl font-bold">Settings</h1>
      </div>

      <div className="space-y-6">
        <Card>
          <div className="flex items-center mb-6 text-gray-300">
            <Volume2 className="mr-3 h-5 w-5" />
            <h2 className="text-xl font-semibold">Audio & Feedback</h2>
          </div>
          
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between">
                <label className="font-medium text-white flex items-center">
                  <Music className="w-4 h-4 mr-2 text-purple-400" />
                  Music Volume
                </label>
                <span className="text-gray-400">{settings.musicVolume}%</span>
              </div>
              <input 
                type="range" 
                min="0" max="100" 
                value={settings.musicVolume} 
                onChange={(e) => updateSettings({ musicVolume: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <label className="font-medium text-white flex items-center">
                  <Volume2 className="w-4 h-4 mr-2 text-blue-400" />
                  Sound Effects
                </label>
                <span className="text-gray-400">{settings.sfxVolume}%</span>
              </div>
              <input 
                type="range" 
                min="0" max="100" 
                value={settings.sfxVolume} 
                onChange={(e) => updateSettings({ sfxVolume: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="flex items-center space-x-3">
                  <VolumeX className={`w-5 h-5 ${settings.isMuted ? 'text-red-400' : 'text-gray-400'}`} />
                  <span className="text-white font-medium">Mute All</span>
                </div>
                <Button 
                  size="sm"
                  variant={settings.isMuted ? 'primary' : 'glass'} 
                  onClick={() => updateSettings({ isMuted: !settings.isMuted })}
                  className={settings.isMuted ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30 text-white' : ''}
                >
                  {settings.isMuted ? 'Muted' : 'Unmuted'}
                </Button>
              </div>

              <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="flex items-center space-x-3">
                  <Music className={`w-5 h-5 ${settings.bgmEnabled ? 'text-green-400' : 'text-gray-400'}`} />
                  <span className="text-white font-medium">Music</span>
                </div>
                <Button 
                  size="sm"
                  variant={settings.bgmEnabled ? 'primary' : 'glass'} 
                  onClick={() => updateSettings({ bgmEnabled: !settings.bgmEnabled })}
                  className={settings.bgmEnabled ? 'bg-green-500 hover:bg-green-600 shadow-green-500/30 text-white' : ''}
                >
                  {settings.bgmEnabled ? 'On' : 'Off'}
                </Button>
              </div>

              <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="flex items-center space-x-3">
                  <Vibrate className={`w-5 h-5 ${settings.vibrationEnabled ? 'text-yellow-400' : 'text-gray-400'}`} />
                  <span className="text-white font-medium">Vibration</span>
                </div>
                <Button 
                  size="sm"
                  variant={settings.vibrationEnabled ? 'primary' : 'glass'} 
                  onClick={() => updateSettings({ vibrationEnabled: !settings.vibrationEnabled })}
                  className={settings.vibrationEnabled ? 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/30 text-white' : ''}
                >
                  {settings.vibrationEnabled ? 'On' : 'Off'}
                </Button>
              </div>

              <Button 
                variant="outline" 
                className="w-full flex justify-center items-center h-auto py-4 border-dashed border-gray-600 hover:border-blue-400 hover:bg-blue-900/20"
                onClick={() => audioManager.playSfx('sfx_match_found')}
              >
                <Play className="w-5 h-5 mr-2 text-blue-400" />
                Test Sound
              </Button>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center mb-4 text-gray-300">
            <Monitor className="mr-3 h-5 w-5" />
            <h2 className="text-xl font-semibold">Appearance</h2>
          </div>
          <div className="space-y-6">
            <div>
              <label className="text-sm text-gray-400 block mb-3">Theme</label>
              <div className="grid grid-cols-3 gap-3">
                <Button variant={settings.theme === 'light' ? 'primary' : 'glass'} onClick={() => updateSettings({ theme: 'light' })}>
                  <Sun className="h-4 w-4 mr-2" /> Light
                </Button>
                <Button variant={settings.theme === 'dark' ? 'primary' : 'glass'} onClick={() => updateSettings({ theme: 'dark' })}>
                  <Moon className="h-4 w-4 mr-2" /> Dark
                </Button>
                <Button variant={settings.theme === 'auto' ? 'primary' : 'glass'} onClick={() => updateSettings({ theme: 'auto' })}>
                  <Smartphone className="h-4 w-4 mr-2" /> Auto
                </Button>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center mb-4 text-gray-300">
            <Palette className="mr-3 h-5 w-5" />
            <h2 className="text-xl font-semibold">Customization</h2>
          </div>
          <div className="space-y-6">
            <div>
              <label className="text-sm text-gray-400 block mb-3">Board Theme</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {['glass', 'neon', 'cyber', 'minimal'].map(t => (
                  <Button 
                    key={t} 
                    variant={settings.boardTheme === t ? 'primary' : 'glass'} 
                    className="capitalize"
                    onClick={() => updateSettings({ boardTheme: t as any })}
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-3">Piece Theme</label>
              <div className="grid grid-cols-3 gap-3">
                {['classic', 'neon', 'electric'].map(t => (
                  <Button 
                    key={t} 
                    variant={settings.pieceTheme === t ? 'primary' : 'glass'} 
                    className="capitalize"
                    onClick={() => updateSettings({ pieceTheme: t as any })}
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card className="cursor-pointer hover:bg-white/10 transition-colors" onClick={() => navigate('/privacy')}>
          <div className="flex items-center justify-between text-gray-300">
            <div className="flex items-center">
              <span className="text-2xl mr-3">🔒</span>
              <h2 className="text-xl font-semibold">Privacy Policy</h2>
            </div>
          </div>
        </Card>

        <Card className="cursor-pointer hover:bg-white/10 transition-colors" onClick={() => navigate('/about')}>
          <div className="flex items-center justify-between text-gray-300">
            <div className="flex items-center">
              <span className="text-2xl mr-3">ℹ️</span>
              <h2 className="text-xl font-semibold">About</h2>
            </div>
          </div>
        </Card>
      </div>
    </motion.div>
  );
};
