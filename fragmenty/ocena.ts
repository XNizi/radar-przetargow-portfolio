/**
 * Czy to przetarg meblowy. Reguły przepisane 1:1 z silnika zbieracza.
 * Poniżej jest sama funkcja dopasuj. Stałe MEBLE, NA_PEWNO, NIE_MEBLE i pozostałe
 * wzorce są w pliku źródłowym nad nią; tutaj ich nie ma, żeby fragment dało się przeczytać.
 */

export type Kategoria = "meble" | "wyposazenie" | "tresc" | "inne";
export type Dopasowanie = { kategoria: Kategoria; ocena: number; powod: string };

export function dopasuj(tytul: string, cpv: string | null, slowaWTresci: string[] = []): Dopasowanie {
  const glowny = (cpv ?? "").match(/(?<!\d)\d{8}(?!\d)/)?.[0] ?? "";
  const wynik = (kategoria: Kategoria, ocena: number, powod: string) => ({ kategoria, ocena, powod });
  const nic = () =>
    slowaWTresci.length && !TYLKO_W_TLE.test(tytul)
      ? wynik("tresc", 2, `Tytuł nie mówi o meblach, ale w treści lub załączniku są słowa: ${slowaWTresci.slice(0, 6).join(", ")}.`)
      : wynik("inne", 1, "Tytuł ani kod CPV nie wskazują na meble lub wyposażenie.");

  // szybkie odsianie: bez żadnego z tych rdzeni pełne reguły i tak nic nie znajdą
  if (!RDZEN.test(tytul) && !CPV_MEBLE.some((k) => glowny.startsWith(k))) return nic();
  if (NA_PEWNO.test(tytul)) {
    if (NIE_DOSTAWA.test(tytul)) return nic();
    return SPEC.test(tytul)
      ? wynik("wyposazenie", 3, "Meble specjalistyczne (medyczne, laboratoryjne albo warsztatowe).")
      : wynik("meble", 5, "Tytuł wprost mówi o meblach.");
  }
  if (NIE_MEBLE.test(tytul) || NIE_TEN_MEBEL.test(tytul)) return nic();
  const slowo = tytul.match(MEBLE)?.[0];
  if (slowo) {
    return SPEC.test(tytul)
      ? wynik("wyposazenie", 3, "Mebel w tytule, ale specjalistyczny (medyczny, laboratoryjny albo warsztatowy).")
      : wynik("meble", 5, `W tytule jest mebel lub tapicerka („${slowo}…”).`);
  }
  if (CPV_MEBLE.some((k) => glowny.startsWith(k)) && !NIE_CPV.test(tytul))
    return wynik("meble", 4, `Główny kod CPV ${glowny} to meble, choć tytuł o nich nie mówi.`);
  const w = tytul.search(WYPOS);
  if (w >= 0 && MIEJSCE.test(tytul) && !NIE_WYPOS.test(tytul) && !BUDOWA.test(tytul.slice(0, w)) &&
      !CPV_NIE_WYPOS.some((k) => glowny.startsWith(k)))
    return wynik("wyposazenie", 3, "Wyposażenie budynku lub pomieszczeń. Sprawdź, czy są w nim meble.");
  return nic();
}
