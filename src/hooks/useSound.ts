import { useEffect } from 'react';
import { soundManager } from '../lib/audio';

export const useSound = () => {
  useEffect(() => {
    // Optionally start BGM when a component mounts, or just let components call startBGM
    // This hook mainly provides a convenient way to access the sound manager.
  }, []);

  return {
    playClick: () => soundManager.playClick(),
    playWin: () => soundManager.playWin(),
    playLose: () => soundManager.playLose(),
    startBGM: () => soundManager.startBGM(),
    stopBGM: () => soundManager.stopBGM(),
    setSfxVolume: (vol: number) => soundManager.setSfxVolume(vol),
    setBgmVolume: (vol: number) => soundManager.setBgmVolume(vol),
    toggleMute: () => soundManager.toggleMute(),
    isMuted: () => soundManager.getIsMuted()
  };
};
