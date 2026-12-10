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
from routes.wikipedia import wiki

BASE_DIR = Path(__file__).resolve().parent.parent

app = Flask(__name__, template_folder=str(BASE_DIR / "templates"))

app.secret_key = os.getenv("SECRET_KEY")

# Register blueprints
app.register_blueprint(wiki)
app.register_blueprint(users, url_prefix="/api")
app.register_blueprint(campaigns, url_prefix="/api")
app.register_blueprint(sessions, url_prefix="/api")


@app.route("/api/time")
def get_current_time():
    return {"time": time.time()}


@app.post("/api/logout")
def logout():
    try:
        session.clear()
        return {"message": "Successfully logged out"}, 200
    except Exception as ex:
        ic(ex)
        return {"error": "Could not log out"}, 500


@app.route("/api/user")
def get_users():
    try:
        db, cursor = dnd.db()
        q = "SELECT * FROM users"
        cursor.execute(q)

        one_user = cursor.fetchone()

        if one_user is None:
            return {"error": "User not found"}, 404

        return one_user

    except Exception as ex:
        ic(ex)
        return {"error": "Could not fetch user"}, 500

    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


if __name__ == "__main__":
    app.run(debug=True)
