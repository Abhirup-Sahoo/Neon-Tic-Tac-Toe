import { Howl, Howler } from 'howler';

// Premium AAA Mobile Game Audio Manager
// Completely replacing procedural/robotic audio with high-fidelity asset loading.

interface AudioConfig {
  src: string[];
  preload?: boolean;
  html5?: boolean;
  volume?: number;
  loop?: boolean;
  pool?: number;
}

const AUDIO_ASSETS: Record<string, AudioConfig> = {
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // BACKGROUND MUSIC (Cinematic, Relaxing, Premium)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  bgm_home: {
    src: ['https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3'], // Calm cinematic piano
    preload: true, html5: true, volume: 0.25, loop: true
  },
  bgm_loading: {
    src: ['https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3'], // Seamless transition
    preload: true, html5: true, volume: 0.25, loop: true
  },
  bgm_game: {
    src: ['https://cdn.pixabay.com/audio/2022/10/25/audio_2b567a57c5.mp3'], // Subtle ambient
    preload: true, html5: true, volume: 0.15, loop: true
  },
  
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // UI & BUTTON SOUNDS (Soft tactile glass taps)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  sfx_click: {
    src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_79efdc3674.mp3'], // Subtle glass tap
    preload: true, volume: 0.5, pool: 10
  },
  sfx_glass_tap: {
    src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_24e16eb883.mp3'], // Smooth menu transition
    preload: true, volume: 0.4, pool: 5
  },
  sfx_hover: {
    src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8bd17b016.mp3'], // Soft elegant hover
    preload: true, volume: 0.2, pool: 10
  },
  sfx_notification: {
    src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_17208b0cb1.mp3'], // Elegant notification
    preload: true, volume: 0.5
  },
  
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // GAMEPLAY SOUNDS (Natural marble/wood placements)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  sfx_place_x: {
    src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_51a238b1f5.mp3'], // Soft wooden place
    preload: true, volume: 0.6, pool: 5
  },
  sfx_place_o: {
    src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_f5f6d628fb.mp3'], // Different marble tap
    preload: true, volume: 0.6, pool: 5
  },
  sfx_countdown: {
    src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_a16f2c3ef3.mp3'], // Soft tension pulse
    preload: true, volume: 0.4
  },
  sfx_go: {
    src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_7eb4759654.mp3'], // Clean warm tone
    preload: true, volume: 0.5
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // GAME RESULTS (Orchestral, emotional, satisfying)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  sfx_match_found: {
    src: ['https://cdn.pixabay.com/download/audio/2021/08/04/audio_34d1b816a2.mp3'], // Clean chime
    preload: true, volume: 0.5
  },
  sfx_victory: {
    src: ['https://cdn.pixabay.com/audio/2021/08/04/audio_0625c1539c.mp3'], // Short orchestral flourish
    preload: true, volume: 0.6
  },
  sfx_defeat: {
    src: ['https://cdn.pixabay.com/audio/2021/08/09/audio_82e7fc9d37.mp3'], // Gentle emotional sound
    preload: true, volume: 0.5
  },
  sfx_draw: {
    src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_651a02796e.mp3'], // Satisfying neutral tone
    preload: true, volume: 0.4
  },
  sfx_error: {
    src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_9ec6a419c8.mp3'], // Soft non-harsh error
    preload: true, volume: 0.3
  },
  sfx_loading_complete: {
    src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_030eef7f01.mp3'], // Clean completion shimmer
    preload: true, volume: 0.4
  }
};

class AudioManager {
  private sounds: Map<string, Howl> = new Map();
  private currentBgm: string | null = null;
  private currentBgmId: number | null = null;
  
  public musicVolume = 1;
  public sfxVolume = 1;
  public isMuted = false;
  public bgmEnabled = true;
  public vibrationEnabled = true;

  constructor() {
    this.initHowler();
    this.setupVisibilityListener();
  }

  private initHowler() {
    for (const [key, config] of Object.entries(AUDIO_ASSETS)) {
      this.sounds.set(key, new Howl({
        src: config.src,
        preload: config.preload,
        html5: config.html5,
        volume: config.volume || 1,
        loop: config.loop,
        pool: config.pool || 5,
        // High fidelity playback settings
        format: ['mp3', 'ogg', 'wav']
      }));
    }
  }

  public isReady(): boolean {
    for (const howl of Array.from(this.sounds.values())) {
      if (howl.state() === 'loading') {
        return false;
      }
    }
    return true;
  }

  public onReady(callback: () => void) {
    if (this.isReady()) {
      callback();
      return;
    }
    const check = setInterval(() => {
      if (this.isReady()) {
        clearInterval(check);
        callback();
      }
    }, 50);
  }

  public updateSettings(settings: { musicVolume: number, sfxVolume: number, isMuted: boolean, bgmEnabled: boolean, vibrationEnabled: boolean }) {
    this.musicVolume = settings.musicVolume;
    this.sfxVolume = settings.sfxVolume;
    this.isMuted = settings.isMuted;
    this.bgmEnabled = settings.bgmEnabled;
    this.vibrationEnabled = settings.vibrationEnabled;

    Howler.mute(this.isMuted);
    
    if (this.currentBgm && this.currentBgmId !== null) {
      const howl = this.sounds.get(this.currentBgm);
      if (howl) {
        if (!this.bgmEnabled) {
          howl.pause(this.currentBgmId);
        } else if (!howl.playing(this.currentBgmId)) {
          howl.play(this.currentBgmId);
        }
        howl.volume(this.musicVolume * (AUDIO_ASSETS[this.currentBgm]?.volume || 1), this.currentBgmId);
      }
    }
  }

  public playSfx(name: string) {
    if (this.isMuted || this.sfxVolume === 0) return;
    
    const howl = this.sounds.get(name);
    if (howl) {
      // Natural volume scaling
      const baseVol = AUDIO_ASSETS[name]?.volume || 1;
      howl.volume(this.sfxVolume * baseVol);
      howl.play();
    }

    if (this.vibrationEnabled && navigator.vibrate) {
      if (name.includes('click') || name.includes('tap') || name.includes('hover')) navigator.vibrate(2);
      else if (name.includes('place')) navigator.vibrate(10);
      else if (name.includes('match_found')) navigator.vibrate([20, 30, 20]);
      else if (name.includes('victory')) navigator.vibrate([30, 50, 30, 50, 50]);
      else if (name.includes('error')) navigator.vibrate([15, 30, 15]);
    }
  }

  public stopSfx(name: string) {
    const howl = this.sounds.get(name);
    if (howl) howl.stop();
  }

  public playBgm(name: string, fadeDuration = 2000) {
    if (this.currentBgm === name) return;
    const howl = this.sounds.get(name);
    if (!howl) return;

    if (this.currentBgm && this.currentBgmId !== null) {
      const oldHowl = this.sounds.get(this.currentBgm);
      if (oldHowl) {
        const oldId = this.currentBgmId;
        oldHowl.fade(oldHowl.volume(oldId) as number, 0, fadeDuration, oldId);
        setTimeout(() => oldHowl.stop(oldId), fadeDuration);
      }
    }
    
    this.currentBgm = name;
    
    if (this.bgmEnabled && !this.isMuted && this.musicVolume > 0) {
      if (howl.state() === 'unloaded') howl.load();
      const targetVol = this.musicVolume * (AUDIO_ASSETS[name]?.volume || 1);
      this.currentBgmId = howl.play();
      howl.fade(0, targetVol, fadeDuration, this.currentBgmId);
    }
  }

  public stopBgm(fadeDuration = 2000) {
    if (this.currentBgm && this.currentBgmId !== null) {
      const oldHowl = this.sounds.get(this.currentBgm);
      if (oldHowl) {
        const oldId = this.currentBgmId;
        oldHowl.fade(oldHowl.volume(oldId) as number, 0, fadeDuration, oldId);
        setTimeout(() => oldHowl.stop(oldId), fadeDuration);
      }
    }
    this.currentBgm = null;
    this.currentBgmId = null;
  }

  private setupVisibilityListener() {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        if (this.currentBgm && this.currentBgmId !== null) {
          const howl = this.sounds.get(this.currentBgm);
          if (howl) howl.pause(this.currentBgmId);
        }
      } else {
        if (this.bgmEnabled && !this.isMuted && this.musicVolume > 0 && this.currentBgm && this.currentBgmId !== null) {
          const howl = this.sounds.get(this.currentBgm);
          if (howl) howl.play(this.currentBgmId);
        }
      }
    });
  }
}

export const audioManager = new AudioManager();

export const syncAudioSettings = (settings: { musicVolume: number, sfxVolume: number, isMuted: boolean, bgmEnabled?: boolean, vibrationEnabled: boolean }) => {
  audioManager.updateSettings({
    musicVolume: settings.musicVolume,
    sfxVolume: settings.sfxVolume,
    isMuted: settings.isMuted,
    bgmEnabled: settings.bgmEnabled ?? true,
    vibrationEnabled: settings.vibrationEnabled
  });
};
