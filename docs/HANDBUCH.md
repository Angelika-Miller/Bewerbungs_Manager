# Handbuch Bewerbungs-Manager

Kurz und knapp. Jede Seite hat dieselben drei Teile: **Wofür**, **So geht's**, **Gut zu wissen**.

**Inhalt**
1. [Schnellstart](#schnellstart)
2. [Bewerbungen](#bewerbungen)
3. [Stellensuche](#stellensuche)
4. [Empfehlung von Claude](#empfehlung-von-claude)
5. [Statistik](#statistik)
6. [ATS-Prüfung](#ats-prüfung)
7. [Einstellungen](#einstellungen)
8. [Wenn etwas hakt](#wenn-etwas-hakt)

---

## Schnellstart

1. **App öffnen.** Beim ersten Mal fragt sie, wo gespeichert wird. Nimm **SQLite**.
2. **„+ Bewerbung hinzufügen“** klicken und die erste Bewerbung eintragen.
3. **Fertig.** Alles wird automatisch gespeichert.

> Links ist die Navigation. Unten links findest du dieses Handbuch und den Schalter für helles und dunkles Design.

---

## Bewerbungen

**Wofür:** Alle deine Bewerbungen auf einen Blick.

**So geht's**
- **Neu anlegen:** „+ Bewerbung hinzufügen“, nur die Firma ist Pflicht.
- **Ansehen oder ändern:** auf den Firmennamen klicken, dann „Bearbeiten“.
- **Status ändern:** auf der Detailseite im Feld „Status ändern“.
- **Suchen:** ins Suchfeld tippen oder einen Status wählen.

**Gut zu wissen**
- **Excel importieren** übernimmt eine bestehende Liste. Doppelte werden übersprungen.
- **Als Excel exportieren** speichert alle Bewerbungen als Tabelle.

---

## Stellensuche

**Wofür:** Neue Stellen in der Jobbörse der Bundesagentur für Arbeit finden.

**So geht's**
1. **Was** eintragen, zum Beispiel „Junior Softwareentwickler“.
2. **Wo** und **Umkreis** wählen, dann **Suchen**.
3. Passende Stelle: **„In Liste übernehmen“**. Sie landet unter Bewerbungen als „Offen“.

**Gut zu wissen**
- Der Titel ist ein Link zur Anzeige.
- Klappt die Suche nicht, hat die Bundesagentur vermutlich etwas geändert. Der Rest der App läuft weiter.

---

## Empfehlung von Claude

**Wofür:** Stellen, die dein täglicher Claude-Task für dich findet, mit passendem Lebenslauf und Anschreiben.

**So geht's**
1. **Einmalig:** einen Ort für den Ordner „Claude_Empfehlungen“ wählen.
2. Jede Karte zeigt **Stelle, Firma, warum sie passt** und die **Unterlagen**.
3. **„Als offen übernehmen“** oder **„Verwerfen“**.

**Gut zu wissen**
- **Lebenslauf per ATS prüfen** testet den Lebenslauf direkt.
- Verworfene Stellen findest du unter **„Verworfen“** und kannst sie wiederherstellen.
- **Lies jeden Lebenslauf und jedes Anschreiben, bevor du es verschickst.**

---

## Statistik

**Wofür:** Sehen, wie es mit den Bewerbungen läuft.

**So geht's**
- Das Diagramm zeigt die Anzahl pro Status.
- **„Als PNG exportieren“** speichert das Diagramm als Bild.

**Gut zu wissen**
- Die Farben: grau offen, grün beworben, blau Gespräch, rot abgelehnt.

---

## ATS-Prüfung

**Wofür:** Prüfen, ob Bewerbungsprogramme (ATS) deinen Lebenslauf lesen können.

**So geht's**
1. **Lebenslauf als PDF** auswählen.
2. Oben stehen **Probleme und Hinweise**.
3. Unten siehst du, **in welcher Reihenfolge** ein Programm den Text liest.

**Gut zu wissen**
- Die Datei wird **nicht gespeichert**.
- „Mehrspaltiges Layout“ ist bei kleinen Firmen kein Problem, dort liest meist ein Mensch.

---

## Einstellungen

**Wofür:** Speicherort der Daten und Ordner für die Claude-Empfehlungen ändern.

**So geht's**
- **Speicherung:** SQLite, JSON-Datei oder SQL Server wählen, dann „Verbindung testen und speichern“.
- **Claude-Empfehlungen:** Ordner eintragen oder „Durchsuchen“, dann „Ordner speichern“.

**Gut zu wissen**
- Deine Daten liegen unter `%APPDATA%\BewerbungsManager`, nur auf deinem Rechner.
- Beim Wechsel der Speicherung werden Daten **nicht** mitgenommen. Vorher „Als Excel exportieren“, danach „Excel importieren“.

---

## Wenn etwas hakt

| Problem | Lösung |
| --- | --- |
| „Backend nicht erreichbar“ | App schließen und neu öffnen. |
| Windows warnt beim Installieren | „Weitere Informationen“, dann „Trotzdem ausführen“. |
| Liste ist leer | In den Einstellungen prüfen, ob die richtige Speicherung gewählt ist. |
| Keine Claude-Empfehlungen | Der Task braucht Zugriff auf den Ordner und muss gelaufen sein. Dann „Aktualisieren“. |
