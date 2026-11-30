from flask import Blueprint, request, session, jsonify


from icecream import ic
import uuid


wiki = Blueprint('wiki', __name__)

@wiki.route('/api/create-wiki', methods=['POST'])
def create_wiki():

    user = session.get("user", "")
    user = "true"

    if user:
        try:
            
            wiki_pk = uuid.uuid4().hex


            return wiki_pk
        
        except Exception as ex:
            ic(ex)
            return ex

        finally:
            exit

    return "no user"
       