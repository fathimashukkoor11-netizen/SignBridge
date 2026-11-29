"""Routes that only serve HTML pages. API routes arrive in Step 3."""
from flask import Blueprint, render_template

pages_bp = Blueprint("pages", __name__)


@pages_bp.route("/")
def index():
    return render_template("index.html")


@pages_bp.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")


@pages_bp.route("/recognize")
def recognize():
    return render_template("recognize.html")


@pages_bp.route("/communicate")
def communicate():
    return render_template("communicate.html")


@pages_bp.route("/history")
def history():
    return render_template("history.html")
