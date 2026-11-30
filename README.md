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

## Offen bis zur Veröffentlichung
- [ ] Alle Werte und Texte in `src/lib/daten.ts` und `src/lib/tragfaehigkeit.ts` fachlich gegen DGUV 209-021 / 109-017 und die EN-Normen prüfen
- [ ] Pro-Abo (z. B. RevenueCat): Prüfbuch und PDF hinter die Bezahlschranke
- [ ] App-Icon, Startbild, Name final
- [ ] Impressum, Datenschutzerklärung, Haftungshinweis
- [ ] Builds mit EAS, Einträge im App Store und bei Google Play
