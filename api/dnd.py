from flask import request, make_response
import re
import mysql.connector
from functools import wraps
import os

from icecream import ic

ic.configureOutput(prefix=f"----- | ", includeContext=True)


def db():
    try:
        db = mysql.connector.connect(
            host=os.getenv("DB_HOST"),
            port=int(os.getenv("DB_PORT", "3306")),
            user=os.getenv("DB_USER", "root"),
            password=os.getenv("DB_PASSWORD"),
            database=os.getenv("DB_NAME", "dnd"),
        )
        cursor = db.cursor(dictionary=True)
        return db, cursor
    except Exception as e:
        print(e, flush=True)
        raise Exception(" exception - Database under maintenance", 500)


##############################
def no_cache(view):
    @wraps(view)
    def no_cache_view(*args, **kwargs):
        response = make_response(view(*args, **kwargs))
        response.headers["Cache-Control"] = (
            "no-store, no-cache, must-revalidate, max-age=0"
        )
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
        return response

    return no_cache_view


##############################

REGEX_EMAIL = '^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$'


def validate_user_email():
    data = request.get_json()
    user_email = data.get("email", "").strip()
    if not re.match(REGEX_EMAIL, user_email):
        raise Exception("invalid_email", 400)
    return user_email


##############################
USER_USERNAME_MIN = 4
USER_USERNAME_MAX = 20
REGEX_USER_USERNAME = f"^.{{{USER_USERNAME_MIN},{USER_USERNAME_MAX}}}$"


def validate_user_username():
    data = request.get_json()
    print("Received data:", request.get_json())
    user_username = data.get("username", "").strip()
    error = f"username min {USER_USERNAME_MIN} max {USER_USERNAME_MAX} characters"
    if len(user_username) < USER_USERNAME_MIN:
        raise Exception(error, 400)
    if len(user_username) > USER_USERNAME_MAX:
        raise Exception(error, 400)
    return user_username


##############################
USER_PASSWORD_MIN = 6
USER_PASSWORD_MAX = 50
REGEX_USER_PASSWORD = f"^.{{{USER_PASSWORD_MIN},{USER_PASSWORD_MAX}}}$"


def validate_user_password():
    data = request.get_json()
    user_password = data.get("password", "").strip()
    if not re.match(REGEX_USER_PASSWORD, user_password):
        raise Exception("invalid_password", 400)
    return user_password


##############################
def validate_user_password_confirm():
    data = request.get_json()
    user_password = data.get("password", "").strip()
    user_password_confirm = data.get("repeated-password", "").strip()
    if user_password != user_password_confirm:
        raise Exception(f"dnd_exception - passwords_dont_match", 400)
    if not re.match(REGEX_USER_PASSWORD, user_password_confirm):
        raise Exception(f"dnd_exception - invalid_confirm_password", 400)
    return user_password_confirm
