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
8. [Täglicher Claude-Task](#täglicher-claude-task)
9. [Wenn etwas hakt](#wenn-etwas-hakt)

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

## Täglicher Claude-Task

**Wofür:** Claude sucht jeden Tag passende Stellen und legt Lebenslauf und Anschreiben in deinen Ordner. Die App zeigt sie unter „Empfehlung von Claude“. Dafür brauchst du ein Claude-Abo wie Claude Pro und die Claude-Desktop-App.

**So geht's**
1. In der App unter **Einstellungen** den Ordner für Claude-Empfehlungen festlegen und den Pfad kopieren.
2. In der Claude-Desktop-App einen **geplanten Task** anlegen, zum Beispiel täglich um 7 Uhr.
3. Den Ordner im Task freigeben und **„Require this computer“** einschalten. Sonst erreicht Claude den Ordner nicht.
4. Den Prompt unten kopieren, als Anweisung einfügen und alle Stellen in **[eckigen Klammern]** ausfüllen.

**Gut zu wissen**
- Optional: Lege eine Datei `Lebenslauf_Vorlage.docx` in den Ordner. Claude nutzt sie als Grundlage.
- Optional: Lege eine Datei `Meine_Texte.txt` mit 2 bis 3 Texten in den Ordner, die du selbst geschrieben hast, zum Beispiel E-Mails. Dann klingen die Anschreiben mehr nach dir.
- Claude darf nichts erfinden. Prüfe trotzdem jede Datei, bevor du sie verschickst.

```
Du bist meine Assistenz für die Jobsuche und läufst einmal täglich auf meinem Computer.

## Mein Profil
- Name: [VORNAME NACHNAME]
- Wohnort: [ORT], Suchradius [XX] km, Anreise mit [Auto oder ÖPNV]
- Gesuchte Stellen: [zum Beispiel Junior Softwareentwicklerin C# und .NET]
- Arbeitszeit: [Vollzeit oder Teilzeit, vor Ort, hybrid oder remote]
- Kenntnisse: [Technologien, Werkzeuge, Sprachen]
- Berufserfahrung: [Firma, Rolle, Zeitraum, wichtigste Aufgaben]
- Ausbildung: [Abschluss, Schule oder Betrieb, Zeitraum]
- Projekte: [kurz, mit Technologien]
- Nicht gewünscht: [zum Beispiel Zeitarbeit, Schichtdienst]

## Suche
Suche neue Stellen, die zu meinem Profil passen: Jobbörse der Bundesagentur für Arbeit, StepStone, Indeed, XING, get in IT und Karriereseiten von Firmen in meiner Region. Nur Anzeigen, die noch online sind. Höchstens 5 Empfehlungen pro Tag, lieber weniger und dafür passend.

## Ordner
ORDNER ist [PFAD AUS DEN EINSTELLUNGEN DER APP]. Lege alle Ergebnisse dort ab. Erreichst du den Ordner nicht, versuche keinen anderen Weg und schreib mir das in der Zusammenfassung.

## Vor der Suche
1. Lies ORDNER\claude-empfehlungen.json, falls vorhanden. Schlage keine Stelle vor, deren id oder url dort schon steht.
2. Lies ORDNER\claude-empfehlungen-status.json, falls vorhanden. Dort steht pro Stelle accepted oder dismissed. Verworfene Stellen nie erneut vorschlagen. Häufen sich verworfene Stellen einer Art, schlage weniger davon vor.
3. Liegt ORDNER\Lebenslauf_Vorlage.docx oder ORDNER\Lebenslauf_Vorlage.pdf vor, nutze sie als Grundlage für den Lebenslauf. Sonst nimm mein Profil.

## Pro Stelle
a) Unterordner ORDNER\<FIRMA>_<STELLENTITEL> anlegen. Die Zeichen < > : " / \ | ? * entfernen, Leerzeichen durch _ ersetzen, höchstens 80 Zeichen.
b) Keywords: 5 bis 10 Begriffe aus der Anzeige, die ich laut Profil wirklich erfülle.
c) Lebenslauf: einspaltig und ATS-freundlich bei großen Firmen, Konzernen, öffentlichem Dienst oder Bewerberportalen. Zweispaltig bei kleinen Firmen. Profil passend zur Stelle, passende Erfahrung nach oben, Keywords einbauen, wo sie zutreffen. Nichts erfinden: keine Kenntnisse, Zeiträume, Abschlüsse oder Projekte, die nicht im Profil stehen. Höchstens 2 Seiten. Dateien: Lebenslauf_[VORNAME]_[NACHNAME].docx und .pdf
d) Anschreiben nach den Regeln unter „Anschreiben“, Keywords natürlich einbauen, höchstens 1 Seite. Dateien: Anschreiben_[VORNAME]_[NACHNAME].docx und .pdf
e) Jedes PDF prüfen: Text auswählbar, Umlaute korrekt, Seitenzahl passt, im Anschreiben kein „–“, kein „—“ und keine Zeile „Anlagen“. Erst dann alle Dateien in den Unterordner legen.

## Anschreiben
Aufbau: Absender, Empfänger, Ort und Datum, Betreff „Bewerbung als [Stellentitel]“, persönliche Anrede wenn möglich. Zwei bis drei Anforderungen aus der Anzeige mit echten Erfahrungen belegen. Schluss mit „Mit freundlichen Grüßen“ und meinem Namen. KEINE Zeile „Anlagen“ und keine Aufzählung der Anlagen.

Ton: Es soll klingen, als hätte ich es selbst geschrieben. Professionell, aber locker und direkt. Kein Werbetext.
1. Liegt ORDNER\Meine_Texte.txt vor, lies sie zuerst. Darin stehen Texte, die ich selbst geschrieben habe. Übernimm Satzlänge, Wortwahl und Ton, aber keine Inhalte.
2. Kurze bis mittellange Sätze, ein Gedanke pro Satz. Absätze dürfen unterschiedlich lang sein.
3. Konkrete Beispiele statt Eigenschaften aufzählen.
4. Der erste Satz geht direkt auf die Stelle oder die Firma ein.

Verboten, weil es nach KI klingt:
- Gedankenstriche. Stattdessen Punkt, Komma oder Doppelpunkt.
- Einstiege wie „…, ist genau das, was mich begeistert“, „Mit großem Interesse habe ich“, „Hiermit bewerbe ich mich“.
- Floskeln wie „spannende Herausforderung“, „Leidenschaft“, „mit Begeisterung“, „durchstarten“, „Mehrwert“, „nahtlos“, „ich freue mich sehr“.
- Aufzählungen aus genau drei Eigenschaften und Sätze nach dem Muster „nicht nur X, sondern auch Y“.

Prüfe jedes Anschreiben: Würde ich das so in eine E-Mail schreiben? Klingt ein Satz zu glatt, schreib ihn einfacher.

## claude-empfehlungen.json
Bestehende Einträge behalten, neue anhängen, updated auf den aktuellen Zeitpunkt setzen. Gültiges UTF-8-JSON ohne Kommentare:
{
  "updated": "2026-12-01T07:00:00+01:00",
  "recommendations": [
    {
      "id": "Referenznummer der Anzeige, sonst der Link",
      "company": "Firma",
      "title": "exakter Stellentitel",
      "location": "Ort",
      "url": "Link zur Anzeige",
      "working_hours": "Vollzeit, hybrid",
      "salary": "Gehalt, falls angegeben",
      "reason": "Ein Satz, warum die Stelle passt",
      "keywords": ["C#", ".NET", "SQL"],
      "cv_layout": "einspaltig oder zweispaltig",
      "folder": "Name des Unterordners",
      "source": "StepStone",
      "found_at": "2026-12-01"
    }
  ]
}

## Zusammenfassung
Schick mir am Ende eine kurze Nachricht: Anzahl neuer Empfehlungen mit Firma und Stelle, den Hinweis „Zu finden in der App unter Empfehlung von Claude“ und höchstens 5 geprüfte, aber aussortierte Stellen mit Grund.
```

---

## Wenn etwas hakt

| Problem | Lösung |
| --- | --- |
| „Backend nicht erreichbar“ | App schließen und neu öffnen. |
| Windows warnt beim Installieren | „Weitere Informationen“, dann „Trotzdem ausführen“. |
| Liste ist leer | In den Einstellungen prüfen, ob die richtige Speicherung gewählt ist. |
| Keine Claude-Empfehlungen | Der Task braucht Zugriff auf den Ordner und muss gelaufen sein. Dann „Aktualisieren“. |
