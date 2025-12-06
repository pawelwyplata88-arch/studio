# Wyplatanki - Aplikacja do rezerwacji

To jest aplikacja stworzona w Next.js i Firebase, która pozwala użytkownikom przeglądać i rezerwować ręcznie robione przedmioty, takie jak pluszowe zabawki i kocyki.

## Funkcjonalności

- **Logowanie:** Użytkownicy mogą logować się za pomocą prostego systemu haseł.
- **Panel administratora:** Specjalny widok dla administratora do zarządzania przedmiotami i rezerwacjami.
- **Dodawanie/Edycja/Usuwanie przedmiotów:** Administrator może zarządzać listą dostępnych produktów.
- **System rezerwacji:** Użytkownicy mogą rezerwować przedmioty, wybierając dostępne opcje (np. kolor).
- **Lista rezerwacji:** Administrator widzi wszystkie złożone rezerwacje.

## Technologia

- **Framework:** Next.js (App Router)
- **Baza danych:** Firebase Firestore
- **Uwierzytelnianie:** Firebase Authentication
- **Stylizacja:** Tailwind CSS & shadcn/ui
- **Hosting:** Przygotowane do wdrożenia na Vercel

## Uruchomienie lokalne

1. Sklonuj repozytorium.
2. Zainstaluj zależności: `npm install`
3. Uruchom serwer deweloperski: `npm run dev`

Aplikacja będzie dostępna pod adresem `http://localhost:9002`.

## Wdrożenie na Vercel

Aby wdrożyć aplikację, postępuj zgodnie z instrukcjami w dokumentacji Vercel. Pamiętaj o dodaniu niezbędnych zmiennych środowiskowych dla Firebase (`FIREBASE_SERVICE_ACCOUNT` oraz kluczy publicznych).