FROM python:3.13-slim

RUN pip install --no-cache-dir "poetry>=2,<3"

WORKDIR /app/backend

# 先安装依赖，依赖没变时可以跳过这一步
COPY backend/pyproject.toml backend/poetry.lock backend/poetry.toml ./
RUN poetry install --only main

COPY backend/ ./
COPY frontend/ /app/frontend/

CMD ["poetry", "run", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
