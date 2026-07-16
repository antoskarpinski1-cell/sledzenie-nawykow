# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project overview

"Nawyki" (Polish for "Habits") is an Expo / React Native habit tracker. All UI copy is in Polish — keep new user-facing strings in Polish, matching the existing tone. There is no backend: all state is persisted locally via AsyncStorage.

## Commands

```bash
npm install          # install dependencies
npm run start         # expo start — dev server, choose platform from the CLI menu
npm run android        # expo start --android
npm run ios            # expo start --ios
npm run web             # expo start --web
npm run lint              # expo lint (eslint-config-expo flat config)
npm run reset-project       # scripts/reset-project.js — moves starter code aside; not relevant to this app's ongoing development
```

There is no test suite configured in this repo.

## Architecture

**Routing**: expo-router, but the routed tree lives at `src/app` rather than the conventional root-level `app/` (Expo resolves `src/app` automatically when present). Path aliases: `@/*` → `src/*`, `@/assets/*` → `assets/*` (see [tsconfig.json](tsconfig.json)). Root [src/app/_layout.tsx](src/app/_layout.tsx) wraps everything in a `Stack` (headers hidden) plus `HabitsProvider`.

Screen flow, all under [src/app](src/app):
- `index.tsx` — splash gate. Plays the intro animation/chime, checks `ONBOARDING_COMPLETE_KEY` in AsyncStorage, then routes to either `/home` or `/onboarding/pick`.
- `onboarding/pick.tsx` — grid of suggested habits from [src/constants/suggested-habits.ts](src/constants/suggested-habits.ts) (min 3 required to continue); countable habits (e.g. water) get a target-per-day stepper. Selection is staged into `PENDING_HABITS_KEY`, not written to the real habits store yet.
- `onboarding/loading.tsx` — reads the pending selection, materializes it into the real `Habit[]` list under `HABITS_STORAGE_KEY`, sets `ONBOARDING_COMPLETE_KEY = 'true'`, clears the pending key, then routes to `/home`.
- `(tabs)/` — the post-onboarding destination; `/home` resolves into this group (route groups don't appear in the URL). [src/app/(tabs)/_layout.tsx](src/app/(tabs)/_layout.tsx) defines a bottom tab bar with 4 screens:
  - `home.tsx` — main daily habit list/tracker ("Dziś"). Renders `HabitRow`s and a `ProgressRing`, fires `ConfettiBurst` + haptics + a sound when all habits are done for the day, and hosts the reminder time-picker. "Wybierz nawyki od nowa" wipes `ONBOARDING_COMPLETE_KEY` + `HABITS_STORAGE_KEY` and sends the user back through onboarding. "Dodaj nawyk" pushes `/add-habit`.
  - `challenges.tsx` — "Wyzwania": a daily + monthly global challenge card (see Challenges below) plus a list of per-habit streak-milestone `HabitChallengeCard`s.
  - `stats.tsx` — "Statystyki": per-habit completion history (day/week/month) plus the special-badges grid.
  - `friends.tsx` — "Znajomi": placeholder screen, no functionality yet (requires an account that doesn't exist).
- `add-habit.tsx` — plain stack screen pushed from home; "Sugerowane" (pick from `SUGGESTED_HABITS`) or "Własny" (custom name/target/unit/icon/color) modes. Caps the list at `MAX_HABITS = 15`.
- `edit-habit/[id].tsx` — dynamic route to edit or delete an existing habit (cancels any scheduled reminder on delete).

All AsyncStorage key names are centralized in [src/constants/storage-keys.ts](src/constants/storage-keys.ts) (`ONBOARDING_COMPLETE_KEY`, `PENDING_HABITS_KEY`, `DAILY_CHALLENGE_CLAIMS_KEY`, `MONTHLY_CHALLENGE_CLAIMS_KEY`) — **except** `HABITS_STORAGE_KEY`, which is still defined inside [src/hooks/use-habits.tsx](src/hooks/use-habits.tsx) rather than that file; reuse these constants rather than hardcoding key strings, and don't "fix" the inconsistency without asking first.

**State**: no global state library. [src/hooks/use-habits.tsx](src/hooks/use-habits.tsx) is a React Context provider (`HabitsProvider`/`useHabits()`) — deliberately not a bare hook, so `home`, `stats`, `challenges`, and `add-habit`/`edit-habit` all share one in-memory habit list instead of independent stale reads. `Habit` supports countable habits via `targetPerDay`/`unit`/`progress` (per-date tap counts), plus `reminderTime`/`notificationId`. `incrementToday`/`decrementToday` handle countable taps and derive `completedDates` from progress vs. target. `getStreak(completedDates)` (same file) computes a habit's current-day streak and is reused by stats/challenges/badges.

Two more hooks extend habit state: [src/hooks/use-daily-challenge.ts](src/hooks/use-daily-challenge.ts) and [src/hooks/use-monthly-challenge.ts](src/hooks/use-monthly-challenge.ts) each deterministically pick one challenge from a fixed pool, seeded by a hash of the date/month (so it's the same challenge for everyone that day/month, not random), and persist claims to their respective `*_CLAIMS_KEY`. [src/hooks/use-habit-reminders.ts](src/hooks/use-habit-reminders.ts) wraps `expo-notifications` (schedule/cancel a daily-repeating reminder per habit); it no-ops on web and doesn't touch AsyncStorage directly — reminder state rides on the `Habit` object itself.

**Challenges system** (three layers, mostly derived/stateless):
1. Global daily/monthly challenges (above) — one rotating challenge per day/month, claimable once its condition is met.
2. Per-habit streak milestones — [src/constants/challenge-tiers.ts](src/constants/challenge-tiers.ts) defines fixed tiers (3-day/common, 7-day/rare, 30-day/legendary); [src/constants/challenge-phrasing.ts](src/constants/challenge-phrasing.ts) picks a grammar template per habit (hashed by habit id) so titles read naturally in Polish regardless of habit name; rendered by [src/components/habit-challenge-card.tsx](src/components/habit-challenge-card.tsx).
3. Special badges — [src/constants/special-badges.ts](src/constants/special-badges.ts) defines 8 one-off achievements, each with an `isUnlocked(habits, context)` predicate computed live from habit data (no separate "earned" persistence).

**Theming**: [src/constants/theme.ts](src/constants/theme.ts) intentionally uses the *same* palette for `Colors.light` and `Colors.dark` (single fixed dark theme app-wide, regardless of system scheme) — don't "fix" this into a real light mode without asking. It also holds `Fonts`, a `Spacing` scale, and layout constants (`MaxContentWidth`, `BottomTabInset`). [src/hooks/use-theme.ts](src/hooks/use-theme.ts) resolves colors via `useColorScheme`; `ThemedText`/`ThemedView` ([src/components](src/components)) consume it through a `themeColor`/`type` prop rather than inline hex values — follow that pattern for new UI. Two adjacent files serve different purposes: [src/constants/palette.ts](src/constants/palette.ts) holds accent/decorative colors for habit content (`ACCENT_SWATCHES`, `RING_GRADIENT`, `GOLD`), and [src/constants/icon-palette.ts](src/constants/icon-palette.ts) holds the Ionicons glyph set offered in `IconPicker`.

**Sound**: [src/hooks/use-sound-effect.ts](src/hooks/use-sound-effect.ts) wraps `expo-audio`'s `useAudioPlayer` and swallows playback errors (autoplay-blocking browsers etc.) — treat that as intentional, not a bug to "fix" with error surfacing. WAV assets under `assets/sounds/` are generated by [scripts/generate-sounds.js](scripts/generate-sounds.js), a dependency-free Node script (pure additive sine synthesis, no npm package) — run it manually with `node scripts/generate-sounds.js`; there is no npm script wrapping it.

**Animations**: `react-native-reanimated` (shared values + `withTiming`) drives the splash zoom/glow, onboarding selection badges, and newer pieces like `ProgressRing`, `ConfettiBurst`, `AmbientFallingIcons`, and `LoadingGear` — follow the existing shared-value/`useAnimatedStyle` pattern rather than the `Animated` API from `react-native`.

TypeScript is `strict: true`. There's no NativeWind/Tailwind despite `src/global.css` — that file only defines CSS custom properties for web font stacks, consumed via `Fonts.web` in `theme.ts`.
