import time
from flask import Flask, session
import dnd
from icecream import ic
from flask import Flask
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

from users.api import users
from campaigns.api import campaigns
from sessions.api import sessions

from routes.wikipedia import wiki
from routes.character_sheet import character


if __name__ == '__main__':
    app.run(debug=True)

@app.route('/api/time')
def get_current_time():
    return {'time': time.time()}
BASE_DIR = Path(__file__).resolve().parent.parent

app = Flask(__name__, template_folder=str(BASE_DIR / "templates"))

app.secret_key = os.getenv("SECRET_KEY")

app.register_blueprint(wiki)
app.register_blueprint(wiki)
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
        return "error"
    finally:
        pass
