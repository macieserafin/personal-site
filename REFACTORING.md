# Plan refaktoryzacji personal-site

## 1. Kontekst i cel

`personal-site` to aplikacja Next.js 16 z React 19 i TypeScript, eksportowana do statycznych plików i publikowana na GitHub Pages. Oprócz stron i sekcji portfolio kod zawiera wspólną powłokę interfejsu z zarządzaniem oknami, dockiem, terminalem, wyszukiwaniem oraz danymi odświeżanymi w przeglądarce.

Dotychczasowa struktura jest przejrzysta jak na wielkość projektu. Routing, sekcje, dane i podstawowa logika mają osobne katalogi. Istnieją modele TypeScript, wydzielony reducer okien, parser ERD oraz moduły do obsługi cache i źródeł danych. Te elementy stanowią fundament dalszych prac.

Wraz z rozwojem strony niektóre komponenty i providery zaczęły przejmować dodatkowe odpowiedzialności. Dane i konfiguracje częściowo się powielają, a zależności między warstwami utrudniają lokalizowanie właściwego miejsca do wprowadzenia zmiany.

**Celem refaktoryzacji jest uproszczenie kodu i przygotowanie projektu do dalszego rozwoju przy możliwie małym koszcie utrzymania.** Dotyczy to organizacji plików, granic odpowiedzialności, modelu danych, zależności i spójności implementacji.

Kryterium poprawności wszystkich etapów stanowi zachowanie obecnych treści, wyglądu, tras, interakcji i sposobu publikowania strony.

### Punkt wyjścia

- Audyt architektury stanu repozytorium z commita `e91a995` obejmował 110 plików `.ts` i `.tsx` oraz 242 lokalne zależności. Analiza statycznych importów nie wykazała cykli.
- Commit `08cb189` na gałęzi `simplify-test-suite` upraszcza zestaw testów i konfigurację CI. Roadmapa uwzględnia ten stan jako podstawę kolejnych prac.
- Po uproszczeniu pozostało 35 testów jednostkowych w czterech plikach. Obejmują dane live, cache, parser i geometrię ERD oraz fuzzy search.
- `npm run check` oraz statyczny build z zapisanymi danymi zakończyły się pomyślnie. CI sprawdza pull requesty, a wdrożenie wykonuje dodatkowo pełny build ze snapshotem.

## 2. Stan przed refaktoryzacją i obszary do poprawy

Opis dotyczy tagu `pre-refactoring`. Aktualną strukturę opisuje [`web/README.md`](web/README.md).

```text
web/
├── app/                 # Routing, kompozycja strony, metadane
├── public/              # Zasoby statyczne
├── scripts/             # Snapshot danych przed buildem
├── postcss/             # Konfiguracja przeliczania jednostek CSS
├── src/
│   ├── components/
│   │   ├── os/          # Powłoka interfejsu i stan aplikacji
│   │   ├── sections/    # Sekcje portfolio
│   │   ├── seo/         # Reprezentacje dla wyszukiwarek
│   │   └── ui/          # Współdzielone komponenty
│   ├── content/         # Dane, teksty i część implementacji okien
│   ├── hooks/           # Hooki współdzielone
│   └── lib/             # Logika aplikacji i operacje przeglądarkowe
└── tests/unit/          # Celowo ograniczony zestaw testów
```

| Problem                             | Przykłady                                                                       | Konsekwencja                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Powielanie danych                   | `Hero.tsx`, `Game.tsx`, `digest.ts`, dane kontaktowe w wielu modułach           | Synchronizowanie kilku plików przy jednej aktualizacji                             |
| Mieszanie danych i renderowania     | `content/pages.tsx`, kolory CSS i klucze okien w `projects.ts`                  | Zależności warstwy danych od komponentów i mechanizmów UI                          |
| Rozbudowany kontekst aplikacji      | `OsProvider.tsx`                                                                | Wspólny cykl aktualizacji stanu okien, bootowania, terminala i wyszukiwania        |
| Rozproszona konfiguracja            | `Dock.tsx`, `Menubar.tsx`, `useSpotlightItems.ts`, terminal i routing projektów | Kilka miejsc wymagających aktualizacji po dodaniu sekcji, projektu lub komendy     |
| Niespójne zarządzanie oknami        | `Finder` używa `useSectionWindow`, ERD implementuje podobną logikę samodzielnie | Dublowanie zachowań i obsługi zdarzeń                                              |
| Duże komponenty                     | `ErdWindow.tsx`, `Dock.tsx`, `Terminal.tsx`                                     | Wiele niezależnych odpowiedzialności w jednym pliku                                |
| Zależności współdzielonego UI       | `OpenButton`, `StatusDot`, `CountUp`, `LiveText`                                | Komponenty prezentacyjne znają stan konkretnych modułów                            |
| Rozproszone zasady stylów i zasobów | `globals.css`, CSS Modules, style inline, `public/`                             | Utrudniona orientacja w tym, który moduł jest właścicielem danego stylu lub zasobu |
| Dane generowane podczas budowania   | `scripts/snapshot.ts` zapisuje pliki w `src/content/`                           | Build może zmieniać pliki przechowywane w Git                                      |

## 3. Zasady architektury docelowej

- `app/` pozostaje punktem wejścia Next.js i odpowiada za routing, layout, metadane i kompozycję widoków.
- Komponenty sekcji pozostają pogrupowane tematycznie. Części złożonych sekcji można wydzielać lokalnie w ich katalogach.
- `content/` przechowuje deklaratywne dane i ich modele, dostępne także dla generatorów SEO oraz terminala.
- `features/` grupuje większe moduły współdzielone przez różne sekcje, np. zarządzanie oknami i dane live. Każdy moduł przechowuje zależne od siebie komponenty, hooki, stan i logikę.
- `components/ui/` zawiera komponenty prezentacyjne z jasno zdefiniowanymi propsami. Integracje z konkretnym stanem należą do odpowiedniego modułu.
- `lib/` zawiera wspólną, niezależną logikę. Logika używana wyłącznie przez konkretny moduł może być utrzymywana w tym module.
- Wspólne modele i identyfikatory mają jedno źródło prawdy. Różne prezentacje tych samych danych korzystają z tych modeli.
- Każdy komponent kliencki ma uzasadnioną granicę `use client`. Kod i dane wykorzystywane przez statyczny build pozostają dostępne również poza przeglądarką.

### Przykładowa struktura docelowa

Drzewo przedstawia kierunek reorganizacji. Katalogi mają powstawać wraz z wydzielaniem rzeczywistych odpowiedzialności opisanych w roadmapie.

```text
web/
├── app/
├── public/
├── scripts/
├── postcss/
├── src/
│   ├── components/
│   │   ├── sections/
│   │   │   ├── hero/
│   │   │   ├── projects/
│   │   │   ├── serwio/
│   │   │   │   └── erd/
│   │   │   └── ...
│   │   ├── seo/
│   │   └── ui/
│   ├── features/
│   │   ├── desktop/
│   │   ├── boot/
│   │   ├── windows/
│   │   ├── dock/
│   │   ├── terminal/
│   │   ├── spotlight/
│   │   └── live-data/
│   ├── content/
│   │   ├── profile.ts
│   │   ├── projects.ts
│   │   ├── site.ts
│   │   └── ...
│   ├── hooks/
│   ├── lib/
│   └── styles/
└── tests/unit/
```

## 4. Roadmapa

| Etap | Zakres                                            | Priorytet | Nakład | Zależność | Status                                |
| ---- | ------------------------------------------------- | --------- | ------ | --------- | ------------------------------------- |
| 0    | Audyt, uproszczenie testów i przygotowanie bazy   | Wysoki    | Mały   | —         | Ukończony (PR 1, `43cc235`)           |
| 1    | Centralizacja danych                              | Wysoki    | Średni | 0         | Ukończony                             |
| 2    | Rejestr i widoki okien                            | Wysoki    | Średni | 1         | Ukończony                             |
| 3    | Podział stanu aplikacji i wspólna obsługa okien   | Wysoki    | Duży   | 2         | Ukończony                             |
| 4    | Nawigacja, terminal i wyszukiwanie                | Średni    | Średni | 1–3       | Ukończony                             |
| 5    | Wydzielenie obsługi danych live                   | Średni    | Średni | 1–3       | Ukończony                             |
| 6    | Podział złożonych komponentów i uporządkowanie UI | Średni    | Duży   | 2–5       | Ukończony                             |
| 7    | Style, zasoby i dane generowane                   | Niski     | Średni | 6         | Ukończony                             |
| 8    | Końcowy przegląd i dokumentacja architektury      | Średni    | Mały   | 1–7       | Ukończony                             |

Nakład jest orientacyjny i opisuje względną wielkość zmian w kodzie. Każdy etap powinien zakończyć się działającym, możliwym do osobnego sprawdzenia stanem projektu. W etapie 7 zadania można realizować wybiórczo, zależnie od korzyści dla utrzymania kodu.

### Etap 1 — Centralizacja danych

**Cel** – jedna aktualizacja danych powinna mieć jedno wiarygodne miejsce w kodzie.

Główne pliki to [`content/site.ts`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/content/site.ts), [`content/projects.ts`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/content/projects.ts), [`content/readme.ts`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/content/readme.ts), [`content/digest.ts`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/content/digest.ts), komponenty sekcji, `app/layout.tsx` i moduł SEO.

- [x] Wydzielić wspólne dane profilu, kontaktu i adresu strony, korzystając z istniejącej definicji `CONTACT`.
- [x] Zastąpić powtarzające się adresy repozytoriów, linki do aplikacji i zasobów odwołaniami do istniejących danych projektów.
- [x] Przenieść wspólne fragmenty opisów sekcji i `digest.ts` do deklaratywnych danych. Tam, gdzie JSX wymaga linków lub wyróżnień, zastosować prostą reprezentację umożliwiającą zarówno renderowanie, jak i zapis tekstowy.
- [x] Ujednolicić rejestr projektów i powiązania z `project-pages.ts`. Uporządkować identyfikatory projektów i statusy oraz typy kluczy powiązanych zasobów.
- [x] Rozdzielić właściwości danych projektów od kolorów CSS i innych informacji używanych wyłącznie do prezentacji.
- [x] W razie wzrostu katalogu projektów podzielić deklaracje na grupy, zachowując jeden publiczny rejestr i istniejące funkcje dostępu. _Pominięte świadomie, zob. dziennik._

**Kryterium ukończenia** – główna sekcja projektu, okna, terminal, wyszukiwanie, routing oraz generatory SEO czerpią wspólne informacje z jednego modelu. Metadane, sitemap i eksport tekstowy zachowują dotychczasowe adresy i treść.

### Etap 2 — Rejestr i widoki okien

**Cel** – oddzielić definicje danych od kodu odpowiedzialnego za otwieranie i renderowanie okien.

Głównym punktem wyjścia jest [`content/pages.tsx`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/content/pages.tsx). Moduł zawiera `PAGES`, `projectPage()`, `imageWindow()` i `resolveWindow()`, a jego funkcje są wykorzystywane przez Desktop, Dock i Menubar.

- [x] Utworzyć moduł `features/windows/` i przenieść tam rejestr oraz logikę rozwiązywania kluczy okien.
- [x] Wydzielić wspólną prezentację okna projektu i okna obrazu. Widoki dedykowane, np. README, certyfikat czy narzędzia Sisyphus, umieścić w komponencie odpowiadającym za dany widok.
- [x] Rozdzielić metadane okna potrzebne w docku i menubarze od renderowania jego zawartości.
- [x] Wprowadzić typowane identyfikatory okien na podstawie projektów, okien specjalnych i istniejących prefiksów. Uwzględnić dodatkowy argument `item` dla galerii i kolekcji.
- [x] Ujednolicić użycie identyfikatorów w `OpenButton`, Docku, terminalu, Spotlight i komponentach sekcji.

**Kryterium ukończenia** – warstwa `content/` ma deklaratywny charakter. Widoki są utrzymywane w modułach prezentacyjnych, a dodanie standardowego projektu wymaga aktualizacji przede wszystkim katalogu projektów. Niepoprawny statyczny klucz okna jest wykrywany przez TypeScript.

### Etap 3 — Podział stanu aplikacji i obsługa okien

**Cel** – ograniczyć odpowiedzialności globalnego stanu i ujednolicić mechanizmy okien.

Punkt wyjścia stanowią [`OsProvider.tsx`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/components/os/OsProvider.tsx), [`lib/windows.ts`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/lib/windows.ts), [`Desktop.tsx`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/components/os/Desktop.tsx), [`WindowResize.tsx`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/components/os/WindowResize.tsx) oraz [`useSectionWindow.ts`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/hooks/useSectionWindow.ts).

- [x] Wydzielić stan okien, opierając się na istniejącym `windowsReducer`, oraz logicznie pogrupowane akcje zarządzania oknami.
- [x] Wydzielić stan uruchomienia strony i efekty związane z bootowaniem oraz obserwacją elementów podczas przewijania.
- [x] Ograniczyć stan terminala i Spotlight do modułów za nie odpowiedzialnych, zachowując wspólne reguły koordynacji aktywnej warstwy.
- [x] Przenieść obsługę globalnych skrótów, focusu, `inert` i viewportu do hooków o jasno określonej odpowiedzialności. Zachować jedną regułę pierwszeństwa aktywnych warstw i obsługi Escape.
- [x] Ustabilizować współdzielone akcje stanu i ograniczyć aktualizacje konsumentów do potrzebnych im obszarów.
- [x] Ujednolicić minimalizację i pełny ekran `Finder` oraz `ErdWindow` przy użyciu wspólnego `useSectionWindow`. Zachować dodatkowe kroki po zmianie trybu ERD, np. dopasowanie diagramu i czyszczenie zaznaczenia.

**Kryterium ukończenia** – stan bootowania, okien oraz paneli interfejsu ma odrębne granice, a wspólne zachowania okien są implementowane w jednym miejscu. Otwieranie, zamykanie, przeciąganie, zmiana rozmiaru, minimalizowanie, przywracanie i skróty klawiaturowe działają tak samo jak przed zmianą.

### Etap 4 — Nawigacja, terminal i wyszukiwanie

**Cel** – ograniczyć ręczne synchronizowanie konfiguracji pomiędzy punktami wejścia do tych samych funkcji.

- [x] Zdefiniować wspólny rejestr sekcji strony i ich identyfikatorów. Menubar, Dock i Spotlight mogą wybierać z niego właściwe pozycje i zachowywać własny sposób prezentacji.
- [x] Ujednolicić logikę nawigacji między stroną główną i podstronami projektów, obecnie obecną w `goToSection.ts` i `SectionLinks.tsx`.
- [x] Wydzielić akcje współdzielone przez menu i wyszukiwanie, np. otwieranie okna, przejście do sekcji czy kopiowanie kontaktu.
- [x] Zbudować jeden rejestr komend terminala, z którego wynikają implementacja komendy, argumenty, pomoc i autouzupełnianie.
- [x] Rozdzielić w `Terminal.tsx` obsługę sesji i historii poleceń od renderowania wyników oraz pola wejściowego. Rozważyć przechowywanie wyników jako istniejących struktur `Block`, tam gdzie upraszcza to stan sesji.
- [x] W `Dock.tsx` oddzielić zmianę aktywnej sekcji, animację ikon, obsługę menu i renderowanie pozycji docka.

**Kryterium ukończenia** – sekcje, wspólne akcje i komendy są definiowane centralnie w odpowiednich modułach. Dodanie komendy terminala bierze pod uwagę autouzupełnianie i pomoc za pośrednictwem jednego rejestru.

### Etap 5 — Wydzielenie obsługi danych live

**Cel** – uczynić mechanizm danych wspólną usługą aplikacji, niezależną od powłoki desktopowej.

- [x] Przenieść `LiveDataProvider` wraz z publicznymi hookami do `features/live-data/`.
- [x] Wykorzystać istniejące [`lib/live/sources.ts`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/lib/live/sources.ts) i [`lib/live/store.ts`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/lib/live/store.ts) jako podstawę mechanizmu pobierania danych, cache, limitów API i świeżości.
- [x] Wydzielić z providera podejmowanie decyzji dotyczących odświeżania, obsługi wyników i synchronizacji cache. Provider powinien głównie udostępniać stan oraz zarządzać cyklem życia odświeżania.
- [x] Oddzielić stan pomiaru dostępności HourForge od źródeł danych GitHub, jeśli ograniczy to zależności konsumentów kontekstu.
- [x] Uprościć publiczne API hooków `useLive`, `usePing` i `useLiveData` oraz uporządkować ich miejsca użycia.
- [x] Współdzielić typ snapshotu pomiędzy skryptem budowania, providerem i generatorem `digest.ts`.

**Kryterium ukończenia** – sekcje strony, terminal i powłoka korzystają z uporządkowanego modułu danych live. Zachowane są dotychczasowe zasady cache, limitowanie zapytań, wstrzymywanie odpytywania w ukrytej karcie i używanie ostatnich poprawnych danych przy niedostępności usług.

### Etap 6 — Podział dużych komponentów i uporządkowanie UI

**Cel** – umożliwić pracę nad konkretną odpowiedzialnością bez przeglądania całej implementacji interaktywnego widoku.

- [x] Podzielić [`ErdWindow.tsx`](https://github.com/macieserafin/personal-site/blob/pre-refactoring/web/src/components/sections/serwio/ErdWindow.tsx) na koordynację widoku, obsługę viewportu i gestów, zaznaczenie, renderowanie diagramu oraz inspektor. Istniejący parser i geometria pozostają podstawą modułu.
- [x] Dokończyć podział Docka, Terminala, Menubar i Spotlight według odpowiedzialności ujawnionych w etapie 4.
- [x] Przejrzeć `activity/terrain.ts`, oddzielając czystą geometrię od interakcji i cyklu renderowania canvas, jeśli granice te uproszczą kod. Zachować informację licencyjną towarzyszącą istniejącej implementacji.
- [x] Uporządkować `components/ui/`. Komponenty takie jak `StatusDot`, `OpenButton` czy `TerminalButton` powinny otrzymywać stan lub akcje przez propsy albo znaleźć się w odpowiadających im modułach.
- [x] Przejrzeć `CountUp`, `LiveNumber`, `Scramble` i powiązanie ze stanem bootowania. Współdzielić istniejące mechanizmy tylko w miejscach, w których rzeczywiście mają takie same zasady działania.
- [x] Przenosić lokalną logikę i hooki bliżej modułu, który jest ich jedynym konsumentem.

**Kryterium ukończenia** – komponenty widoków koordynują składanie interfejsu, a niezależne obliczenia, gesty i mechanizmy stanu mają własne czytelne granice. Podział pozwala wskazać właściwe miejsce zmiany na podstawie jej zakresu. Wielkość pliku pozostaje wskazówką pomocniczą.

### Etap 7 — Style, zasoby i dane generowane

**Cel** – uspójnić zasady pracy z plikami statycznymi oraz konfiguracją budowania.

- [x] Uporządkować `globals.css` w zakresie tokenów, stylów bazowych i współdzielonych klas. Relacje między stylami wspólnymi a CSS Modules powinny być łatwe do zrozumienia.
- [x] Przejrzeć powielone breakpointy, style inline i wartości liczbowe. Ustalić spójne zasady dotyczące jednostek w CSS i kodzie TypeScript, uwzględniając plugin `postcss/px-to-rem.cjs` oraz układ diagramu ERD.
- [x] Podzielić zasoby `public/` tematycznie, jeżeli uprości to ich lokalizowanie. Sprawdzić ścieżki w JSX, CSS, danych projektów, metadanych i eksportowanych plikach. Zachować publiczne adresy zewnętrznie wykorzystywanych zasobów lub obsłużyć ich migrację świadomie. _Pominięte świadomie, zob. dziennik._
- [x] Oddzielić zapis danych pobieranych przez `scripts/snapshot.ts` od śledzonej kopii awaryjnej. Ustalić jednolity sposób rozwiązywania snapshotu przez build i dev server, zachowując możliwość budowania z ostatnimi poprawnymi danymi.
- [x] Zweryfikować konfigurację GitHub Actions po reorganizacji ścieżek i procesu snapshotu.

**Kryterium ukończenia** – zasady stylowania i lokalizacja zasobów są spójne. Build działa zgodnie z mechanizmem snapshotu oraz eksportu statycznego i nie wprowadza przypadkowych modyfikacji śledzonych plików.

### Etap 8 — Końcowy przegląd i dokumentacja

- [x] Przejrzeć zależności między modułami po zmianach, zwłaszcza importy `content/` i komponentów `ui/`.
- [x] Usunąć przeniesione lub nieużywane eksporty, duplikaty oraz osierocone pliki.
- [x] Zaktualizować [`web/README.md`](web/README.md) o aktualną strukturę, sposób dodania projektu, sekcji, okna i źródła danych. Dopasować opis procesu budowania oraz CI.
- [x] Wykonać końcową kontrolę kodu, statycznego eksportu i kluczowych interakcji.
- [x] Oznaczyć zakończone zadania i odnotować w roadmapie decyzje wpływające na dalsze utrzymanie projektu.

**Kryterium ukończenia** – dokumentacja opisuje faktyczną architekturę, a nowe elementy mają jasne miejsce w strukturze projektu i jednoznacznego właściciela odpowiedzialności.

## 5. Weryfikacja zmian

Refaktoryzacja będzie prowadzona w małych etapach. Dla każdej zakończonej zmiany podstawą weryfikacji są obecne szybkie kontrole, kompilacja oraz krótka kontrola obszaru, którego dotyczyła zmiana.

Oba polecenia należy uruchomić z katalogu `web/`.

```sh
npm run check
npm --ignore-scripts run build
```

`npm run check` wykonuje TypeScript, ESLint, Prettier i zachowany zestaw Vitest. Drugie polecenie sprawdza eksport statyczny, korzystając z zapisanych danych bez uruchamiania `prebuild`. Pełne `npm run build` warto wykonywać w trakcie pracy nad mechanizmem snapshotu i przed weryfikacją procesu wdrożenia.

Krótka kontrola ręczna po etapach zmieniających interakcje powinna obejmować adekwatne scenariusze.

- Otworzenie strony głównej i podstrony każdego projektu.
- Nawigacja z docka, menubara i podstron oraz wyszukiwanie w Spotlight.
- Terminal, autouzupełnianie i otwarcie projektu z komendy.
- Otworzenie okna, minimalizacja, przywrócenie, przeciągnięcie i zmiana rozmiaru.
- Okna osadzone Finder i ERD, w tym zachowania na wąskim ekranie.
- Poprawne wyświetlenie danych live, obsługa danych zapisanych podczas budowania i zachowanie w trybie offline.

Zakres kontroli ręcznej wynika z konkretnego etapu. Istniejący zestaw testów pozostaje mały. Nowy test jest zasadny wtedy, gdy zabezpiecza konkretną regresję istotnej logiki.

## 6. Oczekiwany rezultat

Po ukończeniu refaktoryzacji dodanie projektu, sekcji czy komendy powinno sprowadzać się do aktualizacji właściwego modelu lub rejestru i przygotowania potrzebnej prezentacji. Każdy stan i każda interakcja powinny mieć jasno określony moduł odpowiedzialny za ich obsługę.

Największą wartość przyniosą etapy 1–3. Domykają one zidentyfikowane w audycie problemy związane z powielaniem danych, zacieraniem granicy między warstwami i rozszerzaniem centralnego stanu aplikacji. Kolejne etapy porządkują obszary zależne od tych fundamentów.

## 7. Dziennik realizacji

### Stan początkowy

- Commit początkowy: `43cc2352d70c7abab5c2b12c880ce648750c5fbb` (merge PR 1 do `master`, etap 0 ukończony).
- Kopia zapasowa: branch `backup/pre-refactoring` i tag `pre-refactoring`, oba lokalnie i w `origin`, wskazują ten commit.
- Stan bazowy: TypeScript, ESLint, Prettier, 35 testów i build statyczny bez błędów.
- Zmiany są porównywane ze stanem bazowym poza repozytorium: treść i metadane eksportu, reguły CSS, zrzuty ekranu oraz zapis interakcji w przeglądarce (desktop i telefon).

### Decyzje i problemy

- Linki do plików w opisach etapów prowadzą do tagu `pre-refactoring`, ponieważ część z tych plików zmienia miejsce.
- PR-y są mergowane lokalnie (`git merge --no-ff`) po przejściu CI, a następnie publikowane. Dzięki temu commity scalające mają właściwego autora i committera, a historia atomowych commitów pozostaje pełna.
- Etap 1: katalog projektów liczy 15 pozycji i nie urósł, więc podział na pliki dodałby warstwę bez korzyści. Jeden typowany rejestr w `content/projects.ts` zostaje.
- Etap 1: statusy `completed` (oddany projekt zespołowy) i `complete` (skończony projekt własny) zostają oba, bo są widoczne na stronie i mają różne kolory.
- Etap 1: terminal pokazuje `linkedin.com/in/maciej-serafin`, a pozostałe linki prowadzą do `maciej-serafin-4b2739174`. Refaktoryzacja nie zmienia treści, dlatego tekst został w niej bez zmian. Poprawiono po jej zakończeniu, decyzją właściciela.
- Etap 2: okno specjalne wymaga klucza w `features/windows/keys.ts`, a TypeScript wymusza wtedy tytuł w `metadata.ts` i widok w `WindowContent.tsx`. Zwykły projekt wymaga wpisu tylko w `content/projects.ts`; zrzut o proporcjach innych niż 16:10 dodatkowo w `IMAGE_RATIOS` (tak samo jak wcześniej).
- Etap 2: `openWindow` rozróżnia okna otwierane samym kluczem od kolekcji, które wymagają argumentu `item`.
- Etap 2, regresja wykryta i naprawiona: przeniesienie `Window.module.css` zmieniło kolejność arkuszy w buildzie, a kilka deklaracji w CSS Modules miało tę samą wagę co klasy globalne (`.p`, `.tb`, `.btn`, `.rv`), więc o wyniku decydowała kolejność. Usunięto deklaracje, które na opublikowanej stronie i tak przegrywały. Żadna reguła nie zależy już od kolejności arkuszy.
- Przycisk „Explore schema” w oknie ERD na desktopie był niewidoczny (ucięty przez ramkę), ale nadal dostępny z klawiatury. Refaktoryzacja tego nie zmieniła. Ukryto go na desktopie po jej zakończeniu, decyzją właściciela.
- Etap 3: `OsProvider` zastąpiły `BootProvider`, `WindowsProvider`, `TerminalProvider` i `SpotlightProvider`, złożone w `features/desktop/DesktopProviders.tsx`. Stan i akcje mają osobne konteksty, więc przyciski otwierające okna lub terminal nie renderują się przy zmianach stanu.
- Etap 3: kolejność warstw (Spotlight, terminal, okno) jest zapisana w jednym miejscu, `useActiveLayer.ts`, i korzystają z niej skróty, `inert` oraz viewport.
- Etap 4: komendy terminala mają jeden rejestr (`features/terminal/commands.ts`), z którego powstają pomoc i autouzupełnianie. Dwie zamierzone różnice: `constructor` i podobne nazwy dają „command not found” zamiast błędu JavaScript, a Tab przy pustym polu wypisuje `skills` przed `cat readme`.
- Zauważone, bez zmian (tak działa wersja sprzed refaktoryzacji): `ls constructor` wypisuje „total 0” zamiast błędu, a okno otwarte mniej niż sekundę przed kolejnym może nie podskoczyć w docku przy następnym przywróceniu.
- Etap 4: pierwsze powitanie terminala i przywracanie fokusu to dziś dwa osobne efekty, więc zmiana okna w trakcie samoczynnego wpisywania `help` już go nie przerywa.
- Etap 5: `lib/live/{sources,store,fields,snapshot}.ts` zostają w `lib/`, bo korzystają z nich także skrypt snapshotu i eksport tekstowy. Część przeglądarkowa (odświeżanie, konteksty, liczby i teksty live) jest w `features/live-data/`.
- Etap 5: pomiar hourforge.pl ma osobny kontekst, więc co 30 s odświeżają się tylko miejsca, które go pokazują. `useLiveData` usunięto na rzecz `useLive(klucz)` i `usePing()`.
- Etap 5: generator tekstów (`digest.ts`) przeniesiono z `content/` do `components/seo/`, bo jest kodem, a nie treścią.
- W Spotlight opis pozycji „Last CI run” pulsował jak oczekująca odpowiedź, choć na nic nie czekał. Tak działała też wersja sprzed refaktoryzacji. Poprawiono po jej zakończeniu, decyzją właściciela.
- Etap 6: okno ERD jest w `sections/serwio/erd/` razem z parserem, geometrią i grupami, bo nikt inny ich nie używa. CSS zostaje w jednym module, ponieważ `postcss/px-to-rem.cjs` rozpoznaje reguły diagramu po nazwie klasy `.svg`.
- Etap 6: wspólny jest tylko mechanizm „uruchom raz, gdy element pierwszy raz się pojawi” (`lib/onFirstView.ts`). `LiveNumber` i `Scramble` mają różne zasady animacji i pozostają osobne. Nieużywany `CountUp` usunięto.
- Etap 6: `terrain.LICENSE.txt` jest bez zmian, a oba pliki powstałe z `terrain.ts` mają pełną informację o autorze i licencji.
- Etap 7: style globalne są w `src/styles/` (fonty, tokeny, baza, klasy wspólne). Obowiązuje zasada: klasa z CSS Module nie ustawia właściwości, którą na tym samym elemencie ustawia klasa wspólna, chyba że świadomie, bardziej szczegółowym selektorem. Zasady jednostek i breakpointu opisuje sekcja „Styles” w `web/README.md`.
- Etap 7: statyczne style układu przeniesiono z inline do modułów. Zostały pojedyncze deklaracje w `Scramble`, `LiveNumber` i `StarIcon` oraz podpis certyfikatu (12 px), który w arkuszu zostałby przeliczony na rem i zmieniłby wygląd na dużych ekranach. Próg układu kompaktowego w TypeScript jest teraz taki sam jak w CSS (do 1000 px włącznie).
- Etap 7: `public/` zostaje bez podziału. Zrzuty są już w `shots/`, fonty w `fonts/`, a w katalogu głównym leży kilkanaście plików używanych w kodzie. Przeniesienie zmieniłoby publiczne adresy (np. `/photo.webp` z JSON-LD, `/og.png`, `/ccna.pdf`) bez wyraźnej korzyści.
- Etap 7: build zapisuje świeże dane do ignorowanego `web/.snapshot/`, a śledzone kopie w `src/content/snapshot/` są zapasem. O wyborze decyduje jedna reguła w `tsconfig.json`. Pull requesty budują odtąd także eksport statyczny.
- Do decyzji właściciela: w oknie ERD po geście pinch, gdy zostaje jeden palec, diagram może przeskoczyć (wniosek z czytania kodu, tak samo przed refaktoryzacją).

### Stan końcowy

- Kierunek zależności: `app` → `sections`, `seo` → `features` → `ui`, `hooks` → `lib` → `content`. Audyt importów (164 pliki) nie wykazał cykli. Jedyny świadomy wyjątek to `features/windows/WindowContent.tsx`, rejestr widoków okien, który importuje je z sekcji.
- Eksport porównany ze stanem początkowym: teksty, metadane, JSON-LD, linki, sitemap i pliki `llms*.txt` są identyczne. W znacznikach różnią się tylko klasy, które zastąpiły style inline, oraz usunięte nieużywane id i klasy.
- Zrzuty ekranu i 17 scenariuszy w przeglądarce (desktop i telefon) są zgodne ze stanem początkowym poza różnicami opisanymi w etapach 4 i 7 (próg układu przy szerokości dokładnie 1000 px).
- Nie sprawdzano: Firefoksa, Safari i fizycznych urządzeń.
- Powrót do stanu sprzed prac: tag `pre-refactoring` lub branch `backup/pre-refactoring`. Pojedynczy etap wycofuje `git revert -m 1 <commit scalający PR>`, zaczynając od najnowszych, bo etapy zależą od siebie.
