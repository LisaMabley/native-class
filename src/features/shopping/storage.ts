import Storage from 'expo-sqlite/kv-store';

export type ShoppingItem = {
  id: string;
  name: string;
  done: boolean;
  createdAt: number;
};

const KEY = 'shopping-list:v1';

function isItem(value: unknown): value is ShoppingItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    item.name.trim() !== '' &&
    typeof item.done === 'boolean' &&
    typeof item.createdAt === 'number'
  );
}

/** Reads the saved list synchronously. Anything unreadable loads as an empty list. */
export function loadItems(): ShoppingItem[] {
  try {
    const raw = Storage.getItemSync(KEY);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isItem) : [];
  } catch {
    return [];
  }
}

/** Writes the whole list in one go, so a change is never half saved. */
export function saveItems(items: ShoppingItem[]): void {
  Storage.setItemSync(KEY, JSON.stringify(items));
}

export function newItem(name: string): ShoppingItem {
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
    name,
    done: false,
    createdAt: Date.now(),
  };
}
