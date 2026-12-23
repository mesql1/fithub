import json
from pathlib import Path

from app.main import app

CONTRACT = Path(__file__).with_name("openapi.json")


def render_schema() -> bytes:
    return (
        json.dumps(app.openapi(), ensure_ascii=False, indent=2, sort_keys=True) + "\n"
    ).encode()


if __name__ == "__main__":
    CONTRACT.write_bytes(render_schema())
