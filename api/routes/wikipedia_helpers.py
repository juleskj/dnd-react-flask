from flask import Blueprint, request, session, jsonify
import json
from icecream import ic
import uuid
import dnd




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
    
    