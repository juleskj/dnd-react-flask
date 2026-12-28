from flask import Blueprint, request, session, jsonify, send_from_directory
from icecream import ic

import dnd
import traceback, os, uuid, json
import re
from flask import send_from_directory
from wikipedia import wikipedia_helpers as wh
import validate as v

wiki = Blueprint('wiki', __name__)



# Get block image
###################################################### 
######################################################
ALLOWED_EXT = {"png", "jpg", "webp"}
REGEX_UUID4_WITHOUT_DASHES = (
    r"^[0-9a-f]{8}[0-9a-f]{4}4[0-9a-f]{3}"
    r"[89ab][0-9a-f]{3}[0-9a-f]{12}$"
)
 
@wiki.get('/api/block-images/<filename>')
def block_image(filename):
    base, _, ext = filename.partition(".")
    if ext not in ALLOWED_EXT or not re.match(REGEX_UUID4_WITHOUT_DASHES, base):
        return {"error": "Not found"}, 404
    
    return send_from_directory(os.path.abspath(wh.BLOCK_IMAGE_FOLDER), filename)



# Get the character image from the path
###################################################### 
###################################################### 
@wiki.get('/api/character-images/<filename>')
def character_image(filename):
    return send_from_directory(os.path.abspath(v.CHARACTER_IMAGE_FOLDER), filename)



# Create a new wiki
###################################################### 
###################################################### 
@wiki.route('/api/create-wiki', methods=['POST','GET'])
def create_wiki():
    user = session.get("user")
    if not user:
        return {"error": "You must be logged in"}, 401
    user_pk = user["user_pk"]

    if request.method == "GET":
        
        try:
            db,cursor = dnd.db()
            q="SELECT * FROM `wikipedia` WHERE user_fk = %s"
            cursor.execute(q,(user_pk,))

            wiki_worlds = cursor.fetchall()
            
            return list(wiki_worlds), 200
        except Exception as ex:
            ic(ex)
            if len(ex.args) == 2 and isinstance(ex.args[1], int):
                            message, status = ex.args
                            return {"error": message}, status
            
            return {"error": "Something went wrong"}, 500

        finally:
            if "cursor" in locals(): cursor.close()
            if "db" in locals(): db.close()

    if request.method == "POST":
            
        try:
            
            data = request.get_json(silent=True) or {}
            
            wiki_title = (data.get("wiki_title") or "").strip()
            
            if not wiki_title:
                return {"error": "Title is required"}, 400

            wiki_title = v.validate_text(wiki_title)
            wiki_pk = uuid.uuid4().hex

            db, cursor = dnd.db()
            q="INSERT INTO `wikipedia`(`wiki_pk`, `user_fk`, `wiki_name`) VALUES (%s,%s,%s)"
            cursor.execute(q,(wiki_pk,user_pk,wiki_title))

            db.commit()

            return {
            
                "wiki_pk": wiki_pk,
                "wiki_title": wiki_title
            }, 201
        
        except Exception as ex:
            ic(ex)
            if ex.args[0] == 1062:
                return {
                    "success": False,
                    "error": "DUPLICATE_WIKI",
                    "message": "You have already created a wiki."
                }, 409

            return {
                "success": False,
                "error": "SERVER_ERROR",
                "message": "Something went wrong."
            }, 500

        finally:
            if "cursor" in locals(): cursor.close()
            if "db" in locals(): db.close()


# create a new entry and get entry data
###################################################### 
###################################################### 
@wiki.route('/api/create-entries/<slug>', methods=["GET"])
@wiki.route('/api/create-entries', methods=["POST"])
def create_entries(slug = ""):
    name = slug.replace("-", " ")

    
    user = dnd.validate_user()
    
    if not user:
        return {"error": "You must be logged in"}, 401
    user_pk = user["user_pk"]

    if request.method == "GET":
        
        try:
            if not name:
                raise Exception("no wiki found", 400)

            db,cursor = dnd.db()

            q= """
                SELECT
                    e.*,
                    c.category_pk AS category_id,
                    c.category_name AS category_name
                FROM entry_full e
                LEFT JOIN wiki_categories c
                    ON e.category_fk = c.category_pk
                WHERE e.entry_name = %s
            """

            cursor.execute(q,(name,))
            entry_data = cursor.fetchone()

            if entry_data:
                for key in ("details", "context", "blocks"):
                    entry_data[key] = json.loads(entry_data[key] or "[]")

                entry_data["category"] = {
                    "id": entry_data.pop("category_id"),
                    "name": entry_data.pop("category_name")
                }
                        
            return {
                "success": True,
                "message": "Entry created successfully",  
                "entry": entry_data
            }, 201
        
        except Exception as ex:
            ic(ex)
            traceback.print_exc()
            
            if len(ex.args) == 2 and isinstance(ex.args[1], int):
                message, status = ex.args
                return {"error": message}, status
        
            return {"error": "Something went wrong"}, 500

        finally:
            if "cursor" in locals(): cursor.close()
            if "db" in locals(): db.close()

    if request.method == "POST":
        try:
            data = request.get_json(silent=True) or {}
            entry_title = (data.get("entry_title") or "").strip()
            category_name = (data.get("category_name") or "").strip()

            if not entry_title:
                return {"error": "Title is required"}, 400

            if not category_name:
                return {"error": "Category is required"}, 400

            entry_title = v.validate_text(entry_title)
            category_name = v.validate_text(category_name)
            category_is_new = data.get("category_is_new", False)

            if isinstance(category_is_new, str):
                category_is_new = category_is_new.lower() == "true"

            category_pk = ""
            blocks_json = data.get("blocks")
            blocks = json.loads(blocks_json)
            details_json = data.get("details")
            details = json.loads(details_json)
            
            context_json = data.get("context")
            context = json.loads(context_json)

            wiki_name = (data.get("wiki_world") or "").strip()
            wiki_name = wiki_name.replace("-", " ")
            
            entry_pk = uuid.uuid4().hex

            db,cursor = dnd.db()

            if not v.get_owned_wiki_pk(cursor,wiki_name, user_pk):
                return {"error":"unauthoried, you do not own this wiki"},403

            q = """
                SELECT EXISTS (
                    SELECT 1
                    FROM wiki_entries AS e
                    JOIN wiki_categories AS c
                        ON e.category_fk = c.category_pk
                    JOIN wikipedia AS w
                        ON c.wiki_fk = w.wiki_pk
                    WHERE e.entry_name = %s
                    AND w.wiki_name = %s
                ) AS name_exists
            """

            cursor.execute(q, (entry_title, wiki_name))
            result = cursor.fetchone()

            if result["name_exists"]:
                return {
                    "error": f"An entry named '{entry_title}' already exists in this wiki."
                }, 409

            category_pk = wh.create_of_get_category(category_is_new,cursor,wiki_name,category_name)
            

            entryQ="INSERT INTO `wiki_entries`(`entry_pk`, `category_fk`, `entry_name`) VALUES (%s,%s,%s)"
            cursor.execute(entryQ,(entry_pk, category_pk, entry_title))

            ALLOWED_BLOCK_TYPES = {"text", "image"}

            for order, block in enumerate(blocks):
                block_content = block["content"]
                block_pk = block["block_pk"]
                block_type= block["type"]
                
                if block_type not in ALLOWED_BLOCK_TYPES:
                    return {"error": "Invalid block type"}, 400

                if block_type == "text":
                    block_content = v.validate_text(block_content)

                if block_type == "image":
                    block_content = wh.save_block_image(block_content)

                blockQ = """INSERT INTO wiki_blocks
                            (block_pk, entry_fk, block_type, block_content, block_order)
                            VALUES (%s,%s,%s,%s,%s)"""
                cursor.execute(blockQ, (block_pk, entry_pk, block_type,
                                        block_content, order))

            for detail in details:
                ic(detail)  
                detail_pk=detail["detail_pk"]
                detail_title=detail["title"]
                detail_value=detail["value"]

                detailQ="INSERT INTO `entry_details` VALUES (%s,%s,%s,%s)"
                cursor.execute(detailQ,(detail_pk, entry_pk, detail_title, detail_value))

            for link in context:
                ic(context)
                
                contextQ="INSERT INTO `entry_context` VALUES (%s,%s)"
                cursor.execute(contextQ,(entry_pk, link["entry_pk"]))
            
            db.commit()

            return {
                "success": True,
                "message": "Entry created successfully",
                "entry_title": entry_title     
                
            }, 201
        except Exception as ex:
            ic(ex)
            
            
            if "db" in locals(): db.rollback()
            
            if len(ex.args) == 2 and isinstance(ex.args[1], int):
                message, status = ex.args
                return {"error": message}, status

            return {"error": "Something went wrong"}, 500
        finally:
            
            if "cursor" in locals(): cursor.close()
            if "db" in locals(): db.close()



# Get the wiki owner
###################################################### 
###################################################### 
@wiki.route('/api/wiki-owner/<slug>', methods=['GET'])
def get_wiki_ownership(slug = ""):
    name = slug.replace("-", " ")
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "You must be logged in"}, 401

        user_pk = user["user_pk"]

        db, cursor = dnd.db()

        q = """
            SELECT EXISTS (
                SELECT 1
                FROM wikipedia
                WHERE wiki_name = %s
                  AND user_fk = %s
            ) AS owns_wiki
        """

        cursor.execute(q, (name, user_pk))
        result = cursor.fetchone()

        return {"is_owner": bool(result["owns_wiki"])}, 200

    except Exception as ex:
        if len(ex.args) == 2 and isinstance(ex.args[1], int):
            message, status = ex.args
            return {"error": message}, status
        
        return {"error": "Something went wrong"}, 500


    finally:
        if "db" in locals():
            db.close()
        if "cursor" in locals():
            cursor.close()



# Get categories and their entries
###################################################### 
###################################################### 
@wiki.get('/api/get-categories/<slug>')
def get_categories(slug = ""):
    name = slug.replace("-", " ")
    user = dnd.validate_user()
        
    if not user:
        return {"error": "You must be logged in"}, 401
                   
    
    try:
        if not name:
            raise Exception("no wiki found", 400)
        db,cursor = dnd.db()
        q="SELECT * FROM wiki_overview WHERE wiki_name = %s"
        cursor.execute(q, (name,))
        
        rows = cursor.fetchall()
        ic(slug, name, rows)

        if not rows:
            return {"error": "this wiki does not exsist"}, 404

        categories = {}
        for row in rows:
            if row["category_pk"] is None:
                continue  # verden uden kategorier

            cat = categories.setdefault(
                row["category_pk"],
                {"id": row["category_pk"], "name": row["category_name"], "entries": []},
            )

            if row["entry_pk"] is not None:  # kategori uden entries
                cat["entries"].append(
                    {"id": row["entry_pk"], "name": row["entry_name"]}
                )
        return list(categories.values()), 200
            
    except Exception as ex:
        ic(ex)
        if len(ex.args) == 2 and isinstance(ex.args[1], int):
            message, status = ex.args
            return {"error": message}, status
        
        return {"error": "Something went wrong"}, 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "db" in locals(): db.close()


# Edit wiki entry
###################################################### 
###################################################### 
@wiki.patch('/api/edit-entry/<entry_pk>')
def edit_entry(entry_pk):
    user = dnd.validate_user()
        
    if not user:
        return {"error": "You must be logged in"}, 401


    data = request.get_json(silent=True) or {}

    name = (data.get("entry_name") or "").strip()
    category_name = v.validate_text(data.get("category_name", "")).strip()
    category_is_new = data.get("category_is_new", False)
    user_pk = user["user_pk"]

    if isinstance(category_is_new, str):
        category_is_new = category_is_new.lower() == "true"

    lists = [data.get(key) for key in ("blocks", "details", "context")]

    if not name or not all(isinstance(item, list) for item in lists):
        return {"error": "Invalid data"}, 400

    if not category_name:
        return {
            "error": "Missing category",
            "message": "Please select a category before saving."
        }, 400

    blocks, details, context = lists

    try:
        db, cursor = dnd.db()
        db.start_transaction()

        # Find entry and its wiki
        wiki = v.get_owned_entry_wiki(cursor, entry_pk, user_pk)
        
        if not wiki:
            db.rollback()
            return {"error": "this entry is not your"}, 403

        wiki_name = wiki["wiki_name"]
             

        # Get existing category or create a new one
        category_pk = wh.create_of_get_category(
            category_is_new,
            cursor,
            wiki_name,
            category_name
        )

        # update entry category
        cursor.execute(
            """
            UPDATE wiki_entries
            SET category_fk = %s
            WHERE entry_pk = %s
            """,
            (category_pk, entry_pk)
        )

        # Update entry name
        cursor.execute(
            "UPDATE wiki_entries SET entry_name = %s WHERE entry_pk = %s",
            (name, entry_pk)
        )

        # Get old images
        cursor.execute(
            """
            SELECT block_content
            FROM wiki_blocks
            WHERE entry_fk = %s AND block_type = 'image'
            """,
            (entry_pk,)
        )

        old_images = {row["block_content"] for row in cursor.fetchall()}

        # Delete old blocks, details and context
        cursor.execute(
            "DELETE FROM wiki_blocks WHERE entry_fk = %s",
            (entry_pk,)
        )

        cursor.execute(
            "DELETE FROM entry_details WHERE entry_fk = %s",
            (entry_pk,)
        )

        cursor.execute(
            "DELETE FROM entry_context WHERE source_entry_fk = %s",
            (entry_pk,)
        )

        # save blocks
        saved_blocks = []
        ALLOWED_BLOCK_TYPES = {"text", "image"}

        for order, block in enumerate(blocks):
            block_type = block["type"]
            block_content = block.get("content", "")

            if block_type not in ALLOWED_BLOCK_TYPES:
                return {"error": "Invalid block type"}, 400

            if block_type == "text":
                block_content = v.validate_text(block_content)

            if block_type == "image":
                if block_content.startswith("data:"):
                    block_content = wh.save_block_image(block_content)
                
                elif block_content not in old_images:
                    return {"error": "Invalid image reference"}, 400
                    

            block_pk = uuid.uuid4().hex

            cursor.execute(
                """
                INSERT INTO wiki_blocks
                (block_pk, entry_fk, block_type, block_content, block_order)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (block_pk, entry_pk, block_type, block_content, order)
            )

            saved_blocks.append({
                "block_pk": block_pk,
                "type": block_type,
                "content": block_content,
                "order": order
            })

        # save detail list
        for detail in details:

            detail_title = (detail.get("title") or "").strip()
            detail_value = (detail.get("value") or "").strip()

            if not detail_title or not detail_value:
                raise ValueError("Detail title and value are required")

            cursor.execute(
                """
                INSERT INTO entry_details
                (detail_pk, entry_fk, detail_title, detail_value)
                VALUES (%s, %s, %s, %s)
                """,
                (
                    uuid.uuid4().hex,
                    entry_pk,
                    detail_title,
                    detail_value
                )
            )

        # save context links to db
        for target_pk in {link["entry_pk"] for link in context}:

            cursor.execute(
                """
                INSERT INTO entry_context
                (source_entry_fk, target_entry_fk)
                VALUES (%s, %s)
                """,
                (entry_pk, target_pk)
            )

        db.commit()

        # delete unused images
        new_images = {
            b["content"]
            for b in saved_blocks
            if b["type"] == "image"
        }

        for filename in old_images - new_images:

            cursor.execute(
                """
                SELECT 1
                FROM wiki_blocks
                WHERE block_content = %s
                LIMIT 1
                """,
                (filename,)
            )

            if filename and not cursor.fetchone():
                wh.delete_block_image(filename)

        return {
            "success": True,
            "blocks": saved_blocks
        }, 200

    except Exception as ex:
        ic(ex)

        if "db" in locals(): db.rollback()

        if len(ex.args) == 2 and isinstance(ex.args[1], int):
                    message, status = ex.args
                    return {"error": message}, status
    
        return {"error": "Something went wrong"}, 500

    finally:
        if "cursor" in locals():cursor.close()
        if "db" in locals(): db.close()


# Delete entry
###################################################### 
###################################################### 
@wiki.delete('/api/delete-entry/<slug>')
def delete_entry(slug):
    user = dnd.validate_user()
        
    if not user:
        return {"error": "You must be logged in"}, 401
                   
    
    try:
        if not v.validate_uuid4_without_dashes(slug):
            return {"error": "Invalid character id"}, 400
        
        entry_pk = slug
        user_pk = user["user_pk"]
        
        db,cursor = dnd.db()
        db.start_transaction()

        wiki = v.get_owned_entry_wiki(cursor, entry_pk, user_pk)
                
        if not wiki:
            db.rollback()
            return {"error": "this entry is not your"}, 403

        blockQ="SELECT `block_content`,`block_type` FROM `wiki_blocks` WHERE `entry_fk` = %s"
        cursor.execute(blockQ,(entry_pk,))
        blocks = cursor.fetchall()

        ic(blocks)

        for block in blocks:
           
            if block["block_type"] == "image":
                wh.delete_block_image(block["block_content"])

        q="DELETE FROM `wiki_entries` WHERE `entry_pk` = %s"
        cursor.execute(q,(entry_pk,))

        db.commit()

        return {"success": True}, 200
    except Exception as ex:
        ic(ex)
        if "db" in locals(): db.rollback()
        if len(ex.args) == 2 and isinstance(ex.args[1], int):
            message, status = ex.args
            return {"error": message}, status
        
        return {"error": "Something went wrong"}, 500
    finally:
        if "db" in locals(): db.close()
        if "cursor" in locals(): cursor.close()




# Edit wiki wolrd 
###################################################### 
###################################################### 
@wiki.route("/api/edit-wiki-world/<slug>", methods=["Patch"])
def edit_wiki_world(slug):
    
    user = dnd.validate_user()
        
    if not user:
        return {"error": "You must be logged in"}, 401

    
    try:
        data = request.get_json(silent=True) or {}

        edited_categories = data.get("editedCategories")
        new_title = v.validate_text(data.get("newTitle", "")).replace("-", " ")

        if not isinstance(edited_categories, list):
            return {"error": "Invalid categories","message": "We couldn't save your changes because the category information is missing or incorrect. "}, 400

        if any(
            not isinstance(category, dict)
            or not isinstance(category.get("name"), str)
            or len(category["name"].strip()) < 2
            for category in edited_categories
        ):
            return {
                "error": "Invalid category name",
                "message": "Every category needs a name of at least 2 characters."
            }, 400


        if not new_title:
            return {"error": "Title cannot be empty","message":"title need to be atleast 2 characters"}, 400

        wiki_name = slug.replace("-", " ")

        db, cursor = dnd.db()
        db.start_transaction()

        # find if wiki
        wiki_pk = wh.get_wiki_pk(cursor, wiki_name)

        if not wiki_pk:
            db.rollback()
            return {"error": "Wiki not found"}, 404

        # get existing categories
        existing_categories = wh.get_existing_categories(cursor, wiki_pk)

        # get submitted IDs
        submitted_ids = {
            str(category["id"])
            for category in edited_categories
            if category.get("id")
        }

        # Validate IDs
        if not submitted_ids.issubset(existing_categories):
            raise ValueError("Invalid category IDs")

        # delete removed if there is some categories
        categories_to_delete = existing_categories - submitted_ids

        wh.delete_categories(cursor, wiki_pk, categories_to_delete)

        # update remaining categories
        wh.update_categories(
            cursor,
            wiki_pk,
            edited_categories,
            existing_categories
        )

        # update wiki title
        wh.update_wiki_title(cursor, wiki_pk, new_title)

        db.commit()

        return {
            "success": True,
            "slug": slug,
            "newTitle": new_title,

        }, 200
    except Exception as ex:
        ic(ex)
        if "db" in locals(): db.rollback()
        
        if len(ex.args) == 2 and isinstance(ex.args[1], int):
                    message, status = ex.args
                    return {"error": message}, status
                
        return {"error": "Something went wrong"}, 500
    finally:
        if "db" in locals(): db.close()
        if "cursor" in locals(): cursor.close()



# Delete wiki world
###################################################### 
###################################################### 
@wiki.route('/api/delete-wiki-world/<worldSlug>', methods=["DELETE"])
def delete_wiki_world(worldSlug):
    user = dnd.validate_user()
        
    worldSlug = v.validate_text(worldSlug).replace("-", " ")

    if not user:
        return {"error": "user not found"},401
        

    if not worldSlug:
        return {"error": "no world found"}, 404

    
    try:
        user_pk = user["user_pk"]

        db,cursor = dnd.db()

        db.start_transaction()

        q="SELECT `wiki_pk` FROM `wikipedia` WHERE `wiki_name` = %s AND `user_fk` =%s"
        cursor.execute(q,(worldSlug,user_pk))
        world_pk = cursor.fetchone()

        if not world_pk:
            return {"error": "no world found"}, 404
           

        q="DELETE FROM `wikipedia` WHERE `wiki_pk`= %s  AND`user_fk` = %s"
        cursor.execute(q,(world_pk["wiki_pk"], user_pk))

        db.commit()


        return {"success": "world has ben deleted"}, 200
    except Exception as ex:
            ic(ex)
            if "db" in locals(): db.rollback()
            
            if len(ex.args) == 2 and isinstance(ex.args[1], int):
                        message, status = ex.args
                        return {"error": message}, status
                    
            return {"error": "Something went wrong"}, 500
    finally:
        if "db" in locals(): db.close()
        if "cursor" in locals(): cursor.close()




@wiki.route("/api/wiki-in-campaign/<campaign_pk>", methods=["GET"])
def get_wiki_in_campaign(campaign_pk):
    
    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "User not found"}, 401

        campaign_pk = v.validate_uuid4_without_dashes(campaign_pk)

        if not campaign_pk:
            return {"error": "Invalid campaign ID"}, 400

        db, cursor = dnd.db()

        cursor.execute(
            """
            SELECT w.wiki_pk, w.wiki_name, w.user_fk
            FROM wiki_in_campaign wc
            JOIN wikipedia w ON w.wiki_pk = wc.wiki_fk
            WHERE wc.campaign_fk = %s
            """,
            (campaign_pk,)
        )

        wikis = cursor.fetchall()

        return {
            "success": True,
            "wikis": wikis
        }, 200

    except Exception as ex:
        ic(ex)
        return {"error": "Something went wrong"}, 500

    finally:
        if "db" in locals(): db.close()
        if "cursor" in locals(): cursor.close()


@wiki.route("/api/wiki-in-campaign", methods=["POST"])
def add_wiki_to_campaign():
    

    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "Not logged in"}, 401

        user_pk = user["user_pk"]

        if not dnd.validate_dm(user):
            return {"error": "You don't have permission"}, 403

        data = request.get_json(silent=True) or {}

        campaign_pk = v.validate_uuid4_without_dashes(
            data.get("campaign_fk", "")
        )
        wiki_pk = v.validate_uuid4_without_dashes(
            data.get("wiki_fk", "")
        )

        if not campaign_pk or not wiki_pk:
            return {"error": "Invalid campaign or wiki ID"}, 400

        db, cursor = dnd.db()

        # Check campaign membership
        cursor.execute(
            """
            SELECT campaign_fk
            FROM users_in_campaign
            WHERE campaign_fk = %s AND user_fk = %s
            """,
            (campaign_pk, user_pk)
        )

        if not cursor.fetchone():
            return {"error": "You are not a member of this campaign"}, 403

        # Check wiki ownership
        cursor.execute(
            """
            SELECT wiki_pk
            FROM wikipedia
            WHERE wiki_pk = %s AND user_fk = %s
            """,
            (wiki_pk, user_pk)
        )

        if not cursor.fetchone():
            return {"error": "Wiki not found or not yours"}, 403

        # Check existing relationship
        cursor.execute(
            """
            SELECT wiki_fk
            FROM wiki_in_campaign
            WHERE campaign_fk = %s AND wiki_fk = %s
            """,
            (campaign_pk, wiki_pk)
        )

        if cursor.fetchone():
            return {"error": "Wiki is already in this campaign"}, 409

        cursor.execute(
            """
            INSERT INTO wiki_in_campaign (campaign_fk, wiki_fk)
            VALUES (%s, %s)
            """,
            (campaign_pk, wiki_pk)
        )

        db.commit()

        return {"success": True}, 201

    except Exception as ex:
        ic(ex)

        if "db" in locals():
            db.rollback()

        return {"error": "Could not add wiki to campaign"}, 500

    finally:
        if "db" in locals(): db.close()
        if "cursor" in locals(): cursor.close()



@wiki.route("/api/wiki-in-campaign", methods=["DELETE"])
def remove_wiki_from_campaign():
   

    try:
        user = dnd.validate_user()

        if not user:
            return {"error": "Not logged in"}, 401

        user_pk = user["user_pk"]

        if not dnd.validate_dm(user):
            return {"error": "You don't have permission"}, 403

        data = request.get_json(silent=True) or {}

        campaign_pk = v.validate_uuid4_without_dashes(
            data.get("campaign_fk", "")
        )
        wiki_pk = v.validate_uuid4_without_dashes(
            data.get("wiki_fk", "")
        )

        ic(campaign_pk , wiki_pk)

        if not campaign_pk or not wiki_pk:
            return {"error": "Invalid campaign or wiki ID"}, 400

        db, cursor = dnd.db()

        # Check campaign membership
        cursor.execute(
            """
            SELECT campaign_fk
            FROM users_in_campaign
            WHERE campaign_fk = %s AND user_fk = %s
            """,
            (campaign_pk, user_pk)
        )

        if not cursor.fetchone():
            return {"error": "You are not a member of this campaign"}, 403

        cursor.execute(
            """
            DELETE FROM wiki_in_campaign
            WHERE campaign_fk = %s AND wiki_fk = %s
            """,
            (campaign_pk, wiki_pk)
        )

        if cursor.rowcount == 0:
            return {"error": "Wiki relationship not found"}, 404

        db.commit()

        return {"success": True}, 200

    except Exception as ex:
        ic(ex)

        if "db" in locals():
            db.rollback()

        return {"error": "Could not remove wiki from campaign"}, 500

    finally:
        if "db" in locals(): db.close()
        if "cursor" in locals(): cursor.close()