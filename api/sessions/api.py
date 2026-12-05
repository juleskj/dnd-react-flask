from flask import Blueprint, session, request
from icecream import ic
from datetime import datetime
import uuid
import dnd

sessions = Blueprint("sessions", __name__)


@sessions.route("/get-sessions", methods=["GET"])
def get_sessions():
    try:
        limit = request.args.get("limit", type=int)
        db, cursor = dnd.db()
        q = "SELECT * FROM sessions JOIN sessions_in_campaign ON sessions.session_pk = sessions_in_campaign.session_fk WHERE sessions_in_campaign.campaign_fk=%s ORDER BY session_date ASC"

        params = [request.args.get("campaign_pk")]

        if limit is not None:
            if limit < 1 or limit > 100:
                return {"error": "Invalid limit"}, 400

            q += " LIMIT %s"
            params.append(limit)
        cursor.execute(q, tuple(params))
        sessions = cursor.fetchall()
        return {"sessions": sessions}, 200
    except Exception as ex:
        ic(ex)
        return {"error": "Could not fetch sessions"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@sessions.route("/get-user-sessions", methods=["GET"])
def get_user_sessions():
    try:
        user = session.get("user")
        db, cursor = dnd.db()
        q = "SELECT * FROM sessions JOIN sessions_in_campaign ON sessions.session_pk = sessions_in_campaign.session_fk JOIN campaigns ON sessions_in_campaign.campaign_fk = campaigns.campaign_pk JOIN users_in_campaign ON campaigns.campaign_pk = users_in_campaign.campaign_fk WHERE users_in_campaign.user_fk = %s ORDER BY session_date ASC"
        cursor.execute(q, (user["user_pk"],))
        sessions = cursor.fetchall()
        return {"sessions": sessions}, 200
    except Exception as ex:
        ic(ex)
        return {"error": "Could not fetch sessions"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@sessions.route("/get-session", methods=["GET"])
def get_session():
    try:
        session_pk = request.args.get("session_pk")
        db, cursor = dnd.db()
        q = "SELECT * FROM sessions WHERE session_pk=%s"
        cursor.execute(q, (session_pk,))
        session = cursor.fetchone()
        if not session:
            return {"error": "Session not found"}, 404

        return {"session": session}, 200
    except Exception as ex:
        ic(ex)
        return {"error": "Could not fetch session"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@sessions.route("/create-session/<campaign_pk>", methods=["POST"])
def create_session(campaign_pk):
    try:
        campaign_pk = campaign_pk
        session_pk = uuid.uuid4().hex
        data = request.get_json()
        date = data.get("date")
        session_date = datetime.strptime(date, "%Y-%m-%dT%H:%M")
        session_name = dnd.validate_title()
        session_description = dnd.validate_description()
        session_dm_notes = dnd.validate_dm_notes() or None
        session_player_notes = None
        db, cursor = dnd.db()
        db.start_transaction()
        q = "INSERT INTO sessions VALUES (%s, %s, %s, %s, %s, %s)"
        cursor.execute(
            q,
            (
                session_pk,
                session_name,
                session_date,
                session_description,
                session_dm_notes,
                session_player_notes,
            ),
        )
        q = "INSERT INTO sessions_in_campaign VALUES (%s, %s)"
        cursor.execute(q, (campaign_pk, session_pk))
        db.commit()

        return {"message": "Session created successfully"}, 201
    except Exception as ex:
        ic(ex)
        if "db" in locals():
            db.rollback()
        return {"error": "Could not create session"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@sessions.route("/update-session/<session_pk>", methods=["POST"])
def update_session(session_pk):
    try:
        session_pk = session_pk
        data = request.get_json()
        session_date = datetime.strptime(data.get("date"), "%Y-%m-%dT%H:%M")
        session_name = dnd.validate_title()
        session_description = dnd.validate_description()
        session_dm_notes = dnd.validate_dm_notes() or None
        db, cursor = dnd.db()
        q = "UPDATE sessions SET session_date = %s, session_name = %s, session_description = %s, session_dm_notes = %s WHERE session_pk = %s"
        cursor.execute(
            q,
            (
                session_date,
                session_name,
                session_description,
                session_dm_notes,
                session_pk,
            ),
        )
        db.commit()

        return {"message": "Session updated successfully"}, 200
    except Exception as ex:
        ic(ex)
        return {"error": "Could not update session"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@sessions.route("/delete-session/<session_pk>", methods=["DELETE"])
def delete_session(session_pk):
    try:
        session_pk = session_pk
        db, cursor = dnd.db()
        q = "DELETE FROM sessions WHERE session_pk = %s"
        cursor.execute(q, (session_pk,))
        db.commit()

        return {"message": "Session deleted successfully"}, 200
    except Exception as ex:
        ic(ex)
        return {"error": "Could not delete session"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()
