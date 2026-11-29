"""API routes for recognition history.

GET    /api/history   list records (newest first)
POST   /api/history   save one record
DELETE /api/history   clear all records
"""
from flask import Blueprint, jsonify, request

from backend.models import history as history_model
from backend.services.validators import (
    clean_language, clean_limit, clean_mode, clean_text, get_json_body,
)

history_bp = Blueprint("history", __name__, url_prefix="/api")


@history_bp.route("/history", methods=["GET"])
def list_history():
    limit = clean_limit(request.args.get("limit"))
    return jsonify({
        "records": history_model.list_records(limit),
        "total": history_model.count_records(),
    })


@history_bp.route("/history", methods=["POST"])
def add_history():
    body = get_json_body(request)
    record = history_model.add_record(
        text=clean_text(body.get("text"), "text"),
        language=clean_language(body.get("language"), "language"),
        mode=clean_mode(body.get("mode"), "mode"),
    )
    return jsonify(record), 201  # 201 = created


@history_bp.route("/history", methods=["DELETE"])
def clear_history():
    return jsonify({"deleted": history_model.delete_all()})
