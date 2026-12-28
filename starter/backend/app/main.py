from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.config import FRONTEND_DIR
from app.database import init_db
from app.routers import auth, images, todos

init_db()

app = FastAPI()

app.include_router(auth.router)
app.include_router(todos.router)
app.include_router(images.router)


@app.get("/health")
def health():
    return {"status": "ok"}


# 要放在最后：前面没有匹配到的地址，都去 frontend 文件夹里找
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True))
