"""Entry point. Run with:  python app.py"""
from backend import create_app

app = create_app()

if __name__ == "__main__":
    # debug=True reloads the server when you edit code. Turn it off in production.
    app.run(debug=True)
