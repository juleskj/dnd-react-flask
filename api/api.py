import os
from flask import Flask, session
from dotenv import load_dotenv
from icecream import ic
from datetime import timedelta
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
env = os.getenv("FLASK_ENV", "dev")
load_dotenv(BASE_DIR / f".env-{env}") 

from users.api import users
from campaigns.api import campaigns
from sessions.api import sessions
from wikipedia.api import wiki
from character.api import character
from home.api import home


app = Flask(__name__, template_folder=str(BASE_DIR / "templates"))
app.secret_key = os.getenv("SECRET_KEY")

# Register blueprints
app.register_blueprint(wiki)
app.register_blueprint(character)
app.register_blueprint(home)
app.register_blueprint(users, url_prefix="/api")
app.register_blueprint(campaigns, url_prefix="/api")
app.register_blueprint(sessions, url_prefix="/api")


app.config.update(
    SESSION_COOKIE_HTTPONLY=True,    # kan ikke læses med JavaScript
    SESSION_COOKIE_SAMESITE="Lax",   # sendes ikke med requests fra andre sites
    SESSION_COOKIE_SECURE=os.getenv("FLASK_ENV") == "prod",  # kun over HTTPS
    PERMANENT_SESSION_LIFETIME=timedelta(hours=2),  # gælder når session.permanent = True
)


@app.post("/api/logout")
def logout():
    try:
        session.clear()
        return {"message": "Successfully logged out"}, 200
    except Exception as ex:
        ic(ex)
        return {"error": "Could not log out"}, 500


if __name__ == "__main__":
    app.run(debug=os.getenv("FLASK_ENV") != "prod")
