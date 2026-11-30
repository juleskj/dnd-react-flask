import time
from flask import Flask, session
import dnd
import os
from icecream import ic
from dotenv import load_dotenv

load_dotenv()

from users.api import users

app = Flask(__name__)
app.secret_key = os.getenv("SECRET_KEY")

app.register_blueprint(users, url_prefix="/api")
print(app.url_map)


@app.route("/api/time")
def get_current_time():
    return {"time": time.time()}


@app.route("/api/user")
def get_users():

    try:
        db, cursor = dnd.db()
        q = "SELECT * FROM `users`"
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
