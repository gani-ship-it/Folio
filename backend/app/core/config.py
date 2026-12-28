from pathlib import Path
from typing import List


class Settings:
    PROJECT_NAME: str = "Folio Resume Builder API"
    VERSION: str = "0.3.0"
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]
    BASE_DIR: Path = Path(__file__).resolve().parents[2]
    REPO_ROOT: Path = BASE_DIR.parent
    FONTS_DIR: Path = REPO_ROOT / "frontend" / "node_modules" / "@fontsource"
    MAX_PHOTO_DATA_URL_LEN: int = 3_200_000  # ~2.4 MB decoded JPEG/PNG/WebP


settings = Settings()
