"""API routes for recognition and system status."""
from flask import Blueprint, current_app, jsonify, request

from backend.services.validators import get_json_body

recognition_bp = Blueprint("recognition", __name__, url_prefix="/api")


@recognition_bp.route("/status")
def status():
    """Tells the frontend which recognition mode is active, so the UI can label it honestly."""
    recognizer = current_app.extensions["recognizer"]
    return jsonify({
        "status": "ok",
        "recognition_mode": recognizer.mode,
        "is_demo": recognizer.mode == "demo",
        "languages": current_app.config["SUPPORTED_LANGUAGES"],
    })


@recognition_bp.route("/recognize", methods=["POST"])
def recognize():
    """Recognise one gesture.

    Demo mode ignores the body. A real model will receive camera frame data
    here in a later phase, with no change to the URL or the reply format.
    """
    body = get_json_body(request, required=False)
    recognizer = current_app.extensions["recognizer"]
    result = recognizer.recognize(frame=body.get("frame"))
    return jsonify(result.to_dict())
