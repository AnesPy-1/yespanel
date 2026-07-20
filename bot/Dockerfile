FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app/backend
ENV PYTHONPATH=/app

RUN apt-get update \
  && apt-get install -y --no-install-recommends build-essential curl \
  && rm -rf /var/lib/apt/lists/*

COPY backend/pyproject.toml /app/backend/pyproject.toml
COPY backend/README.md /app/backend/README.md
COPY backend/config /app/backend/config
COPY backend/apps /app/backend/apps
COPY backend/manage.py /app/backend/manage.py

RUN pip install --no-cache-dir -U pip \
  && pip install --no-cache-dir /app/backend

COPY bot/requirements.txt /app/bot/requirements.txt
RUN pip install --no-cache-dir -r /app/bot/requirements.txt

COPY bot /app/bot

CMD ["python", "-m", "bot.main"]
