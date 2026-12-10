# Bewerbungs-Manager

[![CI](https://github.com/Angelika-Miller/Bewerbungs_Manager/actions/workflows/ci.yml/badge.svg)](https://github.com/Angelika-Miller/Bewerbungs_Manager/actions/workflows/ci.yml)
[![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-green.svg)](LICENSE)

Eine Desktop-Anwendung für Windows, mit der man Bewerbungen verwaltet, auswertet und den Lebenslauf auf maschinelle Lesbarkeit prüft. Ein Lernprojekt, um React, TypeScript, FastAPI und Electron an einer echten Anwendung zu üben.

![Bewerbungsliste mit Status](docs/images/bewerbungen.png)

| Statistik im dunklen Design | Empfehlungen von Claude |
| --- | --- |
| ![Statistik](docs/images/statistik.png) | ![Empfehlungen](docs/images/empfehlungen.png) |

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
**Ablage für Claude-Empfehlungen:** [docs/Claude-Empfehlungen.md](docs/Claude-Empfehlungen.md)

## Technik

| Teil | Technik |
| --- | --- |
| Oberfläche | React mit TypeScript, Vite, React Router, Recharts |
| Logik | Python mit FastAPI, nur erreichbar auf `127.0.0.1` |
| Desktop | Electron, Backend als PyInstaller-Programm |
| Qualität | pytest, mypy, Ruff, Vitest, ESLint, Prettier, GitHub Actions |

### Architektur

- **Strategy Pattern:** Die abstrakte Klasse `JobRepository` (`backend/repositories/base.py`) beschreibt die Speicherung. `SqliteRepository`, `JsonRepository` und `SqlServerRepository` setzen sie um. Die Routen kennen nur die Schnittstelle.
- **Singleton:** `AppState` in `backend/core/app_state.py` hält die Konfiguration und das aktive Repository. Die Datenbankverbindung wird pro Anfrage geöffnet und geschlossen.
- **Schichten im Backend:** `routers` nehmen HTTP-Anfragen an, `services` enthalten die Logik, `repositories` speichern, `models` beschreiben die Daten. Router kennen nur Services und Modelle, nie eine konkrete Speicherung.
- **Features im Frontend:** Jede Seite liegt mit ihren eigenen Bausteinen und ihrem CSS in `src/features/<name>`. Was mehrere Seiten nutzen, liegt in `components`, `hooks` und `lib`.
- **Konfiguration:** `config.json` im Benutzerordner. Fehlt sie oder funktioniert die Speicherung nicht mehr, zeigt die App die Auswahl erneut.
- **Sicherheit:** Das Backend lauscht nur auf `127.0.0.1` und sendet eine Content Security Policy. Das Electron-Fenster läuft mit `contextIsolation` und `sandbox` und darf nicht auf fremde Seiten navigieren.

## Projektstruktur

```
bewerbungs-manager/
  backend/                    Python mit FastAPI
    main.py                   App zusammenbauen, Router einbinden
    run.py                    Start für das gepackte Programm
    core/                     Konfigurationsdatei, aktives Repository, Abhängigkeiten, Sicherheit
    models/                   Pydantic-Modelle: Bewerbung, Konfiguration, Empfehlung, ATS, Stellensuche
    repositories/             Speicherung: SQLite, JSON, SQL Server (Strategy Pattern)
    routers/                  HTTP-Routen, nach Thema getrennt
    services/                 Logik: ATS-Prüfung, Excel, Stellensuche, Empfehlungen
    tests/                    pytest
  frontend/                   React mit TypeScript
    src/
      api/                    Aufrufe ans Backend und gemeinsame Typen
      features/               ein Ordner pro Seite, mit eigenen Bausteinen und CSS
        jobs/                 Bewerbungen: Liste, Filter, Detail, Formular
        job-search/           Stellensuche
        recommendations/      Empfehlung von Claude
        statistics/           Statistik und Diagramm
        ats/                  ATS-Prüfung
        settings/             Einrichtung und Einstellungen
        handbook/             Handbuch in der App
      components/             gemeinsame Bausteine: Sidebar, Titelleiste, Badge, Eingabefeld
      hooks/                  eigene React-Hooks, zum Beispiel useAsyncData
      lib/                    Hilfsfunktionen ohne Oberfläche
      styles/                 Farbvariablen, Grundstile, Layout
      test/                   Testdaten für Vitest
      assets/                 Logo und Icons
  desktop/                    Electron
    main.cjs                  Einstieg, verbindet die Module
    src/                      Backend-Prozess, Fenster, Startfenster, IPC, Einstellungen
    splash/                   Startfenster mit Ladebalken und Fehleransicht
  docs/                       Handbuch, Claude-Empfehlungen, Terminal-Befehle
  scripts/                    Build-Skript für den Installer
  .github/workflows/          automatische Prüfung bei jedem Push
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
python -m mypy .
ruff check .
ruff format --check .

cd ..\frontend
npm run lint
npm test
npm run build
```

Dieselben Prüfungen laufen bei jedem Push automatisch auf GitHub (`.github/workflows/ci.yml`).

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

Die Seite „Empfehlung von Claude“ zeigt Stellen, die ein geplanter Claude-Task findet, zusammen mit einem passenden Lebenslauf und Anschreiben pro Stelle. App und Task teilen sich dafür den Ordner `Claude_Empfehlungen`.

Aufbau des Ordners, Format der JSON-Dateien und Einrichtung: [docs/Claude-Empfehlungen.md](docs/Claude-Empfehlungen.md)

## Lizenz

[MIT](LICENSE). Die Stellensuche nutzt die öffentliche Jobbörse der Bundesagentur für Arbeit. Dieses Projekt steht in keiner Verbindung zur Bundesagentur für Arbeit oder zu Anthropic.
