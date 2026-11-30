# Anschlag-Check

App für iOS und Android (Expo / React Native) für Anschläger, Kranfahrer und Monteure.

## Funktionen (Version 0.1)
- **Rechner:** Tragfähigkeit eines Gehänges (1–4 Stränge, Neigungswinkel, direkt/geschnürt/umgelegt) und umgekehrt die benötigte Tragfähigkeit je Strang für eine Last. Schnellwahl Kette GK 8 und Farbcode Textil.
- **Prüfbuch:** Anschlagmittel erfassen, Prüfungen eintragen, Fristen und Status (ok / bald fällig / überfällig / gesperrt), PDF-Prüfnachweis. Daten nur auf dem Gerät.
- **Ablegereife:** Checkliste je Anschlagmittel-Art.
- **Tabellen:** Farbcodes, Belastungsfaktoren, Kette GK 8, Schäkel-Seitenlast.

## Entwicklung
```bash
npm install
npm test            # Rechen- und Fristlogik
npx tsc --noEmit    # Typprüfung
npx expo start      # App starten (Expo Go oder Browser)
```

## Quellen
Alle Tragfähigkeiten, Faktoren und Prüfkriterien stammen aus:
- DGUV Information 209-021 „Belastungstabellen für Anschlagmittel“, Ausgabe August 2021 → `src/lib/tabellen.ts`
- DGUV Regel 109-017 „Betreiben von Lastaufnahmemitteln und Anschlagmitteln im Hebezeugbetrieb“, Dezember 2020 → `src/lib/daten.ts`

Die Tabellen für Ketten (GK 8, GK 10) und Drahtseile wurden Zeile für Zeile automatisch mit dem Text des Original-PDFs abgeglichen. Bei Änderungen der DGUV-Dokumente müssen diese Dateien neu geprüft werden.

## Offen bis zur Veröffentlichung
- [x] Werte gegen die Originaldokumente abgeglichen (siehe „Quellen“)
- [ ] Pro-Abo (z. B. RevenueCat): Prüfbuch und PDF hinter die Bezahlschranke
- [ ] App-Icon, Startbild, Name final
- [ ] Impressum, Datenschutzerklärung, Haftungshinweis
- [ ] Builds mit EAS, Einträge im App Store und bei Google Play
