/**
 * Czy przetarg dotyczy mebli tapicerowanych: same reguły językowe, bez AI.
 * Trzy poziomy pewności:
 *   1. sofa, kanapa, pufa, szezlong… mówią same za siebie,
 *   2. „tapicerowany”, „ekoskóra”, „tkanina obiciowa” liczą się, jeśli obok nie ma sprzętu medycznego ani pojazdu,
 *   3. „fotel” i „narożnik” znaczą różne rzeczy, więc decyduje słowo obok.
 *
 * Wzorce PEWNE, OBICIE, FOTEL, NAROZNIK, SPRZET i pozostałe są w pliku źródłowym.
 * Tutaj zostaje funkcja, która z nich korzysta.
 */

export type TrafienieTapicerki = { slowo: string; od: number; do: number };
const okolica = (t: string, a: number, b: number, przed: number, po: number) => t.slice(Math.max(0, a - przed), b + po);

/** Pierwsze pewne trafienie w tekście. `dokument` włącza ostrożniejsze zasady: w SWZ gołe „fotele” bywają tylko w kodzie CPV. */
export function znajdzTapicerke(t: string, dokument = false): TrafienieTapicerki | null {
  const l: TrafienieTapicerki[] = [];
  const dodaj = (m: RegExpMatchArray) => l.push({ slowo: m[0].replace(/\s+/g, " ").toLowerCase(), od: m.index!, do: m.index! + m[0].length });
  const pierwszy = (r: RegExp, ok: (m: RegExpMatchArray) => boolean) => { for (const m of t.matchAll(r)) if (ok(m)) return dodaj(m); };
  const obok = (m: RegExpMatchArray, przed: number, po: number) => okolica(t, m.index!, m.index! + m[0].length, przed, po);
  pierwszy(PEWNE, (m) => !(m[0] === "SOF" && /\p{Ll}/u.test(obok(m, 25, 25))) && !/przystawk|przek[aą]sk|bufet|menu/iu.test(obok(m, 60, 60)));
  // w tytule liczy się zawsze: „wymiana tapicerki w autobusach” to też robota dla tapicera
  pierwszy(OBICIE, (m) => (!dokument || (!SPRZET.test(obok(m, 220, 160)) && MEBEL.test(obok(m, 120, 120)) && !/czyszczen|prani[ea]/iu.test(obok(m, 60, 60)))) && !(/^wezg/i.test(m[0]) && /[lł][oó][zż]k|le[zż]|regulacj/iu.test(obok(m, 80, 80))));
  pierwszy(FOTEL, (m) => {
    const o = obok(m, 30, 60);
    if (SPRZET.test(o)) return false;
    if (FOTEL_TAK.test(obok(m, 12, 45))) return true;
    return !dokument && !FOTEL_BIUROWY.test(o);
  });
  pierwszy(NAROZNIK, (m) => NAROZNIK_TAK.test(obok(m, 30, 40)));
  return l.sort((a, b) => a.od - b.od)[0] ?? null;
}
