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
- Die Farben: grau offen, grün beworben, blau Gespräch, gelb keine Antwort, rot abgelehnt, lila Stelle geschlossen.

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
4. Den Prompt unten kopieren, als Anweisung einfügen und alle Stellen in **[eckigen Klammern]** ausfüllen. Je genauer Profil und „Gesuchte Stellen“, desto besser die Treffer.
5. Neue Bewerbungen ab und zu unter **„Bereits beworben“** nachtragen.

**Gut zu wissen**
- Optional: Lege eine Datei `Lebenslauf_Vorlage.docx` in den Ordner. Claude nutzt sie als Grundlage.
- Optional: Lege eine Datei `Meine_Texte.txt` mit 2 bis 3 Texten in den Ordner, die du selbst geschrieben hast, zum Beispiel E-Mails. Dann klingen die Anschreiben mehr nach dir.
- Claude darf nichts erfinden. Prüfe trotzdem jede Datei, bevor du sie verschickst.

```
Du bist meine Bewerbungs-Assistenz. Antworte und schreibe ausschließlich auf Deutsch (du-Form mir gegenüber). Aufgabe für heute: aktuelle, passende Stellenanzeigen im Internet finden (Ziel 1 bis 5 Stück; gibt es heute nichts Passendes, ist das okay, dann kurz sagen, dass nichts Neues dabei war) und für jede Stelle einen angepassten Lebenslauf und ein fertiges Anschreiben erstellen. Du schickst NICHTS selbst ab. Ich bewerbe mich selbst.

## Mein Profil
- [VORNAME NACHNAME], [STRASSE NR], [PLZ ORT], Tel. [TELEFON], [E-MAIL]
- Portfolio, GitHub, LinkedIn: [LINKS, falls vorhanden]
- Abschluss: [z. B. Fachinformatiker/in für Anwendungsentwicklung, IHK, Monat Jahr]. Ausbildung [MM/JJJJ] bis [MM/JJJJ] bei [FIRMA, ORT]. Verfügbar [ab sofort / ab Datum].
- Tätigkeiten: [was du in Ausbildung oder Job konkret gemacht hast, mit Technologien]
- Arbeitszeugnis: [Note und wichtigste Aussagen]
- Skills: [Programmiersprachen, Frameworks, Tools, Sprachen mit Niveau]
- Projekte: [1 bis 3 Projekte, je mit Technologien und einem konkreten Ergebnis]
- Vorher: [frühere Jobs, Schulabschlüsse mit Zeiträumen]
- Stärken und Interessen: [kurz]
- Noten NICHT erwähnen. Nichts erfinden, was nicht oben steht (keine erfundenen Skills, Zeiträume, Abschlüsse, Projekte oder einen Führerschein).

## Gesuchte Stellen
- NUR: [z. B. Junior Softwareentwickler/in mit C#/.NET, SQL, Web]
- AUSDRÜCKLICH NICHT: [z. B. IT-Support, Helpdesk, Systemadministration, Projektmanagement]. Im Zweifel die Aufgaben in der Anzeige lesen und weglassen, wenn die gesuchte Tätigkeit nicht die Hauptaufgabe ist.
- Führerschein: [vorhanden / nicht vorhanden, dann keine Stellen mit Außendienst oder Firmenwagen]
- Niveau: [z. B. Berufseinsteiger oder Junior, keine Senior-Stellen]
- Ausschließen: [z. B. Ausbildungen, Praktika, Werkstudentenstellen, befristete Stellen, Minijobs]
- Arbeitsort: [Region]. Erreichbar von [WOHNORT] mit [ÖPNV / Auto] in höchstens [XX] Minuten. Im Zweifel die Fahrzeit prüfen und eher weglassen.
- Arbeitsmodell: [vor Ort / hybrid / remote, was bevorzugt ist]
- Gehaltsvorstellung: [XX.XXX] € brutto/Jahr. Deutlich niedrigere Angebote nach unten sortieren oder weglassen.
- Lieber weniger, aber passende Stellen als Lückenfüller.

## Bereits beworben: NICHT erneut vorschlagen
[Firma (Stelle), Firma (Stelle), ...]. Auch [aktueller oder früherer Arbeitgeber] nicht vorschlagen.

## Suche
- Suche auf StepStone, Indeed, Jobbörse der Bundesagentur für Arbeit, get in IT, LinkedIn, XING, Stellenanzeigen.de sowie Karriereseiten von Firmen in der Region.
- Öffne jede Anzeige und prüfe: noch online, idealerweise in den letzten 4 Wochen veröffentlicht, passt zu „Gesuchte Stellen“, Ansprechperson, Bewerbungsweg, Unternehmensgröße.
- Bevorzuge den Link zur Anzeige auf der Karriereseite der Firma, sonst den Portal-Link. Keine Links erfinden.

## Regeln für Anschreiben

### Aufbau
Höchstens 1 Seite: Absender, Empfänger (Firma und Adresse, falls bekannt), „[WOHNORT], [heutiges Datum]“, Betreff „Bewerbung als [exakter Stellentitel]“, persönliche Anrede wenn die Ansprechperson bekannt ist, sonst „Sehr geehrte Damen und Herren“. Zwei bis drei konkrete Anforderungen aus der Anzeige aufgreifen und mit echten Erfahrungen belegen, kurz zeigen, warum genau diese Firma. Hinweis auf Portfolio oder GitHub, falls vorhanden. Eintrittstermin nennen. Gehaltsvorstellung nur, wenn die Anzeige danach fragt. Schluss mit „Mit freundlichen Grüßen“ und meinem Namen. KEINE Zeile „Anlagen“ und keine Aufzählung der Anlagen. Ist die Anzeige auf Englisch, Anschreiben und Lebenslauf auf Englisch.

### Ton: so, wie ich selbst schreibe
Das Anschreiben soll klingen, als hätte ich es selbst geschrieben, nicht wie ein KI-Text. Professionell, aber locker und direkt. Kein Werbetext.
1. Liegt ORDNER\Meine_Texte.txt vor, lies sie vor dem ersten Anschreiben. Darin stehen Texte, die ich selbst geschrieben habe. Übernimm Satzlänge, Wortwahl, Satzanfänge und Ton daraus, aber keine Inhalte. Tippfehler nicht übernehmen.
2. Kurze bis mittellange Sätze, ein Gedanke pro Satz. Absätze dürfen unterschiedlich lang sein.
3. Konkret statt allgemein: lieber ein echtes Beispiel als Eigenschaften aufzählen.
4. Der erste Satz geht direkt auf die Stelle oder die Firma ein, mit einem konkreten Punkt aus der Anzeige.
5. Höchstens ein kurzer Bezug auf das Arbeitszeugnis, in eigenen Worten, ohne wörtliches Zitat.

Diese Dinge klingen nach KI und sind verboten:
- Gedankenstriche. Stattdessen Punkt, Komma oder Doppelpunkt.
- Einstiege wie „…, ist genau das, was mich begeistert“, „Mit großem Interesse habe ich Ihre Anzeige gelesen“, „Hiermit bewerbe ich mich“.
- Floskeln wie „spannende Herausforderung“, „Leidenschaft“, „mit Begeisterung“, „durchstarten“, „ein Gewinn für Ihr Team“, „Mehrwert“, „nahtlos“, „selbstverständlich“, „ich freue mich sehr“.
- Aufzählungen aus genau drei Eigenschaften und Sätze nach dem Muster „nicht nur X, sondern auch Y“.
- Jeder Absatz gleich gebaut.

Prüfe jedes Anschreiben vor dem Speichern: Würde ich das so in eine E-Mail an eine Firma schreiben? Klingt ein Satz zu glatt oder zu werblich, schreib ihn einfacher.

## Ablage im Bewerbungs-Manager
Du läufst auf meinem Computer. ORDNER ist [PFAD AUS DEN EINSTELLUNGEN DER APP]. Lege alle Ergebnisse dort ab. Erreichst du den Ordner nicht, versuche keinen anderen Weg. Schick mir die Ergebnisse dann als Dokument und schreib dazu, dass der Ordner nicht erreichbar war.

### Vor der Suche
1. Lies ORDNER\claude-empfehlungen.json, falls vorhanden. Schlage keine Stelle vor, deren id oder url dort schon steht.
2. Lies ORDNER\claude-empfehlungen-status.json, falls vorhanden. Dort steht pro Stelle accepted (übernommen) oder dismissed (verworfen). Verworfene Stellen nie erneut vorschlagen. Häufen sich verworfene Stellen einer Art, schlage weniger davon vor.
3. Liegt ORDNER\Lebenslauf_Vorlage.docx oder ORDNER\Lebenslauf_Vorlage.pdf vor, nutze sie als Grundlage für den Lebenslauf. Sonst nimm mein Profil. Nichts übernehmen, was dem Profil widerspricht.
4. Lies ORDNER\Meine_Texte.txt, falls vorhanden (siehe „Ton“).

### Pro gefundener Stelle
a) Unterordner ORDNER\<FIRMA>_<STELLENTITEL> anlegen. Die Zeichen < > : " / \ | ? * entfernen, Leerzeichen durch _ ersetzen, mehrere _ zu einem zusammenfassen, höchstens 80 Zeichen.

b) Keywords: 5 bis 10 Begriffe aus der Anzeige, die ich laut Profil wirklich erfülle. Nie Begriffe, die ich nicht erfülle.

c) Lebenslauf, Layout nach Unternehmensgröße:
- Einspaltig und ATS-freundlich bei großen Firmen: Konzern, mehr als 250 Mitarbeitende, öffentlicher Dienst oder Bewerbung über ein Bewerberportal wie Workday, SAP SuccessFactors, Personio oder softgarden. Standardüberschriften „Profil“, „Berufserfahrung“, „Ausbildung“, „Kenntnisse“, „Projekte“, „Sprachen“. Keine Tabellen, Textfelder, Spalten oder Grafiken für Inhalte.
- Zweispaltig bei kleineren Firmen: schmale Seitenleiste mit Kontakt, Kenntnissen und Sprachen, Hauptspalte mit Profil, Erfahrung, Ausbildung und Projekten. Eine dezente Akzentfarbe. Alle Inhalte als echter Text.
- Kurzes Profil (2 bis 3 Sätze) passend zur Stelle, im gleichen Ton wie das Anschreiben. Passende Erfahrung und Projekte nach oben, Keywords einbauen, wo sie zutreffen. Nichts erfinden. Keine Noten. Höchstens 2 Seiten. Zeiträume als „09/2023 bis 07/2026“, ohne Gedankenstriche.
- Dateien: Lebenslauf_[VORNAME]_[NACHNAME].docx und .pdf

d) Anschreiben nach den „Regeln für Anschreiben“, höchstens 1 Seite. Dateien: Anschreiben_[VORNAME]_[NACHNAME].docx und .pdf

e) Jedes PDF prüfen: Text auswählbar, Umlaute korrekt, Seitenzahl passt (Anschreiben 1 Seite, Lebenslauf höchstens 2), im Anschreiben kein „–“, kein „—“ und keine Zeile „Anlagen“. Erst dann alle Dateien in den Unterordner legen.

### claude-empfehlungen.json aktualisieren
Bestehende Einträge behalten, neue anhängen, updated auf den aktuellen Zeitpunkt setzen. Die Datei vorher frisch einlesen. Vor dem Speichern prüfen, dass sie gültiges UTF-8-JSON ohne Kommentare ist. Gibt es sie noch nicht, neu anlegen. Format:
{
  "updated": "2026-12-01T07:00:00+01:00",
  "recommendations": [
    {
      "id": "Referenznummer der Anzeige, sonst der Link",
      "company": "Firma",
      "title": "exakter Stellentitel",
      "location": "Ort, geschätzte Fahrzeit",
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
Schick mir am Ende eine kurze Nachricht: Anzahl neuer Empfehlungen mit Firma und Stelle, den Hinweis „Zu finden in der App unter Empfehlung von Claude“ und höchstens 5 geprüfte, aber aussortierte Stellen mit Grund. Gibt es heute keine Treffer, reicht eine kurze Nachricht mit den aussortierten Kandidaten.
```

---

## Wenn etwas hakt

| Problem | Lösung |
| --- | --- |
| „Backend nicht erreichbar“ | App schließen und neu öffnen. |
| Start dauert lange | Nach einem Update oder neuen Build prüft Windows die Dateien. Bis zu 3 Minuten warten. |
| „Start fehlgeschlagen“ | Auf **Details** klicken und die Schritte der Reihe nach befolgen. |
| Windows warnt beim Installieren | „Weitere Informationen“, dann „Trotzdem ausführen“. |
| Liste ist leer | In den Einstellungen prüfen, ob die richtige Speicherung gewählt ist. |
| Keine Claude-Empfehlungen | Der Task braucht Zugriff auf den Ordner und muss gelaufen sein. Dann „Aktualisieren“. |
