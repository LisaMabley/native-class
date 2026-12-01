import { useMutation, useQuery } from 'convex/react';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { api } from '../../../convex/_generated/api';
import { loadOrCreateHouseholdKey } from './storage';

type Household = {
  /** The secret household ID that every Convex call takes. */
  key: string;
  /** undefined while it loads from Convex. */
  inviteCode: string | undefined;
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

  // A new key, or a household that is gone from Convex: (re)create it.
  // create does nothing for a key that is in use, so a repeat call is harmless.
  useEffect(() => {
    if (key && household === null) {
      create({ key }).catch((error: unknown) => console.warn('Could not create household', error));
    }
  }, [key, household, create]);

  if (!key) return null;

  return (
    <HouseholdContext.Provider value={{ key, inviteCode: household?.inviteCode }}>
      {children}
    </HouseholdContext.Provider>
  );
}

export function useHousehold(): Household {
  const household = useContext(HouseholdContext);
  if (!household) throw new Error('useHousehold must be used inside HouseholdProvider');
  return household;
}
