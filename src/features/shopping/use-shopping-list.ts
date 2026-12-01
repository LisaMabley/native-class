import { useState } from 'react';

import { loadItems, newItem, saveItems, type ShoppingItem } from './storage';

/** Unticked items first, then ticked items; newest first within each group. */
export function sortForDisplay(items: ShoppingItem[]): ShoppingItem[] {
  return [...items].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return b.createdAt - a.createdAt;
  });
}

export function useShoppingList() {
  // Sync read before the first render, so the list never flashes empty.
  const [items, setItems] = useState<ShoppingItem[]>(loadItems);

  function update(next: ShoppingItem[]) {
    setItems(next);
    saveItems(next);
  }

  function add(name: string) {
    const trimmed = name.trim();
    if (trimmed === '') return;
    update([...items, newItem(trimmed)]);
  }

  function toggle(id: string) {
    update(items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  }

  function remove(id: string) {
    update(items.filter((item) => item.id !== id));
  }

  return { items: sortForDisplay(items), add, toggle, remove };
}
