from uuid import uuid4

from app.config import DATA_DIR

UPLOAD_DIR = DATA_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)


def detect_type(data):
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    return None


def save_image(data):
    image_type = detect_type(data)
    if image_type is None:
        return None
    filename = f"{uuid4().hex}.{image_type}"
    (UPLOAD_DIR / filename).write_bytes(data)
    return filename


def delete_image(filename):
    if filename:
        (UPLOAD_DIR / filename).unlink(missing_ok=True)
