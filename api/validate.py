
import re, uuid,os, base64
from urllib.parse import urlparse

TEXT_RE = re.compile(r"\A[^<>\x00-\x08\x0B\x0C\x0E-\x1F\x7F]{0,10000}\Z")

def validate_text(text: str) -> str:
    if not isinstance(text, str):
        raise ValueError("Content must be text")
    text = text.replace("\r\n", "\n").strip()
    if not TEXT_RE.fullmatch(text):
        raise Exception("Text can be at most 10000 characters and cannot contain < or >",400)
    return text


REGEX_UUID4_WITHOUT_DASHES = (
    r"^[0-9a-f]{8}[0-9a-f]{4}4[0-9a-f]{3}"
    r"[89ab][0-9a-f]{3}[0-9a-f]{12}$"
)

def validate_uuid4_without_dashes(uuid4=""):
    if not isinstance(uuid4, str):
        return None

    uuid4 = uuid4.strip().lower()

    if not re.fullmatch(REGEX_UUID4_WITHOUT_DASHES, uuid4):
        return None

    return uuid4





ALLOWED_HOSTS = {"dndbeyond.com", "www.dndbeyond.com", "ddb.ac"}
CHARACTER_PATH = re.compile(r"^/characters/(\d+)(?:/([A-Za-z0-9]+))?/?$")
MAX_URL_LENGTH = 300

def clean_dndb_url(raw):
    """Return a normalized D&D Beyond character URL, or None if invalid."""
    if not isinstance(raw, str):
        return None
    raw = raw.strip()
    if not raw or len(raw) > MAX_URL_LENGTH:
        return None
    try:
        parsed = urlparse(raw)
        port = parsed.port
    except ValueError:
        return None
    if parsed.scheme not in ("http", "https"):
        return None
    if parsed.hostname not in ALLOWED_HOSTS:
        return None
    if parsed.username or parsed.password or port:
        return None
    match = CHARACTER_PATH.match(parsed.path)
    if not match:
        return None
    char_id, share_code = match.groups()
    path = f"/characters/{char_id}" + (f"/{share_code}" if share_code else "")
    return f"https://{parsed.hostname}{path}"



CHARACTER_IMAGE_FOLDER = "public/characterImages"
BLOCK_IMAGE_FOLDER = "public/blockImages"
IMAGE_TYPES = {"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp"}
MAX_IMAGE_SIZE = 1024 * 1024  # 1 MB

def save_character_image(data_url):
    header, _, encoded = data_url.partition(",")
    mime = header.removeprefix("data:").removesuffix(";base64")

    if mime not in IMAGE_TYPES or not encoded:
        raise Exception("Image type not allowed", 400)

    raw = base64.b64decode(encoded, validate=True)

    if len(raw) > MAX_IMAGE_SIZE:
        raise Exception("Image is larger than 1 MB", 400)

    filename = f"{uuid.uuid4().hex}.{IMAGE_TYPES[mime]}"

    os.makedirs(CHARACTER_IMAGE_FOLDER, exist_ok=True)

    with open(os.path.join(CHARACTER_IMAGE_FOLDER, filename), "wb") as f:
        f.write(raw)

    return filename


def delete_character_image(filename):
    if not filename:
        return
    
    filename = os.path.basename(filename)

    image_path = os.path.join(
        CHARACTER_IMAGE_FOLDER,
        filename
    )

    if os.path.isfile(image_path):
        os.remove(image_path)



def get_owned_wiki_pk(cursor, wiki_name, user_pk):
    cursor.execute(
        "SELECT wiki_pk FROM wikipedia WHERE wiki_name = %s AND user_fk = %s",
        (wiki_name, user_pk)
    )
    row = cursor.fetchone()
    return row["wiki_pk"] if row else None


def get_owned_entry_wiki(cursor, entry_pk, user_pk):
    cursor.execute("""
        SELECT w.wiki_pk, w.wiki_name
        FROM wiki_entries e
        JOIN wiki_categories c ON e.category_fk = c.category_pk
        JOIN wikipedia w ON c.wiki_fk = w.wiki_pk
        WHERE e.entry_pk = %s AND w.user_fk = %s
    """, (entry_pk, user_pk))
    return cursor.fetchone()