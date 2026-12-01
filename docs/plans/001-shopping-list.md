# 001 Shopping list

Status: done

## Done when

On a real phone running Expo Go from the App Store or Play Store, a household member opens the app, adds "Milk", "Eggs" and "Bread", ticks off "Eggs", and removes "Bread". They then close the app fully by swiping it away from the app switcher, and open it again. "Milk" is still there and not ticked, "Eggs" is still there and ticked, and "Bread" is gone. Throughout, the order follows one rule: unticked items come first, newest at the top, then ticked items. After "Bread" is removed, the list reads "Milk", then "Eggs" (ticked).

Scope: one screen, Shopping, as the first tab of the app. On that screen the user can:

1. Type an item name and add it to the list.
2. Tap an item to tick it off, which moves it down to the ticked items at the bottom. Tap it again to untick it, which moves it back up.
3. Tap an item's remove button to delete it.

The list survives a full restart of the app. Nothing else is in v1: no quantities, no categories, no sharing between phones, no "clear ticked" action, no reordering.

## Research

- Which SDK does the project use, and does the store build of Expo Go run it? The project uses `expo ~58.1.0`. expo.dev/go lists "SDK 58 (latest)" for both iOS and Android, so the app runs in the store build of Expo Go with no development build. Sources: `package.json`, https://expo.dev/go
- Can local storage run in Expo Go on SDK 58? Yes. `expo-sqlite` is marked "Included in Expo Go", and it includes `expo-sqlite/kv-store`, which it describes as "a drop-in replacement for `@react-native-async-storage/async-storage`". The kv-store has both sync and async get and set calls. Basic use needs no config plugin. Only SQLCipher is not available in Expo Go, and this plan does not need it. Source: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/
- Is AsyncStorage also available in Expo Go? Yes, as `@react-native-async-storage/async-storage` 2.2.0. It lost to expo-sqlite; see the storage decision. Source: https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/
- What does Expo say to use for app data? The "Store data" page lists SecureStore for secrets, FileSystem for files, SQLite for databases, and Async Storage for small, unencrypted app state. Source: https://docs.expo.dev/develop/user-interface/store-data.md
- Does expo-sqlite work on web? Only with extra setup: Metro needs to accept `.wasm` files, and the server must send COEP and COOP headers. Web is not a target for v1, so this plan leaves web untested. Source: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/
- What does the code have today? It is the `create-expo-app` starter. Expo Router (`src/app/`), with `NativeTabs` in `src/components/app-tabs.tsx` and two tabs, Home (`index.tsx`) and Explore (`explore.tsx`). Themed `ThemedText` and `ThemedView` components, and theme tokens in `src/constants/theme.ts` (Colors, Spacing). The React Compiler and typed routes are on. There are no tests. The checks are `npx expo lint` and `npx tsc --noEmit`. The package manager is npm (`package-lock.json`).

## Steps

- [x] 1. **Prove that storage persists in Expo Go.** Run `npx expo install expo-sqlite`. Add a shopping-list storage module in `src/features/shopping/` that loads and saves the whole list under one versioned key in `expo-sqlite/kv-store`. Replace the starter Home screen (`src/app/index.tsx`) with a bare Shopping screen that has a text field, an Add button, and the list of item names. At this step the screen can only add items.
  Evidence: `npx expo lint` and `npx tsc --noEmit` pass. On a phone in Expo Go, add two items, swipe Expo Go away from the app switcher, and open the project again. Both items are still there, with the one added last at the top.
- [x] 2. **Make Shopping the app's only tab, and remove the starter.** In `src/components/app-tabs.tsx`, rename the first tab to "Shopping" with a fitting icon, and remove the Explore tab. Delete `src/app/explore.tsx` and the starter components that nothing uses any more, such as `hint-row`, `web-badge` and `ui/collapsible`. Keep the themed components, the theme tokens, and the splash overlay.
  Evidence: lint and typecheck pass. On the phone, the tab bar shows one tab, "Shopping", and the list from step 1 is still there.
- [x] 3. **Tick off.** Tapping a row toggles its done state. A done item shows a filled checkmark and struck-through, dimmed text, and moves below every unticked item. The display order is worked out from `done` and `createdAt`, as in the list order decision. The move is animated with Reanimated layout transitions. Every change is saved straight away.
  Evidence: lint and typecheck pass. On the phone, with three items:
  - Tick the top item: it slides down to the bottom.
  - Restart the app: it is still ticked, and still at the bottom.
  - Untick it: it slides back to the top.
  - Restart again: it is unticked, and still at the top.
- [x] 4. **Remove.** Each row has a remove button, a trash icon with an accessibility label of "Remove <item name>". Tapping it deletes the item and saves the list.
  Evidence: lint and typecheck pass. On the phone, remove an item, then restart the app: the item stays gone, and the other items are unchanged.
- [x] 5. **Small finishing touches.** An empty list shows a short message, such as "Your list is empty". The Add button and the keyboard's return key both add the item. An item whose name is blank or only spaces is not added. Names are trimmed. The text field stays above the keyboard. Long names wrap onto more lines.
  Evidence: lint and typecheck pass. On the phone: with no items, the empty message shows. Tapping Add with a blank field adds nothing. Pressing return adds the item and clears the field. With the keyboard open, the field is visible. Check on both iOS and Android if there is a phone of each kind.
  Checked on iPhone only; there is no Android phone to test on.
- [x] 6. **Done check.** Run the "Done when" check above on a phone, and on a second platform if there is one. Set `Status: done`.
  Passed on iPhone on 2026-12-01. Not run on Android, as there is no Android phone to test on.

Commit after each step whose checks pass, as `AGENTS.md` asks.

## Risks

- The store build of Expo Go moves on to SDK 59 before v1 ships, and the project stops opening in it. Step 1 checks this on the phone. If it happens, run an SDK upgrade with the `expo-upgrade` skill as its own plan, then go on.
- A write is lost when the app is closed straight after a change. Every change is saved straight away, not batched. Handled in steps 3 and 4, whose checks restart the app straight after the change.
- The list flashes as empty at startup before the saved items load. The storage module reads the list with the kv-store's sync read before the first render. Handled in step 1, whose check looks at the list straight after it opens.
- Saved data that is broken or comes from a later format crashes the screen. The storage module treats a value that it cannot read as an empty list and does not throw. The key name includes a version (`v1`), so a later format can migrate. Handled in step 1.
- A ticked row jumps away under the user's thumb, and they tap the wrong item. The move is animated, so the eye can follow it. Handled in step 3.
- Removing the starter files breaks an import elsewhere. Handled in step 2 by the typecheck.

## Assumptions and open questions

- Assumption: a sync read of one small key at startup is fast enough not to be noticed. Step 1 proves it on the phone.
- Assumption: one phone, one person. Sharing the list between household members' phones needs a backend and sign-in, so it is left for a later plan.
- Open: web is not a target for v1. Making the app work on web later needs the expo-sqlite web setup (wasm and headers), or a web storage file.
- Open: "Clear ticked items", quantities and reordering are left for later versions.

## Decisions

- [Run in the store build of Expo Go on SDK 58](../decisions/2026-12-01-expo-go-sdk-58.md)
- [Store app data with expo-sqlite's kv-store](../decisions/2026-12-01-local-storage-expo-sqlite-kv-store.md)
- [Save the shopping list as one versioned JSON value](../decisions/2026-12-01-shopping-list-data-model.md)
- [One tab per household feature, starting with Shopping](../decisions/2026-12-01-navigation-tab-per-feature.md)
- [Shopping v1: ticked items stay in place, and items are removed with a button](../decisions/2026-12-01-shopping-v1-interactions.md) (partly replaced)
- [Shopping list order: new items at the top, ticked items at the bottom](../decisions/2026-12-01-shopping-list-order.md)
