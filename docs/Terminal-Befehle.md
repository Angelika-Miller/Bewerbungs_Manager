# Terminal-Befehle für die Entwicklung

## Terminal 1: Backend

Öffne in VS Code das Terminal mit Strg+Ö und tippe nacheinander:

```
cd backend
.venv\Scripts\activate
uvicorn main:app --reload
```

Es läuft, wenn dort „Uvicorn running on http://127.0.0.1:8000“ steht. Prüfen im Browser: http://127.0.0.1:8000/docs

## Terminal 2: Frontend

Klicke im Terminal-Bereich auf das +, um ein zweites Terminal zu öffnen:

```
cd frontend
npm run dev
```

Es läuft, wenn dort http://localhost:5173 steht. Diese Adresse im Browser öffnen.

## Prüfen vor dem Commit

```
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

## Desktop-Installer bauen

Im Hauptordner, ohne laufendes `uvicorn` oder `npm run dev`:

```
.\scripts\build-desktop.ps1
```

Der Installer liegt danach in `desktop\release`.
