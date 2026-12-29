# Radar Przetargów

Aplikacja, która zbiera polskie przetargi publiczne z wielu źródeł w jedną listę i pomaga zdecydować, którymi warto się zająć. Szczególnie wyróżnia zamówienia na meble.

![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?logo=githubactions&logoColor=white)

> Kod projektu jest prywatny. Tutaj jest opis i kilka wybranych fragmentów.

![Strona główna Radaru Przetargów](zrzuty/start.png)

## Problem

Ogłoszenia są rozsiane po Biuletynie Zamówień Publicznych, TED, e-Zamówieniach, Bazie Konkurencyjności, platformach zakupowych i tysiącach stron BIP. Małe zamówienia często widać tylko w BIP-ie urzędu. To samo postępowanie bywa w kilku miejscach naraz, a najważniejsze warunki są dopiero w załącznikach.

## Co robi

| Funkcja | Opis |
|---|---|
| **Jedna lista** | Łączy ogłoszenia z wielu źródeł i scala powtórki w jeden przetarg. |
| **Ocena 1–5** | Sprawdza, na ile przetarg dotyczy mebli, i podaje powód oceny. |
| **Gotowe widoki** | Najlepsze, pilne, nowe, małe zamówienia z BIP-ów i meble tapicerowane. |
| **Warunki z dokumentów** | Wyciąga z SWZ i załączników m.in. wadium, termin, płatność, gwarancję i kary, razem z cytatem i stroną. |
| **Pilnowanie zmian** | Powiadamia o nowych plikach, odpowiedziach na pytania i przesuniętych terminach. |
| **Prowadzenie sprawy** | Tablica Kanban, kalendarz terminów, zadania i notatki. |

## Jak to wygląda

Zrzuty pokazują aplikację na zmyślonych danych. Przetargi, instytucje, kwoty, terminy i zapisane widoki są przykładowe.

**Lista przetargów z ocenami i statusami**

![Lista przetargów](zrzuty/lista.png)

**Warunki wyciągnięte z dokumentów, z cytatem i stroną**

![Karta przetargu z warunkami z dokumentów](zrzuty/karta.png)

**Tablica Kanban**

![Tablica Kanban](zrzuty/kanban.png)

**Kalendarz terminów**

![Kalendarz terminów](zrzuty/kalendarz.png)

**Wersja na telefon**

<img src="zrzuty/telefon.png" alt="Lista przetargów na telefonie" width="320">

## Skala

Stan na 28 grudnia 2026:

| Jednostki publiczne w rejestrze BIP | Czytane bezpośrednio | Razem z pokrytymi przez gminę lub centrum usług wspólnych | Gminy i powiaty |
|:---:|:---:|:---:|:---:|
| **23 800** | **70%** | **85%** | **99%** |

## Jak to działa

```mermaid
flowchart LR
  A["BZP, TED, e-Zamówienia,<br/>Baza Konkurencyjności"] --> K
  B["Platformy zakupowe"] --> K
  C["Strony BIP"] --> K
  K["Kolektor<br/>Python + GitHub Actions"] --> D["Repozytorium danych"]
  D --> W["Aplikacja webowa<br/>Next.js + PostgreSQL"]
  W --> U["Lista, warunki,<br/>alerty, Kanban"]
```

1. **Kolektor** codziennie czyta źródła, ujednolica ogłoszenia, usuwa powtórki i wystawia oceny.
2. **Repozytorium danych** przechowuje wynik. Kolektor i aplikacja działają niezależnie od siebie.
3. **Aplikacja** pobiera gotowe dane, czyta dokumenty i dokłada decyzje użytkownika.

## Ciekawsze decyzje

- **Reguły zamiast płatnego AI.** Ocena i odczyt dokumentów nic nie kosztują za zapytanie, a każdy wynik da się wyjaśnić.
- **„Nie znaleziono” to nie „nie wymaga się”.** Aplikacja rozróżnia te dwie sytuacje, bo pomyłka mogłaby kosztować odrzucenie oferty.
- **Import nie nadpisuje decyzji.** Statusy, notatki i oceny ręczne są w osobnych tabelach. Gdy dwa ogłoszenia okazują się tym samym przetargiem, decyzje przechodzą na wspólny wpis.
- **Słowo „fotel” nie wystarcza.** Reguły patrzą na kontekst, żeby odróżnić fotel wypoczynkowy od dentystycznego albo samochodowego.
- **Logowanie bez hasła.** Można używać Face ID lub Touch ID, a w bazie zostaje tylko klucz publiczny.

## Zbudowane z pomocą AI

Kod powstał we współpracy ze sztuczną inteligencją, głównie z Claude.

- **Moja część:** pomysł, wymagania, wybór źródeł i priorytetów, decyzje o działaniu aplikacji oraz sprawdzanie wyników.
- **Część AI:** pisanie kodu i testów, analiza błędów i propozycje rozwiązań.

Sama aplikacja nie korzysta z płatnego AI. Oceny i odczyt dokumentów działają na regułach.

## Technologie

- **Aplikacja:** Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **Baza:** PostgreSQL, Drizzle ORM
- **Dokumenty:** unpdf, word-extractor, fflate
- **Logowanie:** SimpleWebAuthn (passkeys)
- **Kolektor:** Python, GitHub Actions

## Fragmenty kodu

| Plik | Co pokazuje |
|---|---|
| [`ocena.ts`](fragmenty/ocena.ts) | Ocena przetargu wraz z uzasadnieniem |
| [`tapicerka.ts`](fragmenty/tapicerka.ts) | Rozpoznawanie mebli tapicerowanych po kontekście |
| [`karta-swz.ts`](fragmenty/karta-swz.ts) | Wyciąganie warunków z dokumentów |
| [`import-bez-nadpisywania.ts`](fragmenty/import-bez-nadpisywania.ts) | Import, który zachowuje decyzje użytkownika |

Fragmenty są skrócone i nie uruchomią się samodzielnie.

## Ograniczenia

- Ocena jest podpowiedzią. Przed złożeniem oferty trzeba przeczytać dokumenty.
- Skanów bez warstwy tekstowej aplikacja nie odczyta i informuje o tym.
- Z części platform dokumenty trzeba dodać ręcznie.

---

© 2026 [XNizi](https://github.com/XNizi). Wszelkie prawa zastrzeżone.
