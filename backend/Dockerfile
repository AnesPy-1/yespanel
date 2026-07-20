FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app/backend

RUN apt-get update \
  && apt-get install -y --no-install-recommends build-essential curl \
  && rm -rf /var/lib/apt/lists/*

COPY pyproject.toml README.md /app/backend/
COPY config /app/backend/config
COPY apps /app/backend/apps
COPY manage.py /app/backend/manage.py

RUN pip install --no-cache-dir -U pip \
  && pip install --no-cache-dir .

CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "3", "--timeout", "120"]
