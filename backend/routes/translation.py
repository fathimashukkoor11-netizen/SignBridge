"""API routes for translation."""
from flask import Blueprint, current_app, jsonify, request

from backend.services.validators import clean_language, clean_text, get_json_body

translation_bp = Blueprint("translation", __name__, url_prefix="/api")


@translation_bp.route("/languages")
def languages():
    return jsonify({"languages": current_app.config["SUPPORTED_LANGUAGES"]})


@translation_bp.route("/translate", methods=["POST"])
def translate():
    """Body: {"text": "Thank you", "target": "ml"}.

    Reply: translated text, or found=false with a message when the sample
    dictionary does not know the phrase (the reply is still HTTP 200, because
    the request itself was valid).
    """
    body = get_json_body(request)
    text = clean_text(body.get("text"), "text")
    target = clean_language(body.get("target"), "target")

    result = current_app.extensions["translator"].translate(text, target).to_dict()
    if not result["found"]:
        result["message"] = "This phrase is not in the prototype's sample dictionary."
    return jsonify(result)
