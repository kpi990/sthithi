// New techniques without a new app release. The website serves public/content.json; the app fetches it, checks every
// technique, and keeps the last good copy for when it is offline. It is data only: nothing in it can run.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { readPack } from './packcheck';
import { installTechniques } from './techniques';

const KEY = 'sankora.pack.v1', EVERY = 6 * 3_600_000, MAX = 2_000_000;
const api = process.env.EXPO_PUBLIC_API_URL;
const url = process.env.EXPO_PUBLIC_CONTENT_URL ?? (api ? `${api}/content.json` : Platform.OS === 'web' ? '/content.json' : '');
let have: string | null = null, asked = 0;

/** Before anything else is read, so that a half-finished new technique is still known. */
export async function loadPack() {
  try { const raw = await AsyncStorage.getItem(KEY), list = raw && readPack(raw); if (list) { installTechniques(list); have = raw; } } catch { /* the built-in library is enough */ }
}
/** True when something new arrived. It never throws and never removes what is already here because of a failure. */
export async function fetchPack(now = Date.now()): Promise<boolean> {
  if (!url || now - asked < EVERY) return false;
  asked = now;
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 10_000);
  try {
    const r = await fetch(url, { signal: stop.signal, credentials: 'omit' }), raw = r.ok ? await r.text() : '';
    const list = raw && raw.length < MAX && raw !== have ? readPack(raw) : null;
    if (!list) return false;
    installTechniques(list); have = raw;
    await AsyncStorage.setItem(KEY, raw).catch(() => {});
    return true;
  } catch { asked = 0; return false; } finally { clearTimeout(t); }
}
