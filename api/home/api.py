from flask import Blueprint, request, session, jsonify, send_from_directory
from icecream import ic

import dnd
import traceback, os, uuid, json


import validate as v

home = Blueprint('home', __name__)

@home.route("/api/front-page", methods=["GET"])
def get_front_page():

    try:
        
        user = session.get("user")
        user_pk = user["user_pk"]

        db, cursor = dnd.db()
        
        q="""
            SELECT wiki_pk, wiki_name
            FROM wikipedia
            WHERE user_fk = %s
            ORDER BY wiki_name ASC
        """
        cursor.execute(q, (user_pk,))

        wikis = cursor.fetchall()

        q="""
            SELECT `character_pk`, `character_name`
            FROM characters
            WHERE user_fk = %s ORDER BY 
            character_created_at DESC
            LIMIT 5
            
        """
        cursor.execute(q,(user_pk,))

        characters = cursor.fetchall()

        q= """
        SELECT c.campaign_pk, c.campaign_name FROM campaigns c 
        INNER JOIN users_in_campaign cu ON c.campaign_pk = cu.campaign_fk 
        WHERE cu.user_fk = %s;
        """
        cursor.execute(q,(user_pk,))

        campaigns = cursor.fetchall()

        return {
            "succses": "get front page",
            "wikis": wikis,
            "campaigns": campaigns,
            "characters": characters
        }, 200

    except Exception as e:
        print(e)
        return {
            "error": "Could not load front page",
            "message": "Something went wrong while loading your data."
        }, 500

    finally:
        if "db" in locals(): db.close
        if "cursor" in locals(): cursor.close