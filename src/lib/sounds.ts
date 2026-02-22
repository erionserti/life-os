import { Howl } from 'howler';

const soundCache: Record<string, Howl> = {};

export const AMBIENT_SOUNDS = [
  { id: 'rain', name: 'Rain', src: '/sounds/rain.mp3' },
  { id: 'cafe', name: 'Cafe', src: '/sounds/cafe.mp3' },
  { id: 'whitenoise', name: 'White Noise', src: '/sounds/whitenoise.mp3' },
] as const;

function getOrCreate(id: string, src: string): Howl {
  if (!soundCache[id]) {
    soundCache[id] = new Howl({ src: [src], loop: true, volume: 0.3 });
  }
  return soundCache[id];
}

export function playSound(id: string): void {
  const sound = AMBIENT_SOUNDS.find(s => s.id === id);
  if (!sound) return;
  stopAll();
  getOrCreate(id, sound.src).play();
}

export function stopSound(id: string): void {
  soundCache[id]?.stop();
}

export function stopAll(): void {
  Object.values(soundCache).forEach(s => s.stop());
}
