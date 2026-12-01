import { useMutation, useQuery } from 'convex/react';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { api } from '../../../convex/_generated/api';
import { loadOrCreateHouseholdKey, saveHouseholdKey } from './storage';

type Household = {
  /** The secret household ID that every Convex call takes. */
  key: string;
  /** undefined while it loads from Convex. */
  inviteCode: string | undefined;
  /** Makes this device use another household from now on. */
  switchTo: (key: string) => Promise<void>;
};

const HouseholdContext = createContext<Household | null>(null);

/**
 * Loads this device's household key, and makes sure Convex has a household for
 * it. Renders nothing until the key is known, so the splash screen stays up.
 */
export function HouseholdProvider({ children }: { children: ReactNode }) {
  const [key, setKey] = useState<string | null>(null);
  const household = useQuery(api.households.get, key ? { key } : 'skip');
  const create = useMutation(api.households.create);

  useEffect(() => {
    loadOrCreateHouseholdKey().then(setKey);
  }, []);

  // The last key that Convex confirmed has a household.
  const confirmedKey = useRef<string | null>(null);

  // A new key, or a saved key whose household is not in Convex: create it.
  // create does nothing for a key that is in use, so a repeat call is harmless.
  // A household that was there and then went missing was deleted on purpose,
  // when this device joined another one, so it is not created again.
  useEffect(() => {
    if (!key) return;
    if (household) {
      confirmedKey.current = key;
    } else if (household === null && confirmedKey.current !== key) {
      create({ key }).catch((error: unknown) => console.warn('Could not create household', error));
    }
  }, [key, household, create]);

  if (!key) return null;

  async function switchTo(next: string) {
    await saveHouseholdKey(next);
    setKey(next);
  }

  return (
    <HouseholdContext.Provider value={{ key, inviteCode: household?.inviteCode, switchTo }}>
      {children}
    </HouseholdContext.Provider>
  );
}

export function useHousehold(): Household {
  const household = useContext(HouseholdContext);
  if (!household) throw new Error('useHousehold must be used inside HouseholdProvider');
  return household;
}
