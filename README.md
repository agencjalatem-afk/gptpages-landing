# GPT Pages – strona główna (landing)

Statyczna strona promująca narzędzie. Bez frameworka, bez kroku budowania, bez zewnętrznych zależności: wystarczy wrzucić folder na serwer.

```
landing/
  index.html            cała treść strony
  assets/styles.css     wygląd: design system „Sygnał” (tokeny na górze pliku)
  assets/app.js         pole punktów, obiekty z punktów, rozdziały, interaktywna sekcja, baner zgody, GA4
  assets/favicon.svg
```

## Co ustawić przed publikacją

1. **Adres edytora.** Wszystkie przyciski prowadzą do `https://gptpages.pl/` (8 miejsc w `index.html`). Jeśli landing ma stać pod `gptpages.pl/`, edytor musi dostać własną ścieżkę (np. `/nowa`), a adres w przyciskach trzeba podmienić jednym „znajdź i zamień”. Jeśli edytor zostaje pod `/`, landing idzie pod inną ścieżkę lub subdomenę i nic nie trzeba zmieniać.
2. **Google Analytics 4.** W `assets/app.js` wpisz identyfikator w `CONFIG.gaId`. Dopóki jest pusty, analityka się nie ładuje, a baner zgody się nie pokazuje. Po wpisaniu GA ładuje się dopiero po kliknięciu „Zgadzam się”, a kliknięcia przycisków i numeru telefonu lecą jako zdarzenie `cta_click` z parametrem `miejsce` (hero, nawigacja, cennik, koniec, dla-kogo-…, telefon-nawigacja, telefon-blok).
3. **Linki w stopce.** `/regulamin`, `/polityka-prywatnosci`, `/zglos` – dopasuj do faktycznych adresów.
4. **Meta.** Dodaj `<link rel="canonical">` i `og:url` z docelowym adresem oraz `og:image` (grafiki do udostępnień jeszcze nie ma).

## Treści do potwierdzenia (są na stronie jako fakty)

- **Co dzieje się po rezygnacji z Pro** (FAQ): plan działa do końca opłaconego okresu, potem strona wraca pod darmowy adres w domenie gptpages.pl ze stopką „Zrobione w GPT Pages”, domena zostaje u klienta. To propozycja, nie zapis z regulaminu – regulamin musi mówić to samo.
- **„Rezygnujesz, kiedy chcesz”** przy planie miesięcznym i w FAQ.
- **Zakup domeny w panelu** (cennik: „zakup 79 zł rocznie”, „domena w cenie”) – brief oznacza tę funkcję jako „w budowie”. Jeśli nie będzie gotowa na start, usuń te dwa wiersze z cennika.
- **Strona na telefonie** (FAQ: „Czy zrobię stronę na telefonie?”).

## Telefon

Numer +48 691 899 412 jest w parze przycisków w otwarciu, w bloku „Wolisz najpierw pogadać z człowiekiem?” i w stopce (4 linki `tel:+48691899412` w `index.html`, plus link w danych stopki).

## Wygląd

Design system „Sygnał” v1.0, przeniesiony z referencji refero.design „Result — signals in black” (https://refero.design/styles/4feb9637-8bc1-448b-86d6-05c7bd142c85). Czarna scena, biały krój systemowy (`-apple-system`/`system-ui`, bez pobierania fontów), mono do znaczników, zero kolorów. Wszystkie wartości są zmiennymi na górze `assets/styles.css`.

Grafiki nie są plikami: `assets/app.js` rysuje w canvasie pole punktów za otwarciem (siatka 6 px, jasne wstęgi z pochylonych elips) i cztery obiekty z punktów w rozdziałach (dymek, kursor, zegar, globus). Kształty obiektów są w `SHAPES`, parametry pola w `lights`.

Przebieg: plakat (nazwa + para przycisków) → zdanie definicji nad polem → 4 rozdziały na przypiętej scenie (przewijanie albo kreski u dołu) → sekcje z treścią → „Zacznij rozmowę.” → stopka z linią.

## Zmiana nazwy produktu

Nazwa jest robocza. Zamień w `index.html` ciągi `GPT Pages`, `gptpages.pl` i `kontakt@gptpages.pl`, a w `assets/app.js` klucz `gptpages-zgoda`. Znak w rogu to symbol `#i-mark` (pastylka z wyciętym „GPT”) na początku `index.html`; w stopce nazwa jest tekstem.

## Pokaz na stronie

- **„Godziny otwarcia zmienisz szybciej…”:** odwiedzający klika zdanie, a przykładowa strona zmienia się z białym obrysem jak w narzędziu; przycisk „Opublikuj” w ramce działa.
- Treść przykładowej strony siedzi w `<template id="tpl-site">` na końcu `index.html`, reakcje w `assets/app.js` (`actions`).
- Animowany pokaz czatu z hero został usunięty: referencja zabrania makiety między nagłówkiem a przyciskami.

Ramka to ilustracja, nie zrzut z produktu. Gdy będą prawdziwe strony klientów, warto dodać sekcję z ich zrzutami i opiniami (brief: nie używać stron testowych zespołu).

## Czego tu nie ma

Podstrony cennika (pełny cennik jest na stronie głównej), stron branżowych pod SEO, regulaminu i polityki prywatności.

## Kroje

Systemowe (SF Pro / Segoe UI / Roboto oraz ich mono). Nic nie jest pobierane.
