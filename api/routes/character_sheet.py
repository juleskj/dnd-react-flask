from flask import Blueprint, request, session, jsonify, send_from_directory
from icecream import ic

import dnd
import traceback, os, uuid, json

from routes import validate as v

char_sheet = Blueprint('character_sheet', __name__)

@char_sheet.route('/api/create-character-view', methods=['POST','GET'])
def create_character_view():
    user = True
    if request.method == "POST" and user:
        try:

            user_pk = "8813d4956ab74e7bb2b8ff6d43c60f29"

            data= request.get_json(silent=True) or {}
            new_char = data.get("newCharacter") or {}

            character_name = v.validate_text(new_char.get("characterName", ""))
            character_id = v.validate_uuid4_without_dashes(new_char.get("id", ""))

            db, cursor = dnd.db()
            q="INSERT INTO `characters`(`character_pk`, `user_fk`, `character_name`) VALUES (%s,%s,%s)"
            cursor.execute(q,(character_id,user_pk,character_name))

            db.commit()

            return jsonify({"message": "Character sheet created successfully"}), 201
        except Exception as ex:
            ic(ex)
            return {"error": "Could not create character sheet"}, 500
        finally:
            if "db" in locals():
                db.close()
            if "cursor" in locals():
                cursor.close()
    if request.method == "GET" and user:
            try:
                return jsonify({"message": "Character sheet creation endpoint is working"}), 200
            except Exception as ex:
                ic(ex)
                return {"error": "Could not process GET request"}, 500  
    