from flask import Blueprint, request, session, jsonify, send_from_directory
from icecream import ic

import dnd
import traceback, os, uuid, json

from .wikipedia_helpers import (
    create_of_get_category,
    save_block_image,
    BLOCK_IMAGE_FOLDER,
    delete_block_image,
)

wiki = Blueprint("wiki", __name__)


@wiki.get("/api/block-images/<filename>")
def block_image(filename):
    return send_from_directory(os.path.abspath(BLOCK_IMAGE_FOLDER), filename)


@wiki.route("/api/create-wiki", methods=["POST", "GET"])
def create_wiki():

    if request.method == "GET":
        user = session.get("user", "")
        user = "true"
        if user:
            try:
                user_pk = "8813d4956ab74e7bb2b8ff6d43c60f29"
                db, cursor = dnd.db()
                q = "SELECT * FROM `wikipedia` WHERE user_fk = %s"
                cursor.execute(q, (user_pk,))

                wiki_worlds = cursor.fetchall()

                return list(wiki_worlds), 200
            except Exception as ex:
                ic(ex)
                return jsonify({"error": str(ex)}), 500

            finally:
                if "cursor" in locals():
                    cursor.close()
                if "db" in locals():
                    db.close()

    if request.method == "POST":
        user = session.get("user", "")
        user = "true"

        if user:
            try:
                user_pk = "8813d4956ab74e7bb2b8ff6d43c60f29"
                data = request.get_json(silent=True) or {}
                wiki_pk = uuid.uuid4().hex

                wiki_title = data.get("wiki_title", "").strip()

                db, cursor = dnd.db()
                q = "INSERT INTO `wikipedia`(`wiki_pk`, `user_fk`, `wiki_name`) VALUES (%s,%s,%s)"
                cursor.execute(q, (wiki_pk, user_pk, wiki_title))

                db.commit()

                return jsonify({"wiki_pk": wiki_pk, "wiki_title": wiki_title}), 201

            except Exception as ex:
                ic(ex)
                return jsonify({"error": str(ex)}), 500

            finally:
                if "cursor" in locals():
                    cursor.close()
                if "db" in locals():
                    db.close()

        return "no user"


@wiki.route("/api/create-entries/<slug>", methods=["GET"])
@wiki.route("/api/create-entries", methods=["POST"])
def create_entries(slug=""):
    name = slug.replace("-", " ")
    user = session.get("user", "")
    user = "true"
    if request.method == "GET" and user:

        try:
            if not name:
                raise Exception("no wiki found", 400)

            db, cursor = dnd.db()

            q = "SELECT * FROM `entry_full` WHERE `entry_name` = %s"
            cursor.execute(q, (name,))
            entry_data = cursor.fetchone()

            if entry_data:
                for key in ("details", "context", "blocks"):
                    entry_data[key] = json.loads(entry_data[key] or "[]")

            return (
                jsonify(
                    {
                        "success": True,
                        "message": "Entry created successfully",
                        "entry": entry_data,
                    }
                ),
                201,
            )

        except Exception as ex:
            ic(ex)
            traceback.print_exc()
            return {"error": str(ex)}, 500

        finally:
            if "cursor" in locals():
                cursor.close()
            if "db" in locals():
                db.close()

    if request.method == "POST" and user:
        try:
            data = request.get_json(silent=True) or {}
            entry_title = (data.get("entry_title") or "").strip()
            category_name = (data.get("category_name") or "").strip()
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

            if not entry_title:
                raise Exception("entry_title is required", 400)

            if not category_name:
                raise Exception("category_name is required", 400)

            db, cursor = dnd.db()

            category_pk = create_of_get_category(
                category_is_new, cursor, wiki_name, category_name
            )

            entryQ = "INSERT INTO `wiki_entries`(`entry_pk`, `category_fk`, `entry_name`) VALUES (%s,%s,%s)"
            cursor.execute(entryQ, (entry_pk, category_pk, entry_title))

            for order, block in enumerate(blocks):
                block_content = block["content"]
                block_pk = block["block_pk"]

                if block["type"] == "image":
                    block_content = save_block_image(block_content)

                blockQ = """INSERT INTO wiki_blocks
                            (block_pk, entry_fk, block_type, block_content, block_order)
                            VALUES (%s,%s,%s,%s,%s)"""
                cursor.execute(
                    blockQ, (block_pk, entry_pk, block["type"], block_content, order)
                )

            for detail in details:
                ic(detail)
                detail_pk = detail["detail_pk"]
                detail_title = detail["title"]
                detail_value = detail["value"]

                detailQ = "INSERT INTO `entry_details` VALUES (%s,%s,%s,%s)"
                cursor.execute(
                    detailQ, (detail_pk, entry_pk, detail_title, detail_value)
                )

            for link in context:
                ic(context)

                contextQ = "INSERT INTO `entry_context` VALUES (%s,%s)"
                cursor.execute(contextQ, (entry_pk, link["entry_pk"]))

            db.commit()

            return (
                jsonify(
                    {
                        "success": True,
                        "message": "Entry created successfully",
                        "entry_id": entry_pk,
                    }
                ),
                201,
            )
        except Exception as ex:
            ic(ex)
            traceback.print_exc()
            if "db" in locals():
                db.rollback()
            return {"error": str(ex)}, 500
        finally:

            if "cursor" in locals():
                cursor.close()
            if "db" in locals():
                db.close()


@wiki.get("/api/get-categories/<slug>")
def get_categories(slug=""):
    name = slug.replace("-", " ")
    user = session.get("user", "")
    user = "true"
    if user:

        try:
            if not name:
                raise Exception("no wiki found", 400)
            db, cursor = dnd.db()
            q = "SELECT * FROM wiki_overview WHERE wiki_name = %s"
            cursor.execute(q, (name,))

            rows = cursor.fetchall()
            ic(slug, name, rows)

            if not rows:
                return {"error": "Wiki not found"}, 404

            categories = {}
            for row in rows:
                if row["category_pk"] is None:
                    continue  # verden uden kategorier

                cat = categories.setdefault(
                    row["category_pk"],
                    {
                        "id": row["category_pk"],
                        "name": row["category_name"],
                        "entries": [],
                    },
                )

                if row["entry_pk"] is not None:  # kategori uden entries
                    cat["entries"].append(
                        {"id": row["entry_pk"], "name": row["entry_name"]}
                    )
            return list(categories.values()), 200

        except Exception as ex:
            ic(ex)
            return {"error": str(ex)}, 500

        finally:
            if "cursor" in locals():
                cursor.close()
            if "db" in locals():
                db.close()


@wiki.patch("/api/edit-entry/<entry_pk>")
def edit_entry(entry_pk):
    # if not session.get("user"):
    #     return {"error": "Not logged in"}, 401

    data = request.get_json(silent=True) or {}
    name = (data.get("entry_name") or "").strip()
    lists = [data.get(key) for key in ("blocks", "details", "context")]

    if not name or not all(isinstance(item, list) for item in lists):
        return {"error": "Invalid data"}, 400
    blocks, details, context = lists

    db = cursor = None
    try:
        db, cursor = dnd.db()

        cursor.execute(
            "SELECT entry_pk FROM wiki_entries WHERE entry_pk = %s", (entry_pk,)
        )
        if not cursor.fetchone():
            return {"error": "Entry not found"}, 404

        cursor.execute(
            "UPDATE wiki_entries SET entry_name = %s WHERE entry_pk = %s",
            (name, entry_pk),
        )

        cursor.execute(
            "SELECT block_content FROM wiki_blocks WHERE entry_fk = %s AND block_type = 'image'",
            (entry_pk,),
        )
        old_images = {row["block_content"] for row in cursor.fetchall()}

        # Replace the old rows with what's in the draft
        cursor.execute("DELETE FROM wiki_blocks WHERE entry_fk = %s", (entry_pk,))
        cursor.execute("DELETE FROM entry_details WHERE entry_fk = %s", (entry_pk,))
        cursor.execute(
            "DELETE FROM entry_context WHERE source_entry_fk = %s", (entry_pk,)
        )

        saved_blocks = []

        for order, block in enumerate(blocks):
            content = block.get("content", "")
            if block["type"] == "image" and content.startswith("data:"):
                content = save_block_image(content)

            block_pk = uuid.uuid4().hex
            cursor.execute(
                """INSERT INTO wiki_blocks
                (block_pk, entry_fk, block_type, block_content, block_order)
                VALUES (%s, %s, %s, %s, %s)""",
                (block_pk, entry_pk, block["type"], content, order),
            )

            saved_blocks.append(
                {
                    "block_pk": block_pk,
                    "type": block["type"],
                    "content": content,
                    "order": order,
                }
            )

        for detail in details:
            cursor.execute(
                """INSERT INTO entry_details
                   (detail_pk, entry_fk, detail_title, detail_value)
                   VALUES (%s, %s, %s, %s)""",
                (uuid.uuid4().hex, entry_pk, detail["title"], detail["value"]),
            )

        for target_pk in {link["entry_pk"] for link in context}:
            cursor.execute(
                "INSERT INTO entry_context (source_entry_fk, target_entry_fk) VALUES (%s, %s)",
                (entry_pk, target_pk),
            )

        db.commit()

        new_images = {b["content"] for b in saved_blocks if b["type"] == "image"}

        for filename in old_images - new_images:
            cursor.execute(
                "SELECT 1 FROM wiki_blocks WHERE block_content = %s LIMIT 1",
                (filename,),
            )
            if filename and not cursor.fetchone():
                delete_block_image(filename)

        return {"success": True, "blocks": saved_blocks}, 200

    except Exception as ex:
        ic(ex)
        if db:
            db.rollback()
        return {"error": "Could not save entry"}, 500

    finally:
        if cursor:
            cursor.close()
        if db:
            db.close()
