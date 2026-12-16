from flask import Blueprint, session, request
from icecream import ic
from datetime import datetime
import uuid
import dnd

sessions = Blueprint("sessions", __name__)


@sessions.route("/get-sessions", methods=["GET"])
def get_sessions():
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        limit = request.args.get("limit", type=int)
        campaign_pk = request.args.get("campaign_pk")

        if not campaign_pk:
            return {"error": "Campaign ID is required"}, 400

        db, cursor = dnd.db()

        if not dnd.validate_campaign_member(cursor, campaign_pk, user["user_pk"]):
            return {"error": "You are not a campaign member"}, 403

        q = "SELECT * FROM sessions JOIN sessions_in_campaign ON sessions.session_pk = sessions_in_campaign.session_fk WHERE sessions_in_campaign.campaign_fk=%s ORDER BY session_date DESC"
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
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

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


@sessions.route("/get-session/<session_pk>", methods=["GET"])
def get_session(session_pk):
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        db, cursor = dnd.db()
        q = "SELECT * FROM sessions WHERE session_pk = %s"
        cursor.execute(q, (session_pk,))
        dnd_session = cursor.fetchone()

        if not dnd_session:
            return {"error": "Session not found"}, 404

        is_user_creator = user["user_pk"] == dnd_session["session_user_fk"]

        campaign_pk = dnd.get_session_campaign(cursor, session_pk)

        if not campaign_pk:
            return {"error": "Session not found"}, 404
        if not dnd.validate_campaign_member(cursor, campaign_pk, user["user_pk"]):
            return {"error": "You are not a campaign member"}, 403

        q = "SELECT EXISTS ( SELECT * FROM participants_in_session WHERE session_fk = %s AND user_fk = %s ) AS is_user_participating_in_session"
        cursor.execute(q, (session_pk, user["user_pk"]))
        result = cursor.fetchone()
        is_user_participating_in_session = bool(
            result["is_user_participating_in_session"]
        )

        q = "SELECT users.user_username FROM participants_in_session JOIN users ON participants_in_session.user_fk = users.user_pk WHERE participants_in_session.session_fk = %s"
        cursor.execute(q, (session_pk,))
        participants = cursor.fetchall()

        q = "SELECT player_notes.player_note_text FROM player_notes JOIN player_notes_in_session ON player_notes.player_note_pk = player_notes_in_session.player_note_fk WHERE player_notes.user_fk = %s AND player_notes_in_session.session_fk = %s"
        cursor.execute(q, (user["user_pk"], session_pk))
        player_note = cursor.fetchone()

        return {
            "session": dnd_session,
            "participants": participants,
            "player_note": player_note,
            "is_user_participating_in_session": is_user_participating_in_session,
            "is_user_creator": is_user_creator,
        }, 200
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
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        if not dnd.validate_dm(user):
            return {"error": "You are not authorized"}, 403

        session_pk = uuid.uuid4().hex
        data = request.get_json()
        date = data.get("date")
        session_date = datetime.strptime(date, "%Y-%m-%dT%H:%M")
        session_name = dnd.validate_title()
        session_description = dnd.validate_description()
        session_dm_notes = dnd.validate_dm_notes() or None
        db, cursor = dnd.db()
        db.start_transaction()

        if not dnd.validate_campaign_member(cursor, campaign_pk, user["user_pk"]):
            return {"error": "You are not a campaign member"}, 403

        q = "INSERT INTO sessions VALUES (%s, %s, %s, %s, %s, %s)"
        cursor.execute(
            q,
            (
                session_pk,
                session_name,
                session_date,
                session_description,
                session_dm_notes,
                user["user_pk"],
            ),
        )
        q = "INSERT INTO sessions_in_campaign VALUES (%s, %s)"
        cursor.execute(q, (campaign_pk, session_pk))
        q = "INSERT INTO participants_in_session VALUES (%s, %s)"
        cursor.execute(q, (session_pk, user["user_pk"]))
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
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        if not dnd.validate_dm(user):
            return {"error": "You are not authorized"}, 403

        data = request.get_json()
        session_date = datetime.strptime(data.get("date"), "%Y-%m-%dT%H:%M")
        session_name = dnd.validate_title()
        session_description = dnd.validate_description()
        session_dm_notes = dnd.validate_dm_notes() or None
        db, cursor = dnd.db()
        campaign_pk = dnd.get_session_campaign(cursor, session_pk)

        if not campaign_pk:
            return {"error": "Session not found"}, 404

        if not dnd.validate_campaign_member(cursor, campaign_pk, user["user_pk"]):
            return {"error": "You are not a campaign member"}, 403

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


@sessions.route("/create-player-note/<session_pk>", methods=["POST"])
def create_player_note(session_pk):
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        player_note_pk = uuid.uuid4().hex
        player_note_text = dnd.validate_player_note()
        db, cursor = dnd.db()
        db.start_transaction()

        campaign_pk = dnd.get_session_campaign(cursor, session_pk)

        if not campaign_pk:
            return {"error": "Session not found"}, 404

        if not dnd.validate_campaign_member(cursor, campaign_pk, user["user_pk"]):
            return {"error": "You are not a campaign member"}, 403

        q = "INSERT INTO player_notes VALUES(%s, %s, %s)"
        cursor.execute(
            q,
            (player_note_pk, player_note_text, user["user_pk"]),
        )
        q = "INSERT INTO player_notes_in_session VALUES(%s, %s)"
        cursor.execute(
            q,
            (session_pk, player_note_pk),
        )
        db.commit()
        return {
            "message": "Player note created successfully",
            "player_note": player_note_text,
        }, 201
    except Exception as ex:
        ic(ex)
        if "db" in locals():
            db.rollback()
        return {"error": "Could not create player note"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@sessions.route("/delete-session/<session_pk>", methods=["DELETE"])
def delete_session(session_pk):
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        if not dnd.validate_dm(user):
            return {"error": "You are not authorized"}, 403

        db, cursor = dnd.db()

        campaign_pk = dnd.get_session_campaign(cursor, session_pk)

        if not campaign_pk:
            return {"error": "Session not found"}, 404

        if not dnd.validate_campaign_member(cursor, campaign_pk, user["user_pk"]):
            return {"error": "You are not a campaign member"}, 403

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


@sessions.route("/join-session/<session_pk>", methods=["POST"])
def join_session(session_pk):
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        db, cursor = dnd.db()
        campaign_pk = dnd.get_session_campaign(cursor, session_pk)

        if not campaign_pk:
            return {"error": "Session not found"}, 404

        if not dnd.validate_campaign_member(cursor, campaign_pk, user["user_pk"]):
            return {"error": "You are not a campaign member"}, 403

        q = "SELECT EXISTS ( SELECT 1 FROM participants_in_session WHERE session_fk = %s AND user_fk = %s ) AS is_participating"
        cursor.execute(q, (session_pk, user["user_pk"]))

        if cursor.fetchone()["is_participating"]:
            return {"error": "Already participating"}, 409

        q = "INSERT INTO participants_in_session VALUES(%s, %s)"
        cursor.execute(
            q,
            (session_pk, user["user_pk"]),
        )
        db.commit()
        return {"message": "User joined session successfully"}, 201
    except Exception as ex:
        ic(ex)

        if "db" in locals():
            db.rollback()

        return {"error": "Could not join session"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()
