from flask import Blueprint, request, session, jsonify
from icecream import ic

import dnd
import os, base64, uuid, json, re
from routes import validate as v



def create_of_get_category(category_is_new,cursor,wiki_name,category_name):
    if category_is_new:
        category_pk = uuid.uuid4().hex

        wikiQ ="SELECT `wiki_pk` FROM `wikipedia` WHERE `wiki_name` = %s"
        cursor.execute(wikiQ,(wiki_name,))
        result = cursor.fetchone()
        if result is not None:
            wiki_pk = result["wiki_pk"]
        else:
            raise Exception("wiki not found")
        
        q="INSERT INTO `wiki_categories`(`category_pk`, `wiki_fk`, `category_name`) VALUES (%s,%s,%s)"
        cursor.execute(q,(category_pk, wiki_pk, category_name))

        return category_pk


   
    q = "SELECT `category_pk` FROM `wiki_categories` WHERE `category_name` = %s"
    cursor.execute(q, (category_name,))
    result = cursor.fetchone()
    ic(result)
    if result is not None:
        category_pk = result["category_pk"]
    else:
        raise Exception("Category not found")

    return result["category_pk"]
    



BLOCK_IMAGE_FOLDER = "public/blockImages"
IMAGE_TYPES = {"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp"}
MAX_IMAGE_SIZE = 1024 * 1024  # 1 MB

def save_block_image(data_url):
    header, _, encoded = data_url.partition(",")
    mime = header.removeprefix("data:").removesuffix(";base64")
    if mime not in IMAGE_TYPES or not encoded:
        raise ValueError("Image type not allowed")

    raw = base64.b64decode(encoded, validate=True)
    if len(raw) > MAX_IMAGE_SIZE:
        raise ValueError("Image is larger than 1 MB")

    filename = f"{uuid.uuid4().hex}.{IMAGE_TYPES[mime]}"
    os.makedirs(BLOCK_IMAGE_FOLDER, exist_ok=True)
    with open(os.path.join(BLOCK_IMAGE_FOLDER, filename), "wb") as f:
        f.write(raw)
    return filename


def delete_block_image(filename):

    path = os.path.join(BLOCK_IMAGE_FOLDER, os.path.basename(filename))
    try:
        os.remove(path)
    except FileNotFoundError:
        pass
    except OSError as ex:
        print(f"Could not delete {path}: {ex}")



############################### 
###############################
def get_wiki_pk(cursor, wiki_name):
    q = """
        SELECT wiki_pk
        FROM wikipedia
        WHERE wiki_name = %s
        FOR UPDATE
    """
    cursor.execute(q, (wiki_name,))

    wiki = cursor.fetchone()

    return wiki["wiki_pk"] if wiki else None


############################### 
###############################
def get_existing_categories(cursor, wiki_pk):
    q = """
        SELECT category_pk
        FROM wiki_categories
        WHERE wiki_fk = %s
    """
    cursor.execute(q, (wiki_pk,))

    return {
        str(row["category_pk"])
        for row in cursor.fetchall()
    }


def delete_categories(cursor, wiki_pk, categories_to_delete):
    q = """
        DELETE FROM wiki_categories
        WHERE category_pk = %s
        AND wiki_fk = %s
    """

    for category_id in categories_to_delete:
        cursor.execute(q, (category_id, wiki_pk))


def update_categories(cursor, wiki_pk, edited_categories, existing_categories):
    q = """
        UPDATE wiki_categories
        SET category_name = %s
        WHERE category_pk = %s
        AND wiki_fk = %s
    """

    for category in edited_categories:
        category_id = str(category.get("id", ""))
        category_name = v.validate_text(category.get("name", ""))

        if not category_id or not category_name:
            raise ValueError("Invalid category data")

        if category_id in existing_categories:
            cursor.execute(q, (category_name, category_id, wiki_pk))


############################### 
###############################
def update_wiki_title(cursor, wiki_pk, new_title):
    q = """
        UPDATE wikipedia
        SET wiki_name = %s
        WHERE wiki_pk = %s
    """

    cursor.execute(q, (new_title, wiki_pk))

