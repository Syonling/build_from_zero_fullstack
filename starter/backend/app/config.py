import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BACKEND_DIR.parent / "frontend"

# 数据库和图片的存放位置，默认是 backend 文件夹
DATA_DIR = Path(os.getenv("DATA_DIR", BACKEND_DIR))
DATA_DIR.mkdir(parents=True, exist_ok=True)

# 上线后使用 HTTPS，设为 true
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false") == "true"
