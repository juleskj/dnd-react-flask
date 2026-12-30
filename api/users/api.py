from flask import Blueprint, render_template, session, request
from icecream import ic
import uuid
import dnd
from werkzeug.security import generate_password_hash
from werkzeug.security import check_password_hash
import time
import traceback
import os
import secrets, hashlib, time


users = Blueprint("users", __name__)

frontend_url = os.getenv("WEB_URL", "http://localhost:3000")

@users.route("/create-user", methods=["POST"])
def create_user():
    try:
        user_email = dnd.validate_user_email()
        user_password = dnd.validate_user_password_confirm()
        user_username = dnd.validate_user_username()
        user_pk = uuid.uuid4().hex
        user_verification_key = uuid.uuid4().hex
        user_activated_at = 0
        user_hashed_password = generate_password_hash(user_password)

        q = "INSERT INTO users VALUES (%s, %s, %s, %s, %s, %s, 0, 0, NULL,NULL )"
        db, cursor = dnd.db()
        db.start_transaction()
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
        q = "INSERT INTO user_roles VALUES (%s, 1)"
        cursor.execute(q, (user_pk,))
        db.commit()
        verification_url = f"{frontend_url}/verify-account/{user_verification_key}"

        email_verify_account = render_template(
            "emails/verify_account.html", verification_url=verification_url
        )

        dnd.send_email(user_email, "Verify your account", email_verify_account)
        return {"message": "User signed up successfully"}, 201

    except Exception as ex:
        print("CREATE USER ERROR:", repr(ex), flush=True)
        traceback.print_exc()

        if "db" in locals():
            db.rollback()
        # Duplicate email
        if "Duplicate entry" in str(ex) and user_email in str(ex):
            return {"error": "Email already registered"}, 400

        # Duplicate username
        elif "Duplicate entry" in str(ex) and user_username in str(ex):
            return {"error": "Username already registered"}, 400

        # User errors (optional)
        elif len(ex.args) > 1 and ex.args[1] == 400:
            return {"error": ex.args[0]}, 400

            # Any other error → system under maintenance
        else:
            return {"error": "System under maintenance"}, 500
    finally:
        if "cursor" in locals():
            cursor.close()
        if "db" in locals():
            db.close()


MAX_ATTEMPTS = 5
WINDOW_SECONDS = 15 * 60   # 15 minutter

@users.route("/login", methods=["POST"])
@dnd.no_cache
def login():
    try:
        user_email = dnd.validate_user_email()
        user_password = dnd.validate_user_password()

        ip = request.headers.get("X-Real-IP") or request.remote_addr
        cutoff = int(time.time()) - WINDOW_SECONDS

        db, cursor = dnd.db()

        # --- rate limit: per IP ---
        q = "SELECT COUNT(*) AS counts FROM login_attempts WHERE attempt_time > %s AND ip = %s"
        cursor.execute(q, (cutoff, ip))
        if cursor.fetchone()["counts"] >= MAX_ATTEMPTS:
            raise Exception("too many login attempts", 429)

        # --- rate limit: per account ---
        q = "SELECT COUNT(*) AS counts FROM login_attempts WHERE attempt_time > %s AND user_email = %s"
        cursor.execute(q, (cutoff, user_email))
        if cursor.fetchone()["counts"] >= MAX_ATTEMPTS:
            raise Exception("too many login attempts", 429)

        q = ("SELECT * FROM users JOIN user_roles ON users.user_pk = user_roles.user_fk "
             "WHERE user_email = %s")
        cursor.execute(q, (user_email,))
        user = cursor.fetchone()

        # same message whether the email is unknown or the password is wrong
        if not user or not check_password_hash(user["user_password"], user_password):
            q = "INSERT INTO login_attempts (ip, user_email, attempt_time) VALUES (%s, %s, %s)"
            cursor.execute(q, (ip, user_email, int(time.time())))
            db.commit()

            # how many failures now (incl. this one) for the account → warn near the limit
            q = "SELECT COUNT(*) AS counts FROM login_attempts WHERE attempt_time > %s AND user_email = %s"
            cursor.execute(q, (cutoff, user_email))
            remaining = MAX_ATTEMPTS - cursor.fetchone()["counts"]

            if remaining == 1:
                raise Exception("invalid credentials - 1 attempt left before lockout", 400)
            raise Exception("invalid credentials", 400)

        if user["user_verification_key"] != "":
            raise Exception("user not verified", 400)

        # success: reset counters
        q = "DELETE FROM login_attempts WHERE ip = %s OR user_email = %s"
        cursor.execute(q, (ip, user_email))
        db.commit()

        session["user"] = {
            "user_pk": user["user_pk"],
            "user_username": user["user_username"],
            "user_email": user["user_email"],
        }
        session.permanent = True
        return {"message": "User logged in successfully"}, 201

    except Exception as ex:
        ic(ex)
        if len(ex.args) > 1 and ex.args[1] == 429:
            return {"error": ex.args[0]}, 429
        if len(ex.args) > 1 and ex.args[1] == 400:
            return {"error": ex.args[0]}, 400
        return {"error": "Login failed"}, 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "db" in locals():
            db.close()


@users.route("/admin-login", methods=["POST"])
@dnd.no_cache
def admin_login():
    try:
        user_email = dnd.validate_user_email()
        user_password = dnd.validate_user_password()

        q = "SELECT * FROM users JOIN user_roles ON users.user_pk = user_roles.user_fk WHERE user_email = %s"
        db, cursor = dnd.db()
        cursor.execute(q, (user_email,))
        user = cursor.fetchone()
        if user["role_fk"] != 2:
            if not user:
                raise Exception("user not found", 400)
            raise Exception("user don't have admin permissions", 400)

        if not check_password_hash(user["user_password"], user_password):
            raise Exception("invalid credentials", 400)

        if user["user_verification_key"] != "":
            raise Exception("user not verified", 400)

        session["user"] = {
            "user_role": user["role_fk"],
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


@users.route("/get-users")
def get_users():

    try:
        db, cursor = dnd.db()
        q = "SELECT * FROM users JOIN user_roles ON users.user_pk = user_roles.user_fk JOIN roles ON user_roles.role_fk = roles.role_pk"
        cursor.execute(q)

        users = cursor.fetchall()

        if users is None:
            return {"error": "Users not found"}, 404

        return {"users": users}, 200

    except Exception as ex:
        ic(ex)
        return {"error": "Could not fetch user"}, 500

    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@users.route("/get-user", methods=["GET"])
def get_user():
    try:
        user = session.get("user")

        if not user:
            return {"error": "Not logged in"}, 401

        db, cursor = dnd.db()
        q = "SELECT user_roles.role_fk FROM user_roles WHERE user_roles.user_fk = %s"
        cursor.execute(q, (user["user_pk"],))
        user_role = cursor.fetchone() 

        return {"user": user, "user_role": user_role["role_fk"]}, 200
    except Exception as ex:
        ic(ex)
        return {"error": "Could not fetch user"}, 500
    finally:
        if "cursor" in locals():
            cursor.close()
        if "db" in locals():
            db.close()


@users.route("/verify-account/<verification_key>", methods=["GET"])
def verify_account(verification_key):
    try:
        user_verified_at = int(time.time())

        db, cursor = dnd.db()
        q = "UPDATE users SET user_verification_key = '', user_activated_at = %s WHERE user_verification_key = %s"
        cursor.execute(q, (user_verified_at, verification_key))
        db.commit()

        if cursor.rowcount != 1:
            raise Exception("Invalid key", 400)

        return {"message": "User verified"}, 201
    except Exception as ex:
        ic(ex)
        if "db" in locals():
            db.rollback()
        # User errors
        if len(ex.args) > 1 and ex.args[1] == 400:
            return ex.args[0], 400

        # System or developer error
        return {"error": "Cannot verify user"}, 500
    finally:
        if "cursor" in locals():
            cursor.close()
        if "db" in locals():
            db.close()


@users.route("/send-password-link-email", methods=["POST"])
def send_password_link():
    try:
        user_email = dnd.validate_user_email()

        db, cursor = dnd.db()

        q = "SELECT user_pk from users WHERE user_email = %s"
        cursor.execute(q, (user_email,))
        user = cursor.fetchone()
        
        if not user:
            return "error: email not found", 400

        token = secrets.token_urlsafe(32)
        user_pk = user["user_pk"]
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        expires = int(time.time()) + 3600  # 1 time

        q = """UPDATE users SET reset_token_hash=%s, reset_token_expires=%s WHERE user_pk=%s"""
        cursor.execute(q, (token_hash, expires, user_pk))
        db.commit()

        # use token insted of the actually user pk.
        reset_password_url = f"{frontend_url}/new-password/{token}"
        
        email_reset_password = render_template(
            "emails/reset_password.html",
            reset_password_url=reset_password_url,
        )

        
        dnd.send_email(user_email, "Reset your password", email_reset_password)
        return {"message": "Email sent successfully"}, 201
    except Exception as ex:
        if len(ex.args) > 1 and ex.args[1] == 400:
            return {"error": ex.args[0]}, 400

        return {"error": "Systems under maintenance"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@users.route("/reset-password/<token>", methods=["POST"])
def reset_password(token):
    try:
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        now = int(time.time())
        user_password = dnd.validate_user_password_confirm()
        user_hashed_password = generate_password_hash(user_password)

        db, cursor = dnd.db()

        q = """SELECT user_pk FROM users WHERE reset_token_hash=%s AND reset_token_expires > %s"""
        cursor.execute(q, (token_hash, now))
        row = cursor.fetchone()
        if not row:
            return {"error": "Invalid or expired link"}, 400

        user_pk = row["user_pk"]
        q = """UPDATE users SET user_password=%s, reset_token_hash=NULL, reset_token_expires=NULL WHERE user_pk=%s"""
        cursor.execute(q, (user_hashed_password, user_pk))
        db.commit()

        return {"message": "Password has been updated"}, 201
    except Exception as ex:
        if len(ex.args) > 1 and ex.args[1] == 400:
            return {"error": ex.args[0]}, 400

        return {"error": "System under maintenance"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@users.route("/block-user/<user_pk>", methods=["POST"])
def block_users(user_pk):
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        if not dnd.validate_admin(user):
            return {"error": "You are not authorized"}, 403

        user_blocked_at = int(time.time())
        db, cursor = dnd.db()
        q = "SELECT user_pk FROM users WHERE user_pk = %s"
        cursor.execute(q, (user_pk,))

        if not cursor.fetchone():
            return {"error": "User not found"}, 404

        q = "UPDATE users SET user_blocked_at = %s WHERE user_pk = %s"
        cursor.execute(
            q,
            (user_blocked_at, user_pk),
        )
        db.commit()
        return {"message": "User has been blocked"}, 201
    except Exception as ex:
        ic(ex)
        if "db" in locals():
            db.rollback()
        return {"error": "Could not block user"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@users.route("/unblock-user/<user_pk>", methods=["POST"])
def unblock_users(user_pk):
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        if not dnd.validate_admin(user):
            return {"error": "You are not authorized"}, 403

        db, cursor = dnd.db()
        q = "SELECT user_pk FROM users WHERE user_pk = %s"
        cursor.execute(q, (user_pk,))

        if not cursor.fetchone():
            return {"error": "User not found"}, 404

        q = "UPDATE users SET user_blocked_at = %s WHERE user_pk = %s"
        cursor.execute(
            q,
            (0, user_pk),
        )
        db.commit()
        return {"message": "User has been unblocked"}, 201
    except Exception as ex:
        ic(ex)
        if "db" in locals():
            db.rollback()
        return {"error": "Could not unblock user"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@users.route("/update-user-role/<user_pk>/<role_pk>", methods=["POST"])
def update_user_role(user_pk, role_pk):
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        if not dnd.validate_admin(user):
            return {"error": "You are not authorized"}, 403

        db, cursor = dnd.db()

        q = "SELECT user_pk FROM users WHERE user_pk = %s"
        cursor.execute(q, (user_pk,))

        if not cursor.fetchone():
            return {"error": "User not found"}, 404

        q = "SELECT role_pk FROM roles WHERE role_pk = %s"
        cursor.execute(q, (role_pk,))

        if not cursor.fetchone():
            return {"error": "Role not found"}, 404

        q = "UPDATE user_roles SET role_fk = %s WHERE user_fk = %s"
        cursor.execute(
            q,
            (role_pk, user_pk),
        )
        db.commit()
        return {"message": "User has been unblocked"}, 201
    except Exception as ex:
        ic(ex)
        if "db" in locals():
            db.rollback()
        return {"error": "Could not update user role"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()
