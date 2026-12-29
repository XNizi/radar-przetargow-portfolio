/**
 * Karta decyzji z dokumentów: same reguły, bez AI. Każda pozycja wskazuje dokładne miejsce w tekście
 * (plik, strona, od, do), a cytat jest wycięty z dokumentu słowo w słowo.
 * „Nie znaleziono” znaczy tylko tyle, że wzorce nic nie trafiły. To nie to samo co „nie wymaga się”.
 *
 * Poniżej jest koniec analizy jednej pozycji, po zebraniu trafień z dokumentów.
 * Same wzorce wadium, terminu i pozostałych pozycji są w pliku źródłowym.
 */

    znalezione.sort((a, b) => b.sila - a.sila || a.dok - b.dok || a.nr - b.nr);
    const byly = new Set<string>();
    const rozne = znalezione.filter((c) => { const k = c.tekst.toLowerCase().replace(/[^\p{L}\d]/gu, "").slice(0, 110); if (byly.has(k)) return false; byly.add(k); return true; });
    if (!rozne.length) return { klucz, stan: "brak", wartosc: null, cytaty: [], wiecej: 0 };
    // „nie wymaga” wygrywa tylko wtedy, gdy nie ma mocniejszego trafienia z konkretną wartością
    const najl = rozne[0], zWart = rozne.find((c) => !c.nie && c.wartosc), nie = rozne.find((c) => c.nie);
    const jestNie = !!nie && (!zWart || nie.sila >= zWart.sila + (klucz === "warunki" ? 3 : 0));
    let wartosc = jestNie ? null : o.naglowek ? o.naglowek(rozne) ?? null : zWart?.wartosc ?? null;
    const pierwszy = jestNie ? nie! : o.naglowek ? najl : zWart ?? najl;
    // SWZ potrafi żądać czegoś tylko dla wybranych części, a przy reszcie nie
    if (wartosc && ["wadium", "zabezpieczenie", "warunki", "termin", "wartosc"].includes(klucz) && /(?:cz[eę][sś][cć]\p{L}*|pakiet\p{L}*|zada(?:ni|ń)\p{L}*)\s+(?:nr\s+)?(?:\d|[IVX]+(?!\p{L}))/iu.test(pierwszy.tekst)) wartosc += " (zależy od części)";
    const cytaty = [pierwszy, ...rozne.filter((c) => c !== pierwszy)].slice(0, o.ile).map(({ sila: _s, nie: _n, ...c }) => c);
    return { klucz, stan: jestNie ? "nie" : "jest", wartosc, cytaty, wiecej: Math.max(0, rozne.length - o.ile) };
