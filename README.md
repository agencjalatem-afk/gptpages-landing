# GPT Pages – strona główna (landing)

Statyczna strona promująca narzędzie. Bez frameworka, bez kroku budowania, bez zewnętrznych zależności: wystarczy wrzucić folder na serwer.

```
landing/
  index.html            cała treść strony
  assets/styles.css     wygląd: kierunek „Pastylka” oparty na wstępnym logo
  assets/app.js         pokaz w hero, interaktywna sekcja, baner zgody, GA4
  assets/fonts/         Inter (zmienny, latin + latin-ext), hostowany lokalnie
  assets/favicon.svg
```

## Co ustawić przed publikacją

1. **Adres edytora.** Wszystkie przyciski prowadzą do `https://gptpages.pl/` (9 miejsc w `index.html`). Jeśli landing ma stać pod `gptpages.pl/`, edytor musi dostać własną ścieżkę (np. `/nowa`), a adres w przyciskach trzeba podmienić jednym „znajdź i zamień”. Jeśli edytor zostaje pod `/`, landing idzie pod inną ścieżkę lub subdomenę i nic nie trzeba zmieniać.
2. **Google Analytics 4.** W `assets/app.js` wpisz identyfikator w `CONFIG.gaId`. Dopóki jest pusty, analityka się nie ładuje, a baner zgody się nie pokazuje. Po wpisaniu GA ładuje się dopiero po kliknięciu „Zgadzam się”, a kliknięcia przycisków i numeru telefonu lecą jako zdarzenie `cta_click` z parametrem `miejsce` (hero, nawigacja, cennik, koniec, dla-kogo-…, telefon-nawigacja, telefon-blok).
3. **Linki w stopce.** `/regulamin`, `/polityka-prywatnosci`, `/zglos` – dopasuj do faktycznych adresów.
4. **Meta.** Dodaj `<link rel="canonical">` i `og:url` z docelowym adresem oraz `og:image` (grafiki do udostępnień jeszcze nie ma).

## Treści do potwierdzenia (są na stronie jako fakty)

- **Co dzieje się po rezygnacji z Pro** (FAQ): plan działa do końca opłaconego okresu, potem strona wraca pod darmowy adres w domenie gptpages.pl ze stopką „Zrobione w GPT Pages”, domena zostaje u klienta. To propozycja, nie zapis z regulaminu – regulamin musi mówić to samo.
- **„Rezygnujesz, kiedy chcesz”** przy planie miesięcznym i w FAQ.
- **Zakup domeny w panelu** (cennik: „zakup 79 zł rocznie”, „domena w cenie”) – brief oznacza tę funkcję jako „w budowie”. Jeśli nie będzie gotowa na start, usuń te dwa wiersze z cennika.
- **Strona na telefonie** (FAQ: „Czy zrobię stronę na telefonie?”).

## Telefon

Numer +48 691 899 412 jest w nawigacji, w bloku „Wolisz najpierw pogadać z człowiekiem?” i w stopce (3 linki `tel:+48691899412` w `index.html`).

## Wygląd

Tymczasowa szata do czasu właściwego brandingu. Wszystkie kolory są zmiennymi na górze `assets/styles.css`: krem `#FEF7F4`, czerń `#111114`, gradient z logo `#5C6FF4 → #E870C2`. Tekst na gradiencie jest zawsze ciemny, bo kremowy na różowym końcu jest za słabo czytelny w małych rozmiarach. Logo w nagłówku to pozioma wersja wstępnego znaku, zbudowana w HTML (pastylka „GPT” i słowo „PAGES”).

## Zmiana nazwy produktu

Nazwa jest robocza. Zamień w `index.html` ciągi `GPT Pages`, `gptpages.pl` i `kontakt@gptpages.pl`, a w `assets/app.js` klucz `gptpages-zgoda`. Logo to dwa elementy `.logo__pill` i `.logo__word` w nagłówku i stopce.

## Pokazy na stronie

- **Hero:** rozmowa, w której powstaje przykładowa strona fikcyjnego warsztatu „Serwis Rondo”. Pokaz zatrzymuje się, gdy jest poza ekranem, ma przycisk „Zatrzymaj pokaz”, a przy systemowym ustawieniu „ogranicz ruch” pokazuje od razu gotowy stan.
- **„Zmiana na stronie to jedno zdanie”:** odwiedzający klika zdanie, a przykładowa strona zmienia się z bursztynowym podświetleniem jak w narzędziu; przycisk „Opublikuj” w ramce działa.
- Treść przykładowej strony siedzi w `<template id="tpl-site">` na końcu `index.html`, scenariusz rozmowy w `assets/app.js` (`script` i `actions`).

Obie ramki to ilustracja, nie zrzut z produktu. Gdy będą prawdziwe strony klientów, warto dodać sekcję z ich zrzutami i opiniami (brief: nie używać stron testowych zespołu).

## Czego tu nie ma

Podstrony cennika (pełny cennik jest na stronie głównej), stron branżowych pod SEO, regulaminu i polityki prywatności.

## Licencja kroju

Inter, SIL Open Font License 1.1.
