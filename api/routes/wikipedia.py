from flask import Blueprint, request, session, jsonify
import json
from icecream import ic
import uuid
import dnd


from .wikipedia_helpers import create_of_get_category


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
                exit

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

            links_json = data.get("links")
            links = json.loads(links_json)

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

            for block in blocks:
                ic(block)
                block_pk = block["id"]
                block_type = block["type"]
                block_content = block["content"]
                block_order = block["block_order"]

                blockQ = "INSERT INTO `wiki_blocks`(`block_pk`, `entry_fk`, `block_type`, `block_content`, `block_order`) VALUES (%s,%s,%s,%s,%s)"
                cursor.execute(
                    blockQ, (block_pk, entry_pk, block_type, block_content, block_order)
                )

            for detail in details:
                ic(detail)
                detail_pk = detail["id"]
                detail_title = detail["entry_list_title"]
                detail_value = detail["entry_list_value"]

                detailQ = "INSERT INTO `entry_details` VALUES (%s,%s,%s,%s)"
                cursor.execute(
                    detailQ, (detail_pk, entry_pk, detail_title, detail_value)
                )

            for link in links:
                ic(links)
                target_entry_fk = link["id"]
                contextQ = "INSERT INTO `entry_context` VALUES (%s,%s)"
                cursor.execute(contextQ, (entry_pk, target_entry_fk))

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
            if "db" in locals():
                db.rollback()
            return jsonify({"error": str(ex)}), 500


@wiki.route("/api/get-categories/<wiki_name>", methods=["GET"])
def get_categories(wiki_name):
    try:
        wiki_name = wiki_name.replace("-", " ")
        db, cursor = dnd.db()
        q = """
            SELECT
                wiki_categories.*,
                wiki_entries.*
            FROM wiki_categories
            INNER JOIN wikipedia
                ON wiki_categories.wiki_fk = wikipedia.wiki_pk
            LEFT JOIN wiki_entries
                ON wiki_categories.category_pk = wiki_entries.category_fk    
            WHERE wikipedia.wiki_name = %s
        """
        cursor.execute(q, (wiki_name,))

        rows = cursor.fetchall()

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

        return {"error": str(ex)}, 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "db" in locals():
            db.close()
