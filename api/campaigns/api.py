from flask import Blueprint
from icecream import ic
import uuid
import dnd

campaigns = Blueprint("campaigns", __name__)


@campaigns.route("/get-campaigns", methods=["GET"])
def get_campaigns():
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        db, cursor = dnd.db()
        q = "SELECT * FROM campaigns JOIN users_in_campaign ON campaigns.campaign_pk = users_in_campaign.campaign_fk WHERE users_in_campaign.user_fk = %s"
        cursor.execute(q, (user["user_pk"],))
        campaigns = cursor.fetchall()
        return {"campaigns": campaigns}, 200
    except Exception as ex:
        ic(ex)
        return {"error": "Could not fetch campaigns"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()



@campaigns.route("/get-campaign/<campaign_pk>", methods=["GET"])
def get_campaign(campaign_pk):
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        db, cursor = dnd.db()
        q = "SELECT * FROM campaigns WHERE campaign_pk = %s"
        cursor.execute(q, (campaign_pk,))
        campaign = cursor.fetchone()

        if not campaign:
            return {"error": "Campaign not found"}, 404

        q = "SELECT EXISTS ( SELECT * FROM users_in_campaign WHERE campaign_fk = %s AND user_fk = %s ) AS is_user_in_campaign"
        cursor.execute(q, (campaign_pk, user["user_pk"]))
        result = cursor.fetchone()
        is_user_in_campaign = bool(result["is_user_in_campaign"])

        return {"campaign": campaign, "is_user_in_campaign": is_user_in_campaign}, 200
    except Exception as ex:
        ic(ex)
        if len(ex.args) > 1 and ex.args[1] == 400:
            return {"error": ex.args[0]}, 400

        return {"error": "System under maintenance"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@campaigns.route("/create-campaign", methods=["POST"])
def create_campaign():
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        if not dnd.validate_dm(user):
            return {"error": "You are not authorized"}, 403

        campaign_pk = uuid.uuid4().hex
        campaign_name = dnd.validate_title()

        db, cursor = dnd.db()
        db.start_transaction()
        q = "INSERT INTO `campaigns`(`campaign_pk`, `campaign_name`) VALUES(%s, %s)"
        cursor.execute(q, (campaign_pk, campaign_name))
        q = "INSERT INTO `users_in_campaign`(`campaign_fk`, `user_fk`) VALUES(%s, %s)"
        cursor.execute(q, (campaign_pk, user["user_pk"]))
        db.commit()

        
        return {
            "message": "Campaign created successfully",
            "campaign_pk": campaign_pk,
            "campaign_name": campaign_name
        }, 201
    except Exception as ex:
        ic(ex)
        if "db" in locals():
            db.rollback()
        print("CREATE CAMPAIGN ERROR:", repr(ex))
        if len(ex.args) > 1 and ex.args[1] == 400:
            return {"error": ex.args[0]}, 400
        
        return {"error": "System under maintenance"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


@campaigns.route("/join-campaign/<campaign_pk>", methods=["POST"])
def join_campaign(campaign_pk):
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        db, cursor = dnd.db()
        q = "SELECT campaign_pk FROM campaigns WHERE campaign_pk = %s"
        cursor.execute(q, (campaign_pk,))
        campaign = cursor.fetchone()

        if not campaign:
            return {"error": "Campaign not found"}, 404

        if dnd.validate_campaign_member(cursor, campaign_pk, user["user_pk"]):
            return {"error": "Already a member"}, 409

        q = "INSERT INTO users_in_campaign VALUES(%s, %s)"
        cursor.execute(
            q,
            (campaign_pk, user["user_pk"]),
        )
        db.commit()
        return {"message": "User joined campaign successfully"}, 201
    except Exception as ex:
        ic(ex)
        if "db" in locals():
            db.rollback()

        return {"error": "Could not join campaign"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


# @campaigns.route("/delete-campaign", methods=["DELETE"])
# def delete_campaign():
