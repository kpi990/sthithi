// Phones keep the session in the Keychain or Keystore. Entries there should stay small, so it is saved in parts.
import * as Secure from 'expo-secure-store';
import 'react-native-url-polyfill/auto';

const SIZE = 1800;
const parts = async (k: string) => Number(await Secure.getItemAsync(`${k}.n`)) || 0;
export const storage = {
  async getItem(k: string) {
    const n = await parts(k);
    if (!n) return null;
    const all = await Promise.all(Array.from({ length: n }, (_, i) => Secure.getItemAsync(`${k}.${i}`)));
    return all.every((x) => x !== null) ? all.join('') : null;
  },
  async setItem(k: string, v: string) {
    const was = await parts(k), n = Math.ceil(v.length / SIZE);
    for (let i = 0; i < n; i++) await Secure.setItemAsync(`${k}.${i}`, v.slice(i * SIZE, (i + 1) * SIZE));
    await Secure.setItemAsync(`${k}.n`, String(n));
    for (let i = n; i < was; i++) await Secure.deleteItemAsync(`${k}.${i}`);
  },
  async removeItem(k: string) {
    const n = await parts(k);
    await Secure.deleteItemAsync(`${k}.n`);
    for (let i = 0; i < n; i++) await Secure.deleteItemAsync(`${k}.${i}`);
  },
};
