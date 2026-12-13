from flask import Blueprint, request, session, jsonify, send_from_directory
from icecream import ic

import dnd
import  json, time, uuid, os


import validate as v



character = Blueprint('character', __name__)


@character.route('/api/character-owner/<character_pk>', methods=['GET'])
def get_character_owner(character_pk):
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        user_pk = user["user_pk"]

        db, cursor = dnd.db()

        q = """
            SELECT EXISTS (
                SELECT 1
                FROM characters
                WHERE character_pk = %s
                  AND user_fk = %s
            ) AS owns_character
        """

        cursor.execute(q, (character_pk, user_pk))
        result = cursor.fetchone()

        return {"is_owner": bool(result["owns_character"])}, 200

    except Exception as ex:
        if (len(ex.args) >= 2
            and isinstance(ex.args[1], int)
            and 400 <= ex.args[1] < 500):
            return {"error": ex.args[0]}, ex.args[1]

                    
        return {"error": "Something went wrong"}, 500

    
    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()
        



@character.route('/api/create-character-view', methods=['POST','GET'])
def create_character_view():
    user = dnd.validate_user()
    
    if not user:
        return {"error": "You must be logged in"}, 401

    user_pk = user["user_pk"]
    
    if request.method == "POST":
        
        try:
            
            data= request.get_json(silent=True) or {}
            
            character_name = v.validate_text(data.get("character_name", ""))
            character_id = uuid.uuid4().hex
            epoch_now = int(time.time())

            db, cursor = dnd.db()
            q="INSERT INTO `characters`(`character_pk`, `user_fk`, `character_name`, `character_created_at`) VALUES (%s,%s,%s,%s)"
            cursor.execute(q,(character_id,user_pk,character_name,epoch_now))

            db.commit()

            return {
                "success": True,
                "message": "character sheet created successfully",
                "character_name":character_name,
                "character_pk":character_id

                  
            }, 201
        
        except Exception as ex:
            ic(ex)
            if len(ex.args) == 2 and isinstance(ex.args[1], int):
                        message, status = ex.args
                        return {"error": message}, status
                                
            return {"error": "Something went wrong"}, 500
        
        finally:
            if "db" in locals():
                db.close()
            if "cursor" in locals():
                cursor.close()

    if request.method == "GET":
            
            try:
                                    
                db,cursor = dnd.db()
                q= """SELECT c.character_pk, c.character_name,
                JSON_VALUE(s.sheet, '$.level') AS level,
                JSON_VALUE(s.sheet, '$.info.race') AS race
                FROM characters c
                LEFT JOIN character_sheets s ON s.character_fk = c.character_pk
                WHERE c.user_fk = %s"""
   
                cursor.execute(q,(user_pk,))

                characters = cursor.fetchall()

                return {
                    "success": True,
                    "message": "characters fetched successfully",
                    "characters": characters     
                    
                }, 200
            
            except Exception as ex:
                ic(ex)
                            
                if (len(ex.args) >= 2
                    and isinstance(ex.args[1], int)
                    and 400 <= ex.args[1] < 500):
                    return {"error": ex.args[0]}, ex.args[1]
        
                            
                return {"error": "Something went wrong"}, 500
            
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

    user = dnd.validate_user()
        
    if not user:
        return {"error": "You must be logged in"}, 401

    user_pk = user["user_pk"]

    if not v.validate_uuid4_without_dashes(character_pk):
        return {"error": "Invalid character id"}, 400

    try:
        db, cursor = dnd.db()
        db.start_transaction()

        cursor.execute(
            """SELECT c.character_name, c.user_fk, s.sheet, s.character_link
               FROM characters c
               LEFT JOIN character_sheets s
                   ON s.character_fk = c.character_pk
               WHERE c.character_pk = %s """,
            (character_pk,)
        )

        row = cursor.fetchone()

        if not row:
            return {"error": "Character not found"}, 404

        is_owner = str(row["user_fk"]) == str(user_pk)


        # Keep track of the currently saved image.
        old_sheet = json.loads(row["sheet"] or "{}")
        old_image = old_sheet.get("imageUrl")

        if request.method == "GET":
            old_sheet["name"] = row["character_name"]
            old_sheet["characterLink"] = row["character_link"] or ""
            return {"sheet": old_sheet, "is_owner": is_owner}, 200

        if not is_owner:
            db.rollback()
            return {"error": "You can only edit your own characters"}, 403

        data = request.get_json(silent=True) or {}

        if not isinstance(data.get("sheet"), dict):
            return {"error": "Invalid data"}, 400

        raw_sheet = data["sheet"].copy()

        # Extract image data before cleaning the sheet.
        image_data = raw_sheet.pop("image_data", None)

        raw_link = raw_sheet.pop("characterLink", "")
        character_link = None

        if raw_link:
            character_link = v.clean_dndb_url(raw_link)

            if character_link is None:
                return {"error": "Invalid D&D Beyond link"}, 400

        sheet = clean(raw_sheet)

        name = sheet.get("name")

        if not isinstance(name, str) or not 0 < len(name) <= 50:
            return {"error": "Name must be 1-50 characters"}, 400

        # Save the new image only after the other validation succeeds.
        new_image = old_image

        if image_data:
            new_image = v.save_character_image(image_data)
            sheet["imageUrl"] = new_image

        
        q="""UPDATE characters
               SET character_name = %s
               WHERE character_pk = %s 
        """
        cursor.execute(q,(name, character_pk))

        
        q= """
            INSERT INTO character_sheets
                (character_fk, sheet, character_link)
            VALUES (%s, %s, %s)
            ON DUPLICATE KEY UPDATE
                sheet = VALUES(sheet),
                character_link = VALUES(character_link)
        """
        cursor.execute(q,(character_pk, json.dumps(sheet), character_link) )

        db.commit()

        # Only delete the old image after the database has saved the new one.
        if image_data and old_image and old_image != new_image:
            try:
                v.delete_character_image(old_image)
            except OSError as ex:
                # The database save succeeded; log cleanup failure separately.
                ic(f"Could not delete old character image: {ex}")

        return {
            "success": True,
            "image_filename": new_image
        }, 200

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
    user = dnd.validate_user()
    
    if not user:
        return {"error": "Unauthorized"}, 401
    user_pk = user["user_pk"]   

   
    if not v.validate_uuid4_without_dashes(character_pk):
        return {"error": "Invalid character id"}, 400
    
    try:   

        db, cursor = dnd.db()
        db.start_transaction()
        
        q="SELECT `character_pk` FROM `characters` WHERE `user_fk` =%s `character_pk`=%s"
        cursor.execute(q,(user_pk,character_pk))
        row = cursor.fetchone()
        if not row:
            return {"error": "Unauthorized, you dont own this character"}, 401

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




@character.route("/api/charcter-in-campaign/<character_pk>", methods=["GET"])
def get_character_in_campaign(character_pk):
    try:
        user = dnd.validate_user()
            
        if not user:
            return {"error": "Unauthorized"}, 401
        user_pk = user["user_pk"]   

       
        character_pk = v.validate_uuid4_without_dashes(character_pk)

        if not character_pk:
            return {"error": "Invalid character ID"}, 400

        db, cursor = dnd.db()

        q = """
            SELECT
                c.campaign_pk,
                c.campaign_name
            FROM character_in_campaign AS cic
            JOIN campaigns AS c
                ON c.campaign_pk = cic.campaign_fk
            JOIN characters AS ch
                ON ch.character_pk = cic.character_fk
            WHERE cic.character_fk = %s
              AND ch.user_fk = %s
        """

        cursor.execute(q, (character_pk, user_pk))
        character_in_campaign = cursor.fetchall()

        q = """
            SELECT DISTINCT
                c.campaign_pk,
                c.campaign_name
            FROM character_in_campaign AS cic
            JOIN characters AS ch
                ON ch.character_pk = cic.character_fk
            JOIN campaigns AS c
                ON c.campaign_pk = cic.campaign_fk
            WHERE ch.user_fk = %s
            AND cic.character_fk != %s
        """

        cursor.execute(q, (user_pk, character_pk))
        other_character_campaigns = cursor.fetchall()

        return {
            "character_in_campaign": character_in_campaign,
            "other_character_campaigns": other_character_campaigns
        }, 200

    except Exception as ex:
        if db: db.rollback()

       
        return {"error": "System under maintenance"}, 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "db" in locals():  db.close()






@character.route("/api/charcter-in-campaign", methods=["POST"])
def add_character_to_campaign():
    
    user = dnd.validate_user()

    if not user:
        return {"error": "You must be logged in"}, 401

    user_pk = user["user_pk"]

    try:

        data = request.get_json(silent=True) or {}

        campaign_fk = data.get("campaign_fk")
        character_fk = data.get("character_fk")

        if not campaign_fk or not character_fk:
            return {"error": "Missing campaign or character ID"}, 400

        db, cursor = dnd.db()

        # Check that the character belongs to the logged-in user
        q = """
            SELECT character_pk
            FROM characters
            WHERE character_pk = %s
              AND user_fk = %s
        """
        cursor.execute(q, (character_fk, user_pk))

        if not cursor.fetchone():
            return {"error": "Character not found or not yours"}, 403

        # Check whether this user already has a character in this campaign
        q = """
            SELECT cic.character_fk
            FROM character_in_campaign AS cic
            JOIN characters AS ch
                ON ch.character_pk = cic.character_fk
            WHERE cic.campaign_fk = %s
              AND ch.user_fk = %s
            LIMIT 1
        """
        cursor.execute(q, (campaign_fk, user_pk))
        existing_character = cursor.fetchone()

        if existing_character:
            return {
                "error": "You already have a character in this campaign."
            }, 409

        # Insert relationship
        q = """
            INSERT INTO character_in_campaign
                (campaign_fk, character_fk)
            VALUES (%s, %s)
        """
        cursor.execute(q, (campaign_fk, character_fk))

        db.commit()

        return {
            "success": True,
            "message": "Character added to campaign",
            "campaign_fk": campaign_fk,
            "character_fk": character_fk
        }, 201

    except Exception as ex:
        if "db" in locals():
            db.rollback()

        
        return {"error": "Could not add character to campaign"}, 500

    finally:
        if "cursor" in locals():
                    cursor.close()
        if "db" in locals():
            db.close()



@character.route("/api/charcter-in-campaign", methods=["DELETE"])
def delete_character_to_campaign():
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        user_pk = user["user_pk"]
       
        data = request.get_json()

        campaign_fk = data.get("campaign_fk")
        character_fk = data.get("character_fk")

        if not campaign_fk or not character_fk:
            return {"error": "Missing campaign or character ID"}, 400

        db, cursor = dnd.db()
        

        # delete character  from campaign
        db.start_transaction()

        q = """
            DELETE cic
            FROM character_in_campaign AS cic
            JOIN characters AS ch
                ON ch.character_pk = cic.character_fk
            WHERE cic.character_fk = %s
              AND cic.campaign_fk = %s
              AND ch.user_fk = %s
        """

        cursor.execute(q, (character_fk, campaign_fk, user_pk))

        if cursor.rowcount == 0:
            db.rollback()
            return {"error": "Character was not found in this campaign"}, 404
    
        db.commit()

        return {
            "message": "Character removed from campaign",
            "campaign_fk": campaign_fk,
            "character_fk": character_fk
        }, 201

    except Exception as ex:
        if "db" in locals():
            db.rollback()

     
        return {"error": "System under maintenance"}, 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "db" in locals():
            db.close()


@character.route("/api/characters-in-campaign/<campaign_pk>", methods=["GET"])
def get_all_character_in_campaign(campaign_pk):
    try:
        user = dnd.validate_user()
        
        if not user:
            return {"error": "You must be logged in"}, 401

        
        user_pk = user["user_pk"]
        
        campaign_pk = v.validate_uuid4_without_dashes(campaign_pk)
        
    
        if not campaign_pk :
            return {"error": "Missing campaign or character ID"}, 404

        db, cursor = dnd.db()   


        # Check if campaign exists
        q = """
            SELECT campaign_pk
            FROM campaigns
            WHERE campaign_pk = %s
        """
        cursor.execute(q, (campaign_pk,))
        campaign = cursor.fetchone()

        if not campaign:
            return {"error": "Campaign does not exist"}, 404

        q = """
            SELECT ch.*
            FROM character_in_campaign AS cic
            JOIN characters AS ch
                ON cic.character_fk = ch.character_pk
            WHERE cic.campaign_fk = %s
        """
        cursor.execute(q, (campaign_pk,))
        characters = cursor.fetchall()

        has_my_character = any(
            str(ch["user_fk"]) == str(user_pk)
            for ch in characters
        )

        return {
            "message": "Successfully retrieved campaign characters",
            "characters": characters,
            "has_my_character": has_my_character,
        }, 200

    except Exception as ex:
        if "db" in locals():
            db.rollback()

     
        return {"error": "System under maintenance"}, 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "db" in locals():
            db.close()