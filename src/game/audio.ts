// A simple Web Audio API wrapper for chiptune sounds and music
class AudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled: boolean = false;
  
  // Music State
  private musicInterval: any = null;
  private noteIndex: number = 0;
  private isPlayingMusic: boolean = false;

  constructor() {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.gain.value = 0.2; // Master volume
    } catch (e) {
      console.error("Web Audio API not supported");
    }
  }

  resume() {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
    this.enabled = true;
  }

  // --- Sound Effects ---

  playJump() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(300, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playCoin() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(990, t);
    osc.frequency.setValueAtTime(1320, t + 0.1);
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(t + 0.4);
  }

  playStomp() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, t);
    osc.frequency.exponentialRampToValueAtTime(20, t + 0.1);
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(t + 0.1);
  }
  
  playDie() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.linearRampToValueAtTime(100, t + 0.5);
    gain.gain.setValueAtTime(0.4, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.5);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(t + 0.6);
  }

  // --- Music: Jingle Bells ---
  
  startMusic() {
    if (!this.enabled || !this.ctx || this.isPlayingMusic) return;
    this.isPlayingMusic = true;
    this.noteIndex = 0;
    
    // Jingle Bells Melody (Note, Duration in 16th notes)
    // E4=329, G4=392, C4=261, D4=293, F4=349
    const E = 329.63, G = 392.00, C = 261.63, D = 293.66, F = 349.23;
    const N = 0; // Rest

    const melody = [
      // Jingle bells, jingle bells, jingle all the way
      {f:E, d:2}, {f:E, d:2}, {f:E, d:4}, 
      {f:E, d:2}, {f:E, d:2}, {f:E, d:4}, 
      {f:E, d:2}, {f:G, d:2}, {f:C, d:3}, {f:D, d:1}, {f:E, d:8},
      
      // Oh what fun it is to ride
      {f:F, d:2}, {f:F, d:2}, {f:F, d:3}, {f:F, d:1},
      {f:F, d:2}, {f:E, d:2}, {f:E, d:2}, {f:E, d:1}, {f:E, d:1},
      
      // In a one horse open sleigh
      {f:E, d:2}, {f:D, d:2}, {f:D, d:2}, {f:E, d:2}, {f:D, d:4}, {f:G, d:4}
    ];

    const tempo = 180; // BPM
    const beatDuration = 60 / tempo; // Seconds per beat
    const noteDuration = beatDuration / 2; // Eighth notes roughly

    let nextNoteTime = this.ctx.currentTime;

    const playNextNote = () => {
        if (!this.isPlayingMusic || !this.ctx || !this.masterGain) return;

        const note = melody[this.noteIndex % melody.length];
        const duration = note.d * 0.2; // Scale duration

        if (note.f !== 0) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'triangle'; // Softer sound for music
            osc.frequency.value = note.f;
            
            gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration - 0.05);

            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.start(this.ctx.currentTime);
            osc.stop(this.ctx.currentTime + duration);
        }

        this.noteIndex++;
        
        // Schedule next check
        this.musicInterval = setTimeout(playNextNote, duration * 1000);
    };

    playNextNote();
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicInterval) clearTimeout(this.musicInterval);
  }
}

export const audio = new AudioController();
