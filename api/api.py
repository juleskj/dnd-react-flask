import time
import os
from pathlib import Path

from flask import Flask, session
from dotenv import load_dotenv
from icecream import ic

import dnd

load_dotenv()

from users.api import users
from campaigns.api import campaigns
from sessions.api import sessions
from wikipedia.api import wiki
from character.api import character
from home.api import home



BASE_DIR = Path(__file__).resolve().parent.parent

app = Flask(__name__, template_folder=str(BASE_DIR / "templates"))
if __name__ == '__main__':
    app.run(debug=True)

app.secret_key = os.getenv("SECRET_KEY")

# Register blueprints
app.register_blueprint(wiki)
app.register_blueprint(character)
app.register_blueprint(home)
app.register_blueprint(users, url_prefix="/api")
app.register_blueprint(campaigns, url_prefix="/api")
app.register_blueprint(sessions, url_prefix="/api")


@app.post("/api/logout")
def logout():
    try:
        session.clear()
        return {"message": "Successfully logged out"}, 200
    except Exception as ex:
        ic(ex)
        return {"error": "Could not log out"}, 500



if __name__ == "__main__":
    app.run(debug=True)
