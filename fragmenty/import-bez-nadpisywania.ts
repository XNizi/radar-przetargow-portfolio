/**
 * Import scala ogłoszenia z repozytorium danych z lokalną bazą.
 * Poniżej jest zapis po przygotowaniu wierszy. Zwykła aktualizacja podmienia pola przetargu.
 * Status, ręczna ocena, notatki i zadania są w innych tabelach i ten zapis ich nie rusza.
 * Tabel z decyzjami dotyka tylko scalenie duplikatów, które przenosi wpisy, a nie kasuje decyzji.
 */

  // 5. zapis: albo wszystko, albo nic. Tabel z naszymi decyzjami dotyka tylko scalenie duplikatów, które przenosi, a nie kasuje.
  const polaPrzetargu = Object.keys(doZapisu[0] ?? {}).filter((k) => k !== "id" && k !== "partia");
  await db.transaction(async (tx) => {
    for (const l of paczki([...nowe.values()]))
      await tx.insert(ogloszenia).values(l).onConflictDoUpdate({ target: ogloszenia.id, set: podmien(ogloszenia, Object.keys(l[0]).filter((k) => k !== "id")) });
    for (const s of scalenia) {
      const pary = await tx.select().from(decyzje).where(inArray(decyzje.przetargId, [s.z, s.do]));
      const [z, d] = [s.z, s.do].map((id) => pary.find((x) => x.przetargId === id));
      await tx.update(notatki).set({ przetargId: s.do }).where(eq(notatki.przetargId, s.z));
      await tx.update(kroki).set({ przetargId: s.do }).where(eq(kroki.przetargId, s.z));
      await tx.update(powiadomienia).set({ przetargId: s.do }).where(eq(powiadomienia.przetargId, s.z));
      await tx.update(zadania).set({ przetargId: s.do }).where(eq(zadania.przetargId, s.z));
      // po połączeniu plików i terminów jest więcej, więc zaczynamy pamiętać od nowa, bez fałszywych alarmów
      await tx.delete(monitoring).where(inArray(monitoring.przetargId, [s.z, s.do]));
      await tx.update(historia).set({ przetargId: s.do }).where(eq(historia.przetargId, s.z));
      await tx.update(dokumenty).set({ przetargId: s.do }).where(eq(dokumenty.przetargId, s.z));
      // karta obu przetargów policzy się od nowa z połączonych dokumentów
      await tx.delete(analizy).where(inArray(analizy.przetargId, [s.z, s.do]));
      if (z && d && (z.status !== d.status || z.ocena !== d.ocena))
        await tx.insert(notatki).values({
          przetargId: s.do, utworzono: czasPolski(),
          tresc: `Połączono z tym samym przetargiem z innego źródła. Tamten miał status „${nazwaStatusu(z.status)}”${z.ocena ? ` i ocenę ${z.ocena}` : ""}.`,
        });
      if (z && !d) await tx.update(decyzje).set({ przetargId: s.do }).where(eq(decyzje.przetargId, s.z));
      else if (z) await tx.delete(decyzje).where(eq(decyzje.przetargId, s.z));
      await tx.update(zrodlaPrzetargu).set({ przetargId: s.do }).where(eq(zrodlaPrzetargu.przetargId, s.z));
      await tx.delete(przetargi).where(eq(przetargi.id, s.z));
    }
    for (const l of paczki(doZapisu))
      await tx.insert(przetargi).values(l).onConflictDoUpdate({ target: przetargi.id, set: podmien(przetargi, polaPrzetargu) });
    for (const l of paczki([...zrodlaDoZapisu.values()]))
      await tx.insert(zrodlaPrzetargu).values(l).onConflictDoUpdate({ target: zrodlaPrzetargu.zrodloId, set: podmien(zrodlaPrzetargu, ["przetargId", "zrodlo", "url"]) });
    for (const [klucz, d] of Object.entries(migawka))
      await tx.insert(migawki).values({ klucz, dane: d, kiedy: czasPolski() }).onConflictDoUpdate({ target: migawki.klucz, set: podmien(migawki, ["dane", "kiedy"]) });
  });
  // dokumenty połączonych przetargów są już razem, więc karta i znacznik liczą się od nowa
  for (const s of new Set(scalenia.map((x) => x.do))) await przelicz(s);
