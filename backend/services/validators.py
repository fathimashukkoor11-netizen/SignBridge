"""Input checking. Every value from the browser is checked here before it is used."""
from flask import current_app

from backend.errors import ApiError


def get_json_body(request, required=True):
    """Return the JSON body as a dict. Raise a clear error if it is missing or wrong."""
    data = request.get_json(silent=True)  # silent=True: returns None instead of crashing
    if data is None:
        if required:
            raise ApiError("Send a JSON body with Content-Type: application/json.", 400)
        return {}
    if not isinstance(data, dict):
        raise ApiError("The JSON body must be an object, for example {\"text\": \"Hello\"}.", 400)
    return data


def clean_text(value, field="text"):
    """Check that value is a non-empty string within the allowed length. Returns it trimmed."""
    if not isinstance(value, str):
        raise ApiError(f"'{field}' is required and must be text.", 400)
    text = value.strip()
    if not text:
        raise ApiError(f"'{field}' cannot be empty.", 400)
    limit = current_app.config["MAX_TEXT_LENGTH"]
    if len(text) > limit:
        raise ApiError(f"'{field}' is too long. The limit is {limit} characters.", 400)
    return text


def clean_language(value, field="language"):
    """Check that value is one of the supported language codes (en, ml, hi, ta)."""
    languages = current_app.config["SUPPORTED_LANGUAGES"]
    if not isinstance(value, str) or value not in languages:
        allowed = ", ".join(languages)
        raise ApiError(f"'{field}' must be one of: {allowed}.", 400)
    return value


def clean_mode(value, field="mode"):
    """The recognition mode must be 'demo' or 'model'."""
    if value not in ("demo", "model"):
        raise ApiError(f"'{field}' must be 'demo' or 'model'.", 400)
    return value


def clean_limit(value, default=50, maximum=200):
    """Read the ?limit= query value. Missing means the default; otherwise 1 to maximum."""
    if value is None:
        return default
    try:
        number = int(value)
    except (TypeError, ValueError):
        raise ApiError("'limit' must be a whole number.", 400)
    if not 1 <= number <= maximum:
        raise ApiError(f"'limit' must be between 1 and {maximum}.", 400)
    return number
