# Persian Subscription Store Backend

Production-ready Django 5 + Django Ninja backend for the Persian RTL subscription store frontend.

## Stack

- Django 5.x
- Django Ninja
- SimpleJWT
- SQLite
- Redis
- Celery
- Nginx
- Docker

## Local development

1. Copy `.env.example` to `.env`
2. Create and activate a Python 3.13 environment
3. Install dependencies from `pyproject.toml`
4. Run migrations
5. Load catalog seed data
6. Start the server

## Frontend integration

The Next.js frontend should call:

- `POST /api/v1/auth/otp/request`
- `POST /api/v1/auth/otp/verify`
- `GET /api/v1/categories/`
- `GET /api/v1/products/`
- `GET /api/v1/products/{slug}`
- `POST /api/v1/orders/`
- `GET /api/v1/orders/{id}`
- `POST /api/v1/payments/initiate`
- `POST /api/v1/coupons/validate`

JWT access tokens from OTP verification should be stored client-side and sent as `Authorization: Bearer <token>`.
