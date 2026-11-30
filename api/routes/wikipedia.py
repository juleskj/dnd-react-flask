from flask import Blueprint, request, session, jsonify


from icecream import ic
import uuid
import dnd


wiki = Blueprint('wiki', __name__)

@wiki.route('/api/create-wiki', methods=['POST','GET'])
def create_wiki():

    if request.method == "GET":
        user = session.get("user", "")
        user = "true"
        if user:
            try:
                user_pk = "8813d4956ab74e7bb2b8ff6d43c60f29"
                db,cursor = dnd.db()
                q="SELECT * FROM `wikipedia` WHERE user_fk = %s"
                cursor.execute(q,(user_pk,))

                wiki_worlds = cursor.fetchall()
                
                return wiki_worlds, 200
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
                data = request.get_json()
                wiki_pk = uuid.uuid4().hex

                wiki_title = data.get("wiki_title", "").strip()

                db, cursor = dnd.db()
                q="INSERT INTO `wikipedia`(`wiki_pk`, `user_fk`, `wiki_name`) VALUES (%s,%s,%s)"
                cursor.execute(q,(wiki_pk,user_pk,wiki_title))

                db.commit()

                return jsonify({
                
                    "wiki_pk": wiki_pk,
                    "wiki_title": wiki_title
                }), 201
            
            except Exception as ex:
                ic(ex)
                return jsonify({"error": str(ex)}), 500

            finally:
                if "cursor" in locals(): cursor.close()
                if "db" in locals(): db.close()

        return "no user"
       