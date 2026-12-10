import os
import sys
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from core.app_state import state
from core.config_file import load_config
from core.security import add_security_headers
from routers import jobs, recommendations, settings, tools


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    state.try_activate(load_config())
    yield


def frontend_dir() -> Path | None:
    configured = os.environ.get("BM_FRONTEND_DIR")
    if configured:
        candidate = Path(configured)
    else:
        bundle = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
        candidate = bundle / "frontend_dist"
    return candidate if (candidate / "index.html").is_file() else None


app = FastAPI(title="Bewerbungs-Manager", lifespan=lifespan)

app.middleware("http")(add_security_headers)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(settings.router)
app.include_router(jobs.router)
app.include_router(recommendations.router)
app.include_router(tools.router)

FRONTEND_DIR = frontend_dir()
if FRONTEND_DIR is not None:
    app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
