// The chant and the music behind the practices. All of it is made by scripts/sound.py. The microphone is never used, and nothing plays in the background.
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useEffect } from 'react';
import { AppState } from 'react-native';

export type Track = 'aum' | 'music' | 'drone';
const FILES: Record<Track, number> = { aum: require('../assets/sound/aum.mp3'), music: require('../assets/sound/music.mp3'), drone: require('../assets/sound/drone.mp3') };
const players: Partial<Record<Track | 'bell', AudioPlayer>> = {};
let level: Partial<Record<Track, number>> = {}, want: Track | null = null, loud = 1, timer: ReturnType<typeof setInterval> | null = null, ready = false;

/** Sound is an extra. If it fails on a device, the practice goes on without it. */
const safely = (f: () => void) => { try { f(); } catch { /* no sound */ } };
const player = (t: Track | 'bell') => (players[t] ??= createAudioPlayer(t === 'bell' ? require('../assets/sound/bell.mp3') : FILES[t]));
const setUp = () => { if (ready) return; ready = true; setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {}); };

/** Moves every track towards where it should be, a little at a time, so that nothing starts or stops with a jolt. */
function tick() {
  let busy = false;
  for (const t of Object.keys(FILES) as Track[]) {
    const p = players[t], goal = t === want ? loud : 0, now = level[t] ?? 0;
    if (!p) continue;
    if (now === goal) { if (!goal) safely(() => { if (p.playing) p.pause(); }); continue; } // left before it was heard
    const next = now < goal ? Math.min(goal, now + 0.04) : Math.max(goal, now - 0.07);
    level[t] = next; busy ||= next !== goal;
    safely(() => { p.volume = next; if (next === 0) p.pause(); });
  }
  if (!busy && timer) { clearInterval(timer); timer = null; }
}
export function play(track: Track | null, volume = 1) {
  want = track; loud = volume;
  if (track) safely(() => { setUp(); const p = player(track); p.loop = true; if (!level[track]) { p.volume = 0; level[track] = 0; } p.play(); });
  timer ??= setInterval(tick, 80);
}
export const ring = () => safely(() => { setUp(); const p = player('bell'); p.volume = 0.6; p.seekTo(0).then(() => p.play(), () => {}); });

/** Plays a track while the screen is open. Leaving the screen or the app fades it out. */
export function useSound(track: Track | null, volume = 1) {
  useEffect(() => { play(track, volume); }, [track, volume]);
  useEffect(() => {
    const a = AppState.addEventListener('change', (x) => { if (x === 'active') play(track, volume); else if (x === 'background') safely(() => { for (const t of Object.keys(FILES) as Track[]) players[t]?.pause(); level = {}; }); });
    return () => a.remove();
  }, [track, volume]);
  useEffect(() => () => play(null), []);
}
