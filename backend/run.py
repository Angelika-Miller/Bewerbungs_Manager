import argparse

import uvicorn

from main import app


def main() -> None:
    parser = argparse.ArgumentParser(description="Bewerbungs-Manager Backend")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    uvicorn.run(app, host="127.0.0.1", port=args.port, log_level="warning")


if __name__ == "__main__":
    main()
