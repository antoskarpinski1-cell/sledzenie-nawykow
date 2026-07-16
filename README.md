# Nawyki

Prosta aplikacja mobilna (Expo / React Native) do śledzenia codziennych nawyków — bez konta, bez backendu, wszystko zapisywane lokalnie na urządzeniu.

## Funkcje

- **Onboarding** — wybór minimum 3 nawyków z listy sugestii (z ikonami i kategoriami) lub dodanie własnych; nawyki policzalne (np. picie wody) mają dzienny cel.
- **Dziś** — lista nawyków na dany dzień z zaznaczaniem wykonania, pierścieniem postępu, dźwiękami i konfetti po ukończeniu wszystkich nawyków, oraz przypomnieniami (powiadomienia push) o wybranej porze.
- **Wyzwania** — codzienne i miesięczne wyzwanie (losowane deterministycznie, takie samo dla wszystkich danego dnia/miesiąca) do odebrania po spełnieniu warunku, plus wyzwania oparte na seriach (streak) dla każdego nawyku z poziomami (pospolite / rzadkie / legendarne).
- **Statystyki** — historia wykonania nawyków (dzień/tydzień/miesiąc) oraz plakietki specjalne za różne osiągnięcia.
- **Znajomi** — zakładka na przyszłość (wymaga konta, obecnie niedostępna).

Cała aplikacja jest w języku polskim i działa w jednym, stałym ciemnym motywie.

## Stack technologiczny

- [Expo](https://expo.dev) / React Native + [expo-router](https://docs.expo.dev/router/introduction/) (routing oparty na plikach)
- TypeScript (`strict`)
- Stan lokalny przez `@react-native-async-storage/async-storage`, bez zewnętrznego state managera
- `react-native-reanimated`, `react-native-svg` — animacje i pierścień postępu
- `expo-audio`, `expo-haptics`, `expo-notifications` — dźwięki, wibracje i przypomnienia

## Uruchomienie

```bash
npm install
npm run start      # uruchamia Expo dev server (wybór platformy z CLI)
npm run android     # uruchamia na Androidzie
npm run ios         # uruchamia na iOS
npm run web         # uruchamia w przeglądarce
npm run lint        # eslint (eslint-config-expo)
```

Wymagana jest [aplikacja Expo Go](https://expo.dev/go) lub emulator/symulator.

## Struktura projektu

```
src/app/            # ekrany (expo-router), w tym grupa (tabs) z dolną nawigacją
src/components/      # komponenty UI wielokrotnego użytku
src/hooks/           # logika stanu (nawyki, wyzwania, przypomnienia, dźwięki)
src/constants/        # motyw, palety kolorów/ikon, dane wyzwań i sugerowanych nawyków
scripts/generate-sounds.js   # generuje efekty dźwiękowe (WAV) bez zewnętrznych zależności
```

Więcej szczegółów architektury znajduje się w [CLAUDE.md](CLAUDE.md).
