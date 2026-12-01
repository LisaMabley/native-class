import type { OptimisticLocalStore } from 'convex/browser';
import { useMutation, useQuery } from 'convex/react';
import type { FunctionArgs, FunctionReturnType } from 'convex/server';
import { useState } from 'react';

import { useHousehold } from '@/features/household/household-context';

import { api } from '../../../convex/_generated/api';
import type { Id } from '../../../convex/_generated/dataModel';

export type ShoppingItem = NonNullable<FunctionReturnType<typeof api.items.list>>[number];

const PLACEHOLDER_PREFIX = 'optimistic-';

/** Unticked items first, then ticked items; newest first within each group. */
export function sortForDisplay(items: ShoppingItem[]): ShoppingItem[] {
  return [...items].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return b.createdAt - a.createdAt;
  });
}

// Optimistic updates: show a change on this phone at once, before Convex confirms it.

function updateList(
  store: OptimisticLocalStore,
  key: string,
  change: (items: ShoppingItem[]) => ShoppingItem[],
) {
  const current = store.getQuery(api.items.list, { key });
  if (current) store.setQuery(api.items.list, { key }, change(current));
}

function addOptimistically(store: OptimisticLocalStore, args: FunctionArgs<typeof api.items.add>) {
  const now = Date.now();
  updateList(store, args.key, (items) => [
    ...items,
    {
      // Placeholder until Convex sends the real item.
      id: `${PLACEHOLDER_PREFIX}${now}` as Id<'items'>,
      name: args.name.trim(),
      done: false,
      createdAt: now,
    },
  ]);
}

function setDoneOptimistically(
  store: OptimisticLocalStore,
  args: FunctionArgs<typeof api.items.setDone>,
) {
  updateList(store, args.key, (items) =>
    items.map((item) => (item.id === args.id ? { ...item, done: args.done } : item)),
  );
}

function removeOptimistically(
  store: OptimisticLocalStore,
  args: FunctionArgs<typeof api.items.remove>,
) {
  updateList(store, args.key, (items) => items.filter((item) => item.id !== args.id));
}

function report(action: string) {
  return (error: unknown) => console.warn(`Could not ${action}`, error);
}

/** The household's shared list. Changes show at once here, and on other phones as soon as Convex has them. */
export function useShoppingList() {
  const { key } = useHousehold();
  // undefined while loading; null when the household is not in Convex (yet).
  const list = useQuery(api.items.list, { key });
  // Counts the times a tap ticked off the last item. 0 at launch, so opening a
  // finished list does not celebrate.
  const [completions, setCompletions] = useState(0);

  const addItem = useMutation(api.items.add).withOptimisticUpdate(addOptimistically);
  const setDone = useMutation(api.items.setDone).withOptimisticUpdate(setDoneOptimistically);
  const removeItem = useMutation(api.items.remove).withOptimisticUpdate(removeOptimistically);

  const items = list ?? [];

  function add(name: string) {
    if (name.trim() === '') return;
    addItem({ key, name }).catch(report('add the item'));
  }

  function toggle(id: ShoppingItem['id']) {
    const item = items.find((candidate) => candidate.id === id);
    // A placeholder id is never sent to Convex: the row waits until Convex has the item.
    if (!item || id.startsWith(PLACEHOLDER_PREFIX)) return;
    const done = !item.done;
    setDone({ key, id, done }).catch(report('tick the item'));
    if (done && items.every((other) => other.id === id || other.done)) {
      setCompletions((count) => count + 1);
    }
  }

  function remove(id: ShoppingItem['id']) {
    if (id.startsWith(PLACEHOLDER_PREFIX)) return;
    removeItem({ key, id }).catch(report('remove the item'));
  }

  return {
    items: sortForDisplay(items),
    loaded: list !== undefined && list !== null,
    completions,
    add,
    toggle,
    remove,
  };
}
