# Bewerbungs-Manager

Eine Desktop-Anwendung, mit der man Bewerbungen verwaltet, auswertet und den Lebenslauf auf maschinelle Lesbarkeit prüft.

## Funktionen

- **Bewerbungen:** Liste mit Firma, Standort und Status, Filter nach Status und Suchtext, Detailseite mit allen Feldern, Status ändern, Löschen
- **Stellensuche:** Suche in der Jobbörse der Bundesagentur für Arbeit, Übernahme einer Stelle mit Beschreibung in die eigene Liste
- **Statistik:** Diagramm der Bewerbungen nach Status, Export als PNG
- **Excel-Export und -Import:** alle Bewerbungen als `.xlsx`, eigene Listen übernehmen
- **Empfehlung von Claude:** Stellen von einem geplanten Claude-Task mit passendem Lebenslauf und Anschreiben
- **ATS-Prüfung:** zeigt, ob ein Lebenslauf (PDF) maschinell lesbar ist, wo es Probleme gibt und in welcher Reihenfolge ein Programm den Text liest
- **Speicherung nach Wahl:** SQLite, JSON-Datei oder SQL Server, ausgewählt beim ersten Start
- **Oberfläche:** einklappbare Sidebar, helles und dunkles Design in der Farbpalette „Minzfrische“

**Handbuch für Nutzer:** [docs/HANDBUCH.md](docs/HANDBUCH.md)

## Technik

| Teil | Technik |
| --- | --- |
| Oberfläche | React mit TypeScript, Vite, React Router, Recharts |
| Logik | Python mit FastAPI, nur erreichbar auf `127.0.0.1` |
| Desktop | Electron, Backend als PyInstaller-Programm |
| Tests | pytest |

### Architektur

- **Strategy Pattern:** Die abstrakte Klasse `JobRepository` (`backend/repositories/base.py`) beschreibt die Speicherung. `SqliteRepository`, `JsonRepository` und `SqlServerRepository` setzen sie um. Die Routen kennen nur die Schnittstelle.
- **Singleton:** `AppState` in `backend/core/app_state.py` hält die Konfiguration und das aktive Repository. Die Datenbankverbindung wird pro Anfrage geöffnet und geschlossen.
- **Konfiguration:** `config.json` im Benutzerordner. Fehlt sie oder funktioniert die Speicherung nicht mehr, zeigt die App die Auswahl erneut.

## Projektstruktur

```
bewerbungs-manager/
  backend/                Python mit FastAPI
    main.py               App zusammenbauen, Router einbinden
    run.py                Start für das gepackte Programm
    core/                 Konfiguration, Datenmodelle, aktives Repository
    repositories/         Speicherung: SQLite, JSON, SQL Server (Strategy Pattern)
    routers/              HTTP-Routen, nach Thema getrennt
    services/             Logik: ATS-Prüfung, Excel, Stellensuche, Empfehlungen
    tests/                pytest
  frontend/               React mit TypeScript
    src/
      api/                Aufrufe ans Backend und gemeinsame Typen
      components/         wiederverwendbare Bausteine (Sidebar, Dialog, Badge)
      pages/              eine Datei pro Seite der Navigation
      lib/                Hilfsfunktionen ohne Oberfläche
      hooks/              eigene React-Hooks
      styles/             globales CSS mit Farbvariablen
      assets/             Logo und Icons
  desktop/                Electron-Hülle, Icon, Installer-Einstellungen
  docs/                   Handbuch und Terminal-Befehle
  scripts/                Build-Skript für den Installer
```

## Datenschutz

- Bewerbungen und Konfiguration liegen unter `%APPDATA%\BewerbungsManager`, nie im Projektordner.
- Lebensläufe werden bei der ATS-Prüfung nur im Arbeitsspeicher gelesen und nicht gespeichert.
- Für SQL Server wird die Windows-Anmeldung genutzt, es wird kein Passwort gespeichert.
- Der lokale Server ist nur von diesem Rechner aus erreichbar.

## Hinweis zur Stellensuche

Die Jobbörse der Bundesagentur für Arbeit wird über die Schnittstelle angesprochen, die auch die Webseite der Arbeitsagentur selbst nutzt. Sie braucht keine Anmeldung, ist aber nicht offiziell dokumentiert und kann sich ohne Ankündigung ändern. Eigene Nutzungsbedingungen dafür sind nicht veröffentlicht. Die App stellt nur Anfragen, die du selbst auslöst.

## Entwicklung

Voraussetzungen: Python 3.12 oder neuer, Node.js (LTS), Windows.

### Einmalig einrichten

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements-dev.txt

cd ..\frontend
npm install
```

### Starten

Zwei Terminals:

```powershell
cd backend
.venv\Scripts\activate
uvicorn main:app --reload
```

```powershell
cd frontend
npm run dev
```

Dann `http://localhost:5173` öffnen. Die API-Beschreibung liegt unter `http://127.0.0.1:8000/docs`.

### Prüfen

```powershell
cd backend
python -m pytest
ruff check .

cd ..\frontend
npm run lint
npm run build
```

### Als Desktop-App starten (ohne Installer)

```powershell
cd frontend
npm run build
cd ..\desktop
npm install
npm start
```

Electron startet das Backend selbst und lädt die gebaute Oberfläche. Mit `npm run dev` lädt Electron stattdessen den laufenden Vite-Server.

## Installer bauen

```powershell
.\scripts\build-desktop.ps1
```

Das Skript baut die Oberfläche, verpackt das Backend mit PyInstaller und erzeugt mit electron-builder einen Windows-Installer in `desktop\release`.

## SQL Server

Nötig sind SQL Server (auch Express oder LocalDB), der „ODBC Driver 18 for SQL Server“ und das Paket `pyodbc`. Server und Datenbank werden beim Einrichten angegeben, zum Beispiel `localhost\SQLEXPRESS` und `BewerbungsManager`. Fehlt die Datenbank, wird sie angelegt.

## Empfehlungen von Claude

Die Seite „Empfehlung von Claude“ zeigt Stellen, die ein geplanter Claude-Task findet, zusammen mit einem passenden Lebenslauf und Anschreiben pro Stelle.

Beim ersten Öffnen wählst du, wo der Ordner `Claude_Empfehlungen` liegen soll. Die App legt ihn an und merkt sich den Pfad in der `config.json`. Ändern lässt er sich unter „Einstellungen“.

```
Claude_Empfehlungen/
  claude-empfehlungen.json          von Claude gepflegt
  claude-empfehlungen-status.json   von der App gepflegt (übernommen, verworfen)
  Muster_GmbH_Junior_Entwicklerin_(mwd)/
    Lebenslauf_Angelika_Miller.docx
    Lebenslauf_Angelika_Miller.pdf
    Anschreiben_Angelika_Miller.docx
    Anschreiben_Angelika_Miller.pdf
```

Die App zeigt alle `.pdf`- und `.docx`-Dateien im Unterordner, deren Name mit „Lebenslauf“ oder „Anschreiben“ beginnt. Einen Lebenslauf als PDF kann sie direkt mit der ATS-Prüfung testen.

Format von `claude-empfehlungen.json`:

```json
{
  "updated": "2026-11-27T06:40:00+01:00",
  "recommendations": [
    {
      "id": "Referenznummer oder Link",
      "company": "Firma (Pflichtfeld)",
      "title": "Stellentitel",
      "location": "Ort",
      "url": "Link zur Anzeige",
      "working_hours": "Vollzeit, hybrid",
      "salary": "48.000 bis 52.000 €",
      "reason": "Warum die Stelle passt",
      "keywords": ["C#", ".NET", "SQL"],
      "cv_layout": "einspaltig",
      "folder": "Muster_GmbH_Junior_Entwicklerin_(mwd)",
      "source": "Stepstone",
      "found_at": "2026-11-27"
    }
  ]
}
```

Nur `company` ist Pflicht. Ohne `id` dient `url` oder Firma plus Titel als Kennung. Ohne `folder` bildet die App den Ordnernamen aus Firma und Titel: Zeichen `<>:"/\|?*` entfallen, Leerzeichen werden zu `_`, höchstens 80 Zeichen.
