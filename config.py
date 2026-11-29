"""Application settings.

Values come from environment variables (or a local .env file), so no secret
or personal setting is written inside the code and the project can be
uploaded to GitHub safely. See .env.example for the available settings.
"""
import os
import secrets
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")  # does nothing if the file does not exist


class Config:
    # Signs session cookies. A random key is used when none is configured.
    SECRET_KEY = os.environ.get("SECRET_KEY") or secrets.token_hex(32)

    # "demo" = sample gestures, clearly labelled. "model" is reserved for the real ISL model.
    RECOGNITION_MODE = os.environ.get("RECOGNITION_MODE", "demo").lower()

    # SQLite file location (used in Step 5).
    # A relative path from .env is treated as relative to the project folder.
    DATABASE_PATH = str(BASE_DIR / os.environ.get("DATABASE_PATH", "instance/signbridge.db"))

    # Input limits. They protect the server from huge or empty requests.
    MAX_TEXT_LENGTH = 500
    MAX_CONTENT_LENGTH = 2 * 1024 * 1024  # 2 MB per request

    # Languages the app supports: code -> display name.
    SUPPORTED_LANGUAGES = {"en": "English", "ml": "Malayalam", "hi": "Hindi", "ta": "Tamil"}

    # Shown in the footer and About section. Edit these to match your project.
    PROJECT_INFO = {
        "name": "SignBridge",
        "full_title": (
            "An Adaptive Multilingual Indian Sign Language Recognition "
            "and Communication System Using Machine Learning"
        ),
        "student": "Fathima Shukkoor",
        "course": "BCA, Department of Computer Science",
        "college": "St. Berchmans College (Autonomous)",
        "guide": "Dhanus V.S",
    }
