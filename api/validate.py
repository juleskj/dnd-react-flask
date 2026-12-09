
import re


TEXT_RE = re.compile(r"\A[^<>\x00-\x08\x0B\x0C\x0E-\x1F\x7F]{0,10000}\Z")

def validate_text(text: str) -> str:
    if not isinstance(text, str):
        raise ValueError("Content must be text")
    text = text.replace("\r\n", "\n").strip()
    if not TEXT_RE.fullmatch(text):
        raise ValueError("Text can be at most 10000 characters and cannot contain < or >")
    return text


REGEX_UUID4_WITHOUT_DASHES = "^[0-9a-f]{8}[0-9a-f]{4}4[0-9a-f]{3}[89ab][0-9a-f]{3}[0-9a-f]{12}$"
def validate_uuid4_without_dashes(uuid4 = ""):
    error = "Invalid uuid4 without dashes"
    if not uuid4: raise Exception(error, 400)
    uuid4 = uuid4.strip()
    if not re.match(REGEX_UUID4_WITHOUT_DASHES, uuid4): raise Exception(error, 400)
    return uuid4