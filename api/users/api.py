from flask import Blueprint, request, session
from icecream import ic
import uuid
import dnd
from werkzeug.security import generate_password_hash
from werkzeug.security import check_password_hash

users = Blueprint("users", __name__)


@users.route("/create-user", methods=["POST"])
def create_user():
    try:
        user_email = dnd.validate_user_email()
        user_password = dnd.validate_user_password()
        user_username = dnd.validate_user_username()
        user_pk = uuid.uuid4().hex
        user_verification_key = uuid.uuid4().hex
        user_activated_at = 0
        user_hashed_password = generate_password_hash(user_password)

        q = "INSERT INTO users VALUES (%s, %s, %s, %s, %s, %s, 0, 0 )"
        db, cursor = dnd.db()
        cursor.execute(
            q,
            (
                user_pk,
                user_username,
                user_email,
                user_hashed_password,
                user_activated_at,
                user_verification_key,
            ),
        )
        db.commit()
        return {"message": "User signed up successfully"}, 201

    except Exception as ex:
        ic(ex)
        return {"error": "User signup failed"}, 500
    finally:
        if "cursor" in locals():
            cursor.close()
        if "db" in locals():
            db.close()


@users.route("/login", methods=["POST"])
@dnd.no_cache
def login():
    try:
        user_email = dnd.validate_user_email()
        user_password = dnd.validate_user_password()

        q = "SELECT * FROM users WHERE user_email = %s"
        db, cursor = dnd.db()
        cursor.execute(q, (user_email,))
        user = cursor.fetchone()
        if not user:
            raise Exception("user not found", 400)

        if not check_password_hash(user["user_password"], user_password):
            raise Exception("invalid credentials", 400)

        if user["user_verification_key"] is not None:
            raise Exception("user not verified", 400)

        session["user"] = {
            "user_pk": user["user_pk"],
            "user_username": user["user_username"],
            "user_email": user["user_email"],
        }

        return {"message": "User logged in successfully"}, 201

    except Exception as ex:
        ic(ex)
        if len(ex.args) > 1 and ex.args[1] == 400:
            return {"error": ex.args[0]}, 400

        return {"error": "Login failed"}, 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "db" in locals():
            db.close()


@users.route("/user", methods=["GET"])
def get_user():
    user = session.get("user")

    if not user:
        return {"error": "Not logged in"}, 401

    return {"user": user}, 200
