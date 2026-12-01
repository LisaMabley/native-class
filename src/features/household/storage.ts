import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRandomValues } from 'expo-crypto';

const KEY = 'household-key:v1';

/** 32 cryptographically secure random bytes, as 64 hex characters. */
export function newHouseholdKey(): string {
  const bytes = getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Reads this device's household key. On the first launch, makes one and saves
 * it before Convex knows about it, so the app never waits on the network to start.
 */
export async function loadOrCreateHouseholdKey(): Promise<string> {
  const saved = await AsyncStorage.getItem(KEY);
  if (saved) return saved;
  const key = newHouseholdKey();
  await AsyncStorage.setItem(KEY, key);
  return key;
}

export async function saveHouseholdKey(key: string): Promise<void> {
  await AsyncStorage.setItem(KEY, key);
}
