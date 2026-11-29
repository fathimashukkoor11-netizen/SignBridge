"""Application factory.

create_app() builds the Flask app. Keeping this in a function (instead of a
global variable) is the standard Flask pattern and makes testing easier.
"""
from pathlib import Path

from flask import Flask, jsonify, render_template, request

from backend.errors import ApiError
from config import Config

# Folder that contains app.py, backend/ and frontend/
BASE_DIR = Path(__file__).resolve().parent.parent


def create_app(config_object=Config):
    app = Flask(
        __name__,
        # Templates and static files live in frontend/, not inside backend/
        template_folder=str(BASE_DIR / "frontend" / "templates"),
        static_folder=str(BASE_DIR / "frontend" / "static"),
        instance_path=str(BASE_DIR / "instance"),
    )
    app.config.from_object(config_object)
    app.json.ensure_ascii = False  # keep Malayalam, Hindi and Tamil readable in JSON replies
    Path(app.instance_path).mkdir(exist_ok=True)

    from backend.database import db
    db.init_app(app)  # creates the SQLite file and tables on first run

    register_services(app)
    register_blueprints(app)
    register_error_handlers(app)

    @app.context_processor
    def inject_project_info():
        # Makes {{ project.name }}, {{ project.guide }} ... available in every template
        return {"project": app.config["PROJECT_INFO"]}

    return app


def register_services(app):
    """Create the service objects once. Routes read them from app.extensions."""
    from backend.services.recognizer import get_recognizer
    from backend.services.translator import DictionaryTranslator

    app.extensions["recognizer"] = get_recognizer(app.config["RECOGNITION_MODE"])
    app.extensions["translator"] = DictionaryTranslator()


def register_blueprints(app):
    from backend.routes.pages import pages_bp
    from backend.routes.history import history_bp
    from backend.routes.recognition import recognition_bp
    from backend.routes.translation import translation_bp

    app.register_blueprint(pages_bp)
    app.register_blueprint(recognition_bp)
    app.register_blueprint(history_bp)
    app.register_blueprint(translation_bp)


def register_error_handlers(app):
    """API paths (/api/...) get JSON errors. Normal pages get an HTML error page."""

    def wants_json():
        return request.path.startswith("/api/")

    @app.errorhandler(ApiError)
    def handle_api_error(error):
        return jsonify({"error": error.message}), error.status

    @app.errorhandler(404)
    def not_found(_error):
        if wants_json():
            return jsonify({"error": "This API endpoint does not exist."}), 404
        return render_template("errors/404.html"), 404

    @app.errorhandler(405)
    def method_not_allowed(_error):
        return jsonify({"error": "This HTTP method is not allowed for this endpoint."}), 405

    @app.errorhandler(413)
    def too_large(_error):
        return jsonify({"error": "The request is too large."}), 413

    @app.errorhandler(500)
    def server_error(_error):
        if wants_json():
            return jsonify({"error": "Something went wrong on the server. Please try again."}), 500
        return render_template("errors/500.html"), 500
