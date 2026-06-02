# Flashly

Flashly to aplikacja webowa do nauki słówek z wykorzystaniem fiszek, kolekcji tematycznych, historii sesji oraz algorytmu powtórek inspirowanego SM-2.

## Technologie

- React 19
- Vite 7
- React Router DOM 6
- Tailwind CSS 3
- Supabase (Auth + PostgreSQL)
- Vitest 4 (testy jednostkowe)
- Lucide React (ikony)

## Uruchomienie lokalne

1. Zainstaluj zależności:

   ```bash
   npm install
   ```

2. Utwórz plik `.env` na podstawie `.env.example` i uzupełnij dane projektu Supabase:

   ```bash
   VITE_SUPABASE_URL=
   VITE_SUPABASE_PUBLISHABLE_KEY=
   ```

3. W Supabase uruchom skrypt SQL z pliku `supabase/schema.sql`.

4. W panelu Supabase sprawdź `Authentication -> Providers -> Email`.
   Do lokalnego demo najprościej wyłączyć `Confirm email`, wtedy rejestracja od razu tworzy sesję.

5. Uruchom aplikację:

   ```bash
   npm run dev
   ```

6. Wersję produkcyjną można sprawdzić poleceniem:

   ```bash
   npm run build
   ```

## Struktura

- `src/context` - globalny stan aplikacji i integracja zapisu z Supabase.
- `src/pages` - główne widoki aplikacji.
- `src/components` - komponenty interfejsu.
- `src/services` - operacje na Supabase.
- `src/utils` - logika dat, statystyk i powtórek.
- `supabase/schema.sql` - schemat bazy danych, indeksy i polityki RLS.

## Uwagi

Plik `.env` jest ignorowany przez git i nie powinien być dołączany do repozytorium ani przekazywany publicznie.
Logowanie działa przez Supabase Auth z email i hasłem. Rekordy są filtrowane przez RLS po `auth.uid()`.
