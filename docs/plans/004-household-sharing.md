# 004 Share the shopping list with the household

Status: done

## Done when

1. On an iPhone in Expo Go, the app opens on an empty Shopping list. **The items that were saved on the phone before this plan are not imported: the shared list starts empty.** Add "Milk".
2. The Settings tab shows an invite code of 8 characters.
3. On the Android emulator in Expo Go, type that code in Settings and tap Join. Shopping now shows "Milk".
4. Tick "Milk" on the emulator: within about a second it is ticked on the iPhone. Add "Eggs" on the iPhone: it appears on the emulator.
5. On the emulator, type a wrong code six times in a row. The sixth try says that there were too many tries, and to try again later.
6. In the Convex dashboard, the empty household that the emulator made on its first launch is gone, along with its items. The iPhone's household is still there.
7. Close the app fully on both devices and open it again. Both are still in the same household, with "Milk" (ticked) and "Eggs".

Scope:

- Shopping keeps its look and its interactions (add, tick, remove, confetti, sphere). Only where the list is kept changes.
- A new Settings tab shows the invite code, and has a field and a Join button for someone else's code.
- No sign-in. Whoever holds the household ID can read and change that household's list.
- When a device joins another household, the household it leaves is deleted, along with its items, if no other device still uses it.
- Not in scope: a button to delete a household (see the decisions below), offline use, more than one list per household, and member names.

## Research

- How does Convex plug into an Expo app? Use `ConvexReactClient` with `process.env.EXPO_PUBLIC_CONVEX_URL` and `{ unsavedChangesWarning: false }`, inside a `ConvexProvider` in the root layout. `.env.local` already has `EXPO_PUBLIC_CONVEX_URL`, and `convex` 1.51.0 is installed. Sources: https://docs.expo.dev/guides/using-convex/, https://docs.convex.dev/quickstart/react-native
- Do changes show up on other devices straight away? Yes. "The `useQuery` hook makes your app automatically reactive: when the underlying data changes in your database, your component rerenders with the new query result." It returns `undefined` while loading, and `"skip"` turns it off. Source: https://docs.convex.dev/client/react
- What happens to a change made without a connection? The React client retries mutations until they are confirmed, and each mutation runs only once. The docs say nothing about keeping them across an app restart, so they are lost if the app is closed first. Source: https://docs.convex.dev/client/react
- Can a tick feel instant? Yes, with optimistic updates on the mutation (`withOptimisticUpdate`). Source: https://docs.convex.dev/client/react
- Is AsyncStorage in Expo Go on SDK 58? Yes: `@react-native-async-storage/async-storage` 2.2.0, "Included in Expo Go", with no config plugin. Its reads are async. Source: https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/
- Can a Convex mutation make an unguessable ID? Not provably. In queries and mutations, `Math.random()` is a "seeded" generator, so that functions stay deterministic. The docs do not say whether `crypto.getRandomValues` is cryptographically secure there. So the device makes the ID with `expo-crypto`. Source: https://docs.convex.dev/functions/runtimes
- Is an unguessable argument enough for access control without sign-in? Convex's best practices accept "a function argument that is unguessable (e.g. a UUID…)" for access checks. Source: https://docs.convex.dev/understanding/best-practices
- How does the rate limiter component work? The package is `@convex-dev/rate-limiter`, registered in `convex/convex.config.ts` with `defineApp()` and `app.use(rateLimiter)`. Limits are named, of kind "token bucket" or "fixed window", with `rate`, `period` and `capacity`. `limit(ctx, name, { key })` limits per key, and leaving out `key` makes one global limit. With `throws: true` it throws a `ConvexError` with `retryAfter`. Changes to the limits roll back if the mutation throws. Source: https://github.com/get-convex/rate-limiter
- Can expo-sqlite be removed? Plan 001's `src/features/shopping/storage.ts` is the only code that uses it, and its config plugin only sets build-time options. Source: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/
- What does the code have today? Shopping is in `src/features/shopping/`: `storage.ts` (the kv-store), `use-shopping-list.ts` (state, sort order, the `completions` counter), and `shopping-screen.tsx`. The tabs are in `src/components/app-tabs.tsx` (Shopping, Ideas). The root layout `src/app/_layout.tsx` already holds the splash screen with `preventAutoHideAsync`. `convex/` holds only `_generated/`. There are no tests. The checks are `npx expo lint` and `npx tsc --noEmit`, and `npx convex dev` (run by the user) reports errors in Convex functions.

## Data model

- `households`: `key` (the household ID, kept secret), `inviteCode`, `memberCount` (how many devices use it). Indexes `by_key` and `by_inviteCode`.
- `items`: `householdId`, `name`, `done`, `createdAt`. Index `by_household`.

Every public Convex function that reads or changes household data takes the household `key`. It looks the household up by `key` first, and does nothing more if the household does not exist. Item functions also check that the item belongs to that household.

## Steps

- [x] 1. **Prove that Convex, AsyncStorage and expo-crypto work in Expo Go, and create the household.** Run `npx expo install @react-native-async-storage/async-storage expo-crypto`. Add `ConvexProvider` to `src/app/_layout.tsx`. Add `convex/schema.ts` with the `households` table, and `convex/households.ts` with `create` (takes a key from the device, makes a unique invite code, and sets `memberCount` to 1) and `get` (takes the key, returns the invite code, or `null` when the household does not exist). Add `src/features/household/` with a storage module for the key and a `useHousehold` hook. On the first launch, the hook makes a key from 32 random bytes, saves it, and then creates the household. If `get` returns `null` for a saved key, it creates the household again with the same key, as an empty household. `create` does nothing for a key that is already in use. The splash screen stays up until the key is read from the phone, so it does not wait on the network. Add this line to the Rules in `AGENTS.md`: "Never run `eas env:pull`: it replaces `.env.local` and removes the Convex settings."
  Evidence: `npx convex dev` (in the user's terminal) shows no errors. Lint and typecheck pass. In the Convex dashboard, the `households` table has one row after the first launch on the emulator, and still one after a full restart.
  Passed on the Android emulator on 2026-12-01, checked with `npx convex data households`: one row (64-character key, invite code, `memberCount` 1) after the first launch, and the same single row after a full restart. On the way, the Convex project moved to the user's own team (see the decision).
- [x] 2. **Move the shopping list to Convex.** Add the `items` table and `convex/items.ts` with `list`, `add`, `toggle` and `remove`, each taking the household key. Rewrite `use-shopping-list.ts` to use `useQuery` and the mutations, with optimistic updates. Keep `sortForDisplay` and the `completions` counter, which goes up on the tap that ticks off the last item. Show nothing in the list while it loads, not "Your list is empty". Delete `storage.ts`, uninstall `expo-sqlite`, and remove its plugin from `app.json`. The shared list starts empty: the old items are not imported.
  Evidence: lint and typecheck pass. On the emulator: add, tick and remove work, and survive a restart. In the dashboard, the items are in the `items` table. Ticking the last item still plays the confetti once.
  Passed on the Android emulator on 2026-12-01. The list opened empty. Milk, Eggs and Bread were added, Eggs was ticked and moved down, and Bread was removed. `npx convex data items` showed Milk (not ticked) and Eggs (ticked). After a full restart, the list was the same. Ticking Milk, the last open item, played the confetti. The tick mutation is called `setDone`, and it takes the new value rather than flipping it, so two phones tapping at once agree.
- [x] 3. **Settings tab: invite code and Join.** Add `src/app/settings.tsx` (the screen lives in `src/features/household/`), and a Settings trigger with a gear icon in `app-tabs.tsx`. It shows the invite code, and has a code field and a Join button. Joining asks first: "Your current list will be replaced by the household's list." Add `convex.config.ts` with the rate limiter, and `households.join(code, key)`. It checks that the device's own household exists, then uses two limits: one per device (keyed by that device's household key, 5 tries per 10 minutes) and one for all devices together (100 tries per hour). Only then does it look up the code. It returns the joined household's key, which the device saves in place of its own. In the same mutation, it adds 1 to the joined household's `memberCount` and takes 1 from the old household's. When the old count reaches 0, it deletes the old household's items and then the household. Joining the household that the device is already in changes nothing. `households.create` gets a global limit too (for example 50 an hour), so that making new households to get fresh per-device tries does not help. Codes ignore case and spaces.
  Evidence: lint and typecheck pass. On the emulator and the iPhone: join with the right code, and both show the same list. A change on one shows on the other within about a second. Six wrong codes in a row show the "too many tries" message. In the dashboard, the household that the joining device left is gone, along with its items. Then the emulator joins a household that the iPhone still uses, and then leaves it again: that household is kept.
  Passed on the Android emulator on 2026-12-01. Households made from the terminal with `npx convex run` stood in for the second phone; the iPhone is checked in step 4.
  - The emulator joined household B by typing its code in lower case with a space. Shopping switched to B's list, and the emulator's old household was deleted with its items.
  - The terminal's copy of B joined household C. B was kept, with 1 member, because the emulator still used it.
  - The emulator then joined C. B was deleted, because the emulator had been its last device.
  - An item added to C from the terminal appeared on the emulator without a refresh.
  - Wrong codes 1 to 5 said "No household has that code". The sixth said "Too many tries. Try again in 1 minute."
  - The first join found a bug. The old household was deleted while its key was still in use on the device, so the app created it again (code `7XC4ABQJ`, left behind in the dev deployment). The fix: the app only creates a missing household if it has not seen that household exist in this session. The retest passed.
  - `join` returns a status instead of throwing, because a throw would roll back the rate-limit tokens. The per-device limit is keyed by the household's document ID, so the secret key is not stored in the rate limiter's table.
- [x] 4. **Done check.** Run the "Done when" check on the iPhone and the Android emulator. Set `Status: done`.
  Passed on 2026-12-01 on an iPhone and the Android emulator, both in Expo Go.
  - The iPhone opened on an empty list, without its old local items, and added Milk.
  - The emulator joined the iPhone's code, HUAF 94RE, and showed Milk.
  - Milk ticked on the emulator showed as ticked on the iPhone straight away, and Eggs added on the iPhone appeared on the emulator.
  - The sixth wrong code on the emulator was refused.
  - After a full restart of both, both showed Eggs and Milk (ticked), and the iPhone still showed HUAF 94RE. Convex showed the household with 2 members.
  - The emulator's first household was deleted when it first joined another one (step 3). The household it left in this step, a test household from step 3, was kept, because test "devices" from the terminal still counted as its members.

UI changes are checked with agent-device on the Android emulator in Expo Go, as `AGENTS.md` asks. The iPhone checks are for the user to do. Commit after each step whose checks pass.

## Risks

- Someone guesses an invite code. There are 31^8, about 8.5 × 10¹¹, codes (no 0/O, 1/I/L). The global limit allows about 876,000 tries a year, so with 1,000 households the chance of any hit in a year is under 0.1%. Handled in step 3.
- Someone uses up the global limit, and real joins fail for up to an hour. Accepted, because it only blocks joining, not the list. The message says to try again later. Handled in step 3.
- The device key is the rate-limit key, so a new household gives fresh tries. The global limits on joining and on creating cap this. Handled in step 3.
- With no connection, the list does not load, and changes are lost if the app is closed before it reconnects. Accepted for now (see open questions). The loading state in step 2 makes it visible.
- The async read of the key makes the screen flash at startup. The splash screen stays up until the key is known. Handled in step 1.
- Typecheck fails until `convex/_generated` matches the new functions. The user's `npx convex dev` writes it. Each step asks the user to confirm that it pushed without errors before the checks run. Handled in steps 1 to 3.
- The member count can only drift upwards. A device that loses its key, through a reinstall or cleared data, never says that it has left. Its household is then kept when it could have been deleted, which is the safe way to go wrong. A household is never deleted while a device still uses it. Handled in step 3.
- The emulator and the iPhone use the same Convex dev deployment, so test households pile up there. Harmless. They can be removed in the dashboard.

## Assumptions and open questions

- Assumption: `expo-crypto` is in the store build of Expo Go on SDK 58. Step 1 proves it.
- Assumption: one dev deployment is fine for the family for now. Nothing in this plan deploys to Convex production.
- Open: a household whose only device loses its key (a reinstall, or cleared data) stays in Convex, because nothing tells Convex that it is unused. Fine for one family. Remove it in the dashboard if needed.
- Open: offline use.
- Fixed on 2026-12-01: `EXPO_PUBLIC_CONVEX_URL` in the development, preview and production EAS environments now points at `diligent-mosquito-141`, in place of the old `cool-wildebeest-247` that Expo's Convex integration had set.
- Open: all three EAS environments use the Convex dev deployment, as they did before. A production build would share its data with Expo Go, and would get each function change as soon as `npx convex dev` pushes it. Before a production build, decide whether to make a Convex production deployment.

## Decisions

- [Keep the shopping list in Convex, and the household ID in AsyncStorage](../decisions/2026-12-01-shared-list-in-convex.md)
- [The device makes the household ID with expo-crypto](../decisions/2026-12-01-household-id-from-device.md)
- [Join with an invite code, limited per device and for all devices](../decisions/2026-12-01-invite-code-rate-limits.md)
- [Settings is a tab](../decisions/2026-12-01-settings-tab.md)
- [The shared list starts empty](../decisions/2026-12-01-shared-list-starts-empty.md)
- [No way to delete a household in the app](../decisions/2026-12-01-no-household-delete.md)
- [Use a Convex project in the user's own team](../decisions/2026-12-01-convex-project-in-own-team.md)
- [Delete a household when its last device leaves it](../decisions/2026-12-01-delete-household-when-last-device-leaves.md)
