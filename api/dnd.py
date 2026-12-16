from flask import request, make_response, session
import re
import mysql.connector
from functools import wraps
import os, json
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
import smtplib
from icecream import ic
from pathlib import Path
from dotenv import load_dotenv

env = os.getenv("FLASK_ENV", "dev")
env_path = Path(__file__).resolve().parent / f".env-{env}"
load_dotenv(env_path)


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


def validate_user():
    user = session.get("user")

    if not user:
        return None

    return user


##############################
USER_ROLES = json.loads(os.getenv("USER_ROLES", "[]"))


def validate_dm(user=None):
    try:
        if not user:
            user = validate_user()

        if not user:
            return False

        database, cursor = db()
        q = " SELECT role_fk FROM user_roles WHERE user_fk = %s"
        cursor.execute(q, (user["user_pk"],))

        user_roles = cursor.fetchall()

        return any(int(role["role_fk"]) in USER_ROLES for role in user_roles)
    except Exception as ex:
        ic(ex)
        return False

    finally:
        if "cursor" in locals():
            cursor.close()
        if "database" in locals():
            database.close()


##############################


def validate_admin(user):
    return int(user["user_role"]) == 2


##############################


def validate_campaign_member(cursor, campaign_pk, user_pk):
    q = "SELECT EXISTS ( SELECT 1 FROM users_in_campaign WHERE campaign_fk = %s AND user_fk = %s ) AS is_member"
    cursor.execute(q, (campaign_pk, user_pk))
    result = cursor.fetchone()

    return bool(result["is_member"])


##############################

REGEX_EMAIL = r'^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$'


def validate_user_email():
    data = request.get_json()
    user_email = data.get("email", "").strip()
    if not re.match(REGEX_EMAIL, user_email):
        raise Exception("invalid email", 400)
    return user_email


##############################
USER_USERNAME_MIN = 4
USER_USERNAME_MAX = 20
REGEX_USER_USERNAME = "^[a-z0-9][a-z0-9_.-]*$"


def validate_user_username():
    data = request.get_json()
    user_username = data.get("username", "").strip()
    error = f"username min {USER_USERNAME_MIN} max {USER_USERNAME_MAX} characters"
    if not re.match(REGEX_USER_USERNAME, user_username):
        raise Exception("invalid username", 400)
    if len(user_username) < USER_USERNAME_MIN:
        raise Exception(error, 400)
    if len(user_username) > USER_USERNAME_MAX:
        raise Exception(error, 400)
    return user_username


##############################
USER_PASSWORD_MIN = 8
USER_PASSWORD_MAX = 50
REGEX_USER_PASSWORD = "^[^\x00-\x1f\x7f-\x9f]+$"


def validate_user_password():
    data = request.get_json()
    user_password = data.get("password", "").strip()
    error = f"password min {USER_PASSWORD_MIN} max {USER_PASSWORD_MAX} characters"
    if not re.match(REGEX_USER_PASSWORD, user_password):
        raise Exception("invalid password", 400)
    if len(user_password) < USER_PASSWORD_MIN:
        raise Exception(error, 400)
    if len(user_password) > USER_PASSWORD_MAX:
        raise Exception(error, 400)
    return user_password


##############################
def validate_user_password_confirm():
    data = request.get_json()
    user_password = data.get("password", "").strip()
    user_password_confirm = data.get("repeated-password", "").strip()
    if user_password != user_password_confirm:
        raise Exception(f"dnd_exception - passwords_dont_match", 400)
    if not re.match(REGEX_USER_PASSWORD, user_password_confirm):
        raise Exception(f"dnd exception - invalid password", 400)
    return user_password_confirm


def send_email(to_email, subject, template):
    try:
        sender_email = os.getenv("EMAIL_ADDRESS")
        password = os.getenv("EMAIL_PASSWORD")

        message = MIMEMultipart()
        message["From"] = f"D&D Planner <{sender_email}>"
        message["To"] = to_email
        message["Subject"] = subject

        # Body of the email
        message.attach(MIMEText(template, "html"))

        # Connect to Gmail's SMTP server and send the email
        with smtplib.SMTP("smtp.gmail.com", 587, timeout=30) as server:
            server.starttls()
            server.login(sender_email, password)
            server.sendmail(sender_email, to_email, message.as_string())

        return "email sent"

    except Exception as ex:
        print("EMAIL ERROR:", type(ex).__name__, str(ex), flush=True)
        raise
    finally:
        pass


##############################
TITLE_MIN = 1
TITLE_MAX = 20
REGEX_TITLE = f"^.{{{TITLE_MIN},{TITLE_MAX}}}$"


def validate_title():
    data = request.get_json()
    title = data.get("title", "").strip()
    print(title)
    error = f"title min {TITLE_MIN} max {TITLE_MAX} characters"
    if len(title) < TITLE_MIN:
        raise Exception(error, 400)
    if len(title) > TITLE_MAX:
        raise Exception(error, 400)
    return title


##############################
DESCRIPTION_MAX = 10000


def validate_description():
    data = request.get_json()
    description = data.get("description", "").strip()
    error = f"description max {DESCRIPTION_MAX} characters"
    if len(description) > DESCRIPTION_MAX:
        raise Exception(error, 400)
    return description


NOTES_MAX = 200


def validate_dm_notes():
    data = request.get_json()
    dm_notes = data.get("dm_notes", "").strip()
    error = f"dm notes max {NOTES_MAX} characters"
    if len(dm_notes) > NOTES_MAX:
        raise Exception(error, 400)
    return dm_notes


def validate_player_note():
    data = request.get_json()
    dm_notes = data.get("player_note", "").strip()
    error = f"player note max {NOTES_MAX} characters"
    if len(dm_notes) > NOTES_MAX:
        raise Exception(error, 400)
    return dm_notes


def get_session_campaign(cursor, session_pk):
    q = "SELECT campaign_fk FROM sessions_in_campaign WHERE session_fk = %s"
    cursor.execute(q, (session_pk,))
    result = cursor.fetchone()

    if not result:
        return None

    return result["campaign_fk"]
