# Empfehlungen von Claude

Ein geplanter Claude-Task sucht täglich passende Stellen und legt pro Stelle einen angepassten Lebenslauf und ein Anschreiben ab. Der Bewerbungs-Manager liest diese Ablage und zeigt sie unter **Empfehlung von Claude** an.

Die App und der Task kennen sich nicht direkt. Sie teilen sich nur einen Ordner. Diese Datei beschreibt, wie dieser Ordner aufgebaut sein muss.

**Inhalt**
1. [Ablauf](#ablauf)
2. [Einrichtung](#einrichtung)
3. [Ordnerstruktur](#ordnerstruktur)
4. [claude-empfehlungen.json](#claude-empfehlungenjson)
5. [claude-empfehlungen-status.json](#claude-empfehlungen-statusjson)
6. [Unterlagen pro Stelle](#unterlagen-pro-stelle)
7. [Was die App mit einer Empfehlung macht](#was-die-app-mit-einer-empfehlung-macht)
8. [Fehlersuche](#fehlersuche)

---

## Ablauf

```
Claude-Task (täglich)            Ordner Claude_Empfehlungen            Bewerbungs-Manager
─────────────────────            ──────────────────────────            ──────────────────
sucht Stellen          ──────▶   claude-empfehlungen.json   ──────▶    zeigt Karten an
erstellt Unterlagen    ──────▶   <Firma>_<Stelle>/…         ──────▶    öffnet Unterlagen, ATS-Prüfung
liest Entscheidungen   ◀──────   claude-empfehlungen-status.json ◀──   „Übernehmen“ / „Verwerfen“
```

Der Task schreibt nur `claude-empfehlungen.json` und die Unterordner. Die App schreibt nur `claude-empfehlungen-status.json`. So überschreibt keiner die Daten des anderen.

---

## Einrichtung

1. In der App unter **Einstellungen** einen Speicherort für den Ordner wählen. Die App legt darin `Claude_Empfehlungen` an und merkt sich den Pfad in ihrer `config.json`.
2. In der Claude-Desktop-App einen **geplanten Task** anlegen und den Ordner freigeben. **„Require this computer“** einschalten, sonst erreicht der Task den Ordner nicht.
3. Als Anweisung die Vorlage aus dem [Handbuch](HANDBUCH.md#täglicher-claude-task) verwenden und die Platzhalter in eckigen Klammern ausfüllen.

Optional im Ordner:

| Datei | Wofür |
| --- | --- |
| `Lebenslauf_Vorlage.docx` oder `.pdf` | Grundlage für jeden angepassten Lebenslauf |
| `Meine_Texte.txt` | 2 bis 3 selbst geschriebene Texte, damit Anschreiben nach dir klingen |

---

## Ordnerstruktur

```
Claude_Empfehlungen/
  claude-empfehlungen.json            schreibt der Task
  claude-empfehlungen-status.json     schreibt die App
  Lebenslauf_Vorlage.docx             optional
  Meine_Texte.txt                     optional
  Muster_GmbH_Junior_Entwicklerin_(mwd)/
    Lebenslauf_Max_Mustermann.docx
    Lebenslauf_Max_Mustermann.pdf
    Anschreiben_Max_Mustermann.docx
    Anschreiben_Max_Mustermann.pdf
```

**Name des Unterordners:** Steht in der Empfehlung ein Feld `folder`, gilt dieser Name. Sonst bildet die App ihn aus Firma und Stellentitel:

- die Zeichen `< > : " / \ | ? *` entfallen
- Leerzeichen werden zu `_`, mehrere `_` zu einem
- höchstens 80 Zeichen

Beispiel: „Muster GmbH“ und „Junior Entwicklerin (m/w/d)“ ergeben `Muster_GmbH_Junior_Entwicklerin_(mwd)`.

Ein Unterordner muss direkt in `Claude_Empfehlungen` liegen. Pfade, die aus dem Ordner herausführen, ignoriert die App.

---

## claude-empfehlungen.json

UTF-8, gültiges JSON ohne Kommentare. Neue Empfehlungen werden angehängt, bestehende bleiben stehen.

```json
{
  "updated": "2026-12-01T07:00:00+01:00",
  "recommendations": [
    {
      "id": "10000-1234567890-S",
      "company": "Muster GmbH",
      "title": "Junior Entwicklerin (m/w/d)",
      "location": "Stuttgart, ca. 30 Minuten mit ÖPNV",
      "url": "https://example.com/stellen/123",
      "working_hours": "Vollzeit, hybrid",
      "salary": "48.000 bis 52.000 €",
      "reason": "C# und SQL im Team, Einstieg ausdrücklich erwünscht.",
      "keywords": ["C#", ".NET", "SQL"],
      "cv_layout": "einspaltig",
      "folder": "Muster_GmbH_Junior_Entwicklerin_(mwd)",
      "source": "StepStone",
      "found_at": "2026-12-01"
    }
  ]
}
```

| Feld | Pflicht | Bedeutung |
| --- | --- | --- |
| `company` | **ja** | Firma |
| `id` | nein | Referenznummer der Anzeige. Ohne `id` dient `url`, sonst Firma plus Titel als Kennung. |
| `title` | nein | exakter Stellentitel |
| `location` | nein | Ort, gern mit Fahrzeit |
| `url` | nein | Link zur Anzeige |
| `working_hours` | nein | zum Beispiel „Vollzeit, hybrid“ |
| `salary` | nein | Gehalt, falls angegeben |
| `reason` | nein | ein Satz, warum die Stelle passt |
| `description` | nein | weitere Notizen |
| `keywords` | nein | Liste von Begriffen aus der Anzeige |
| `cv_layout` | nein | „einspaltig“ oder „zweispaltig“ |
| `folder` | nein | Name des Unterordners mit den Unterlagen |
| `source` | nein | wo die Stelle gefunden wurde |
| `found_at` | nein | Datum im Format `JJJJ-MM-TT` |

**Gut zu wissen**
- Unbekannte Felder werden ignoriert.
- Einträge ohne `company` überspringt die App und zeigt an, wie viele es waren.
- Doppelte Einträge mit derselben Kennung zeigt die App nur einmal.
- Statt des Objekts darf die Datei auch direkt eine Liste von Empfehlungen enthalten.

---

## claude-empfehlungen-status.json

Diese Datei schreibt **nur die App**. Der Task liest sie, um verworfene Stellen nicht erneut vorzuschlagen.

```json
{
  "10000-1234567890-S": "accepted",
  "https://example.com/stellen/456": "dismissed"
}
```

| Wert | Bedeutung |
| --- | --- |
| `accepted` | als Bewerbung mit Status „Offen“ übernommen |
| `dismissed` | verworfen, unter „Verworfen“ wiederherstellbar |

Der Schlüssel ist die Kennung der Empfehlung, also `id`, sonst `url`, sonst Firma plus Titel.

---

## Unterlagen pro Stelle

Die App zeigt im Unterordner alle Dateien, die

- auf `.pdf` oder `.docx` enden und
- mit `Lebenslauf` oder `Anschreiben` beginnen (Groß- und Kleinschreibung egal).

Ein Lebenslauf als PDF lässt sich direkt per **ATS-Prüfung** testen. In der Desktop-App öffnen sich die Dateien mit dem passenden Programm, im Browser in einem neuen Tab.

---

## Was die App mit einer Empfehlung macht

**Als offen übernehmen** legt eine neue Bewerbung an:

| Bewerbung | kommt aus |
| --- | --- |
| Firma | `company` |
| Jobrichtung | `title` |
| Standort | `location` |
| Webseite | `url` |
| Arbeitszeit | `working_hours` |
| Keywords | `keywords` |
| Beschreibung | `reason`, `salary`, `description`, `source` und der Pfad zu den Unterlagen |
| Status | „Offen“ |

**Verwerfen** blendet die Empfehlung aus. **Wiederherstellen** holt sie zurück unter „Neu“.

---

## Fehlersuche

| Problem | Lösung |
| --- | --- |
| „Noch keine Empfehlungen“ | Der Task ist noch nicht gelaufen oder hat in einen anderen Ordner geschrieben. Pfad in den Einstellungen und im Task vergleichen. |
| „Die Datei … ist kein gültiges JSON“ | `claude-empfehlungen.json` ist beschädigt, oft durch ein fehlendes Komma. Mit einem JSON-Prüfer öffnen oder den Task erneut laufen lassen. |
| „Einträge … wurden übersprungen“ | Einzelnen Einträgen fehlt `company`. |
| Unterlagen fehlen | Dateinamen müssen mit `Lebenslauf` oder `Anschreiben` beginnen, und der Unterordner muss zum Feld `folder` passen. |
| Verworfene Stelle taucht wieder auf | Der Task liest `claude-empfehlungen-status.json` nicht. Die Vorlage im Handbuch prüfen. |
