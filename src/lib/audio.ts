export class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private isBgmPlaying = false;
  private bgmOscillator: OscillatorNode | null = null;

  // Settings
  private sfxVolume = 0.5;
  private bgmVolume = 0.2;
  private isMuted = false;

  private init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.bgmGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.updateVolumes();
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
  }

  private updateVolumes() {
    if (!this.masterGain || !this.bgmGain || !this.sfxGain) return;
    
    if (this.isMuted) {
      this.masterGain.gain.value = 0;
    } else {
      this.masterGain.gain.value = 1;
      this.bgmGain.gain.value = this.bgmVolume;
      this.sfxGain.gain.value = this.sfxVolume;
    }
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = vol;
    this.updateVolumes();
  }

  public setBgmVolume(vol: number) {
    this.bgmVolume = vol;
    this.updateVolumes();
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    this.updateVolumes();
    return this.isMuted;
  }
  
  public getIsMuted() {
    return this.isMuted;
  }

  public playClick() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.1);

      gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

      osc.connect(gainNode);
      gainNode.connect(this.sfxGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch {
      // Ignore
    }
  }

  public playWin() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.5);

      gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

      osc.connect(gainNode);
      gainNode.connect(this.sfxGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.5);
    } catch {
      // Ignore
    }
  }

  public playLose() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.5);

      gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

      osc.connect(gainNode);
      gainNode.connect(this.sfxGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.5);
    } catch {
      // Ignore
    }
  }

  public startBGM() {
    this.init();
    if (!this.ctx || !this.bgmGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.isBgmPlaying) return;

    try {
      this.bgmOscillator = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      
      this.bgmOscillator.type = 'sine';
      this.bgmOscillator.frequency.setValueAtTime(110, this.ctx.currentTime); // A2

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.1, this.ctx.currentTime); // Slow modulation
      lfoGain.gain.setValueAtTime(10, this.ctx.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(this.bgmOscillator.frequency);

      this.bgmOscillator.connect(this.bgmGain);

      this.bgmOscillator.start();
      lfo.start();

      this.isBgmPlaying = true;
    } catch {
      // Ignore
    }
  }

  public stopBGM() {
    if (!this.bgmOscillator || !this.isBgmPlaying) return;
    try {
      this.bgmOscillator.stop();
      this.bgmOscillator.disconnect();
    } catch {
      // Ignore
    }
    this.bgmOscillator = null;
    this.isBgmPlaying = false;
  }
}

export const soundManager = new SoundManager();

export const playClickSound = () => soundManager.playClick();
export const playWinSound = () => soundManager.playWin();
