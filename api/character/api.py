from flask import Blueprint, request, session, jsonify, send_from_directory
from icecream import ic

import dnd
import  json, time


import validate as v



character = Blueprint('character', __name__)

@character.route('/api/create-character-view', methods=['POST','GET'])
def create_character_view():
    
    if request.method == "POST":
        user = session.get("user")
        try:

            
            user_pk = user["user_pk"]

            data= request.get_json(silent=True) or {}
            new_char = data.get("newCharacter") or {}

            character_name = v.validate_text(new_char.get("character_name", ""))
            character_id = v.validate_uuid4_without_dashes(new_char.get("character_pk", ""))
            epoch_now = int(time.time())

            db, cursor = dnd.db()
            q="INSERT INTO `characters`(`character_pk`, `user_fk`, `character_name`, `character_created_at`) VALUES (%s,%s,%s,%s)"
            cursor.execute(q,(character_id,user_pk,character_name,epoch_now))

            db.commit()

            return jsonify({
                "success": True,
                "message": "character sheet created successfully",
                  
            }), 201
        
        except Exception as ex:
            ic(ex)
            return {"error": "Could not create character sheet"}, 500
        
        finally:
            if "db" in locals():
                db.close()
            if "cursor" in locals():
                cursor.close()

    if request.method == "GET":
            user = session.get("user")
            try:
                                    
                user_pk = user["user_pk"]

                db,cursor = dnd.db()
                q= """SELECT c.character_pk, c.character_name,
                JSON_VALUE(s.sheet, '$.level') AS level,
                JSON_VALUE(s.sheet, '$.info.race') AS race
                FROM characters c
                LEFT JOIN character_sheets s ON s.character_fk = c.character_pk
                WHERE c.user_fk = %s"""
   
                cursor.execute(q,(user_pk,))

                characters = cursor.fetchall()

                

                return jsonify({
                            "success": True,
                            "message": "characters fetched successfully",
                            "characters": characters     
                            
                }), 200
            
            except Exception as ex:
                ic(ex)
                return {"error": "Could not process GET request"}, 500
            
            finally:
                if "db" in locals():
                    db.close()
                if "cursor" in locals():
                    cursor.close()  



def clean(value):
    """Validate every string in the sheet."""
    if isinstance(value, str):
        return v.validate_text(value)
    if isinstance(value, list):
        return [clean(item) for item in value]
    if isinstance(value, dict):
        return {v.validate_text(key): clean(item) for key, item in value.items()}
    return value


@character.route('/api/character-sheet/<character_pk>', methods=['GET', 'POST'])
def character_sheet(character_pk):
    user = session.get("user")
    
    if not v.validate_uuid4_without_dashes(character_pk):
        return {"error": "Invalid character_pk"}, 400
    
    try:
        user_pk = user["user_pk"]
        db, cursor = dnd.db()
        db.start_transaction()
        cursor.execute(
            """SELECT c.character_name, s.sheet FROM characters c
               LEFT JOIN character_sheets s ON s.character_fk = c.character_pk
               WHERE c.character_pk = %s AND c.user_fk = %s""",
            (character_pk, user_pk))
        row = cursor.fetchone()
        if not row:
            return {"error": "Character not found"}, 404

        if request.method == "GET":
            sheet = json.loads(row["sheet"] or "{}")
            sheet["name"] = row["character_name"]
            return {"sheet": sheet}, 200

        data = request.get_json(silent=True) or {}
        if not isinstance(data.get("sheet"), dict):
            return {"error": "Invalid data"}, 400
        sheet = clean(data["sheet"])
        name = sheet.get("name")
        if not isinstance(name, str) or not 0 < len(name) <= 50:
            return {"error": "Name must be 1-50 characters"}, 400

        cursor.execute(
            "UPDATE characters SET character_name = %s WHERE character_pk = %s",
            (name, character_pk))
        cursor.execute(
            """INSERT INTO character_sheets (character_fk, sheet) VALUES (%s, %s)
               ON DUPLICATE KEY UPDATE sheet = VALUES(sheet)""",
            (character_pk, json.dumps(sheet)))
        db.commit()
        return {"success": True}, 200

    except ValueError as ex:
        return {"error": str(ex)}, 400
    except Exception as ex:
        ic(ex)
        if "db" in locals(): db.rollback()
        return {"error": "Could not process request"}, 500
    finally:
        if "cursor" in locals(): cursor.close()
        if "db" in locals(): db.close()



@character.route('/api/delete-character-sheet/<character_pk>', methods=['DELETE'])
def delete_char_sheet(character_pk):
    user = session.get("user")
    if not v.validate_uuid4_without_dashes(character_pk):
        return {"error": "Invalid character_pk"}, 400

    if not user_pk:
        return {"error": "Unauthorized"}, 401
    try:
        user_pk = user["user_pk"]   

        db, cursor = dnd.db()
        db.start_transaction()
        q="DELETE FROM `characters` WHERE `character_pk`=%s AND `user_fk`=%s"
        cursor.execute(q,(character_pk,user_pk))

        db.commit()
        return {"success": True}, 200
    
    
    except Exception as ex:
        ic(ex)
        if "db" in locals(): db.rollback()
        return {"error": "Could not process request"}, 500
    finally:
        if "db" in locals(): db.close()
        if "cursor" in locals(): cursor.close()
