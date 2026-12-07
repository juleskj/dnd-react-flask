from flask import Blueprint, session
from icecream import ic
import uuid
import dnd

campaigns = Blueprint("campaigns", __name__)


@campaigns.route("/get-campaigns", methods=["GET"])
def get_campaigns():
    try:
        user = session.get("user")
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


@campaigns.route("/create-campaign", methods=["POST"])
def create_campaign():
    try:
        campaign_pk = uuid.uuid4().hex
        campaign_name = dnd.validate_title()
        user = session.get("user")

        db, cursor = dnd.db()
        db.start_transaction()
        q = "INSERT INTO campaigns VALUES(%s, %s)"
        cursor.execute(q, (campaign_pk, campaign_name))
        q = "INSERT  INTO users_in_campaign VALUES(%s, %s)"
        cursor.execute(q, (campaign_pk, user["user_pk"]))
        db.commit()

        return {"message": "Campaign created successfully"}, 201
    except Exception as ex:
        if "db" in locals():
            db.rollback()
        if len(ex.args) > 1 and ex.args[1] == 400:
            return {"error": ex.args[0]}, 400

        return {"error": "System under maintenance"}, 500
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()


# @campaigns.route("/delete-campaign", methods=["DELETE"])
# def delete_campaign():
