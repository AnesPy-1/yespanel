from __future__ import annotations

from ninja import NinjaAPI

from apps.authentication.api import router as authentication_router
from apps.categories.api import router as categories_router
from apps.coupons.api import router as coupons_router
from apps.dashboard.api import router as dashboard_router
from apps.notifications.api import router as notifications_router
from apps.orders.api import router as orders_router
from apps.payments.api import router as payments_router
from apps.products.api import router as products_router
from apps.site_settings.api import router as site_settings_router
from apps.support.api import router as support_router
from apps.users.api import router as users_router

api = NinjaAPI(title="Persian Subscription Store API", version="v1")

api.add_router("/v1/auth", authentication_router)
api.add_router("/v1/users", users_router)
api.add_router("/v1/categories", categories_router)
api.add_router("/v1/products", products_router)
api.add_router("/v1/site-settings", site_settings_router)
api.add_router("/v1/coupons", coupons_router)
api.add_router("/v1/orders", orders_router)
api.add_router("/v1/payments", payments_router)
api.add_router("/v1/notifications", notifications_router)
api.add_router("/v1/support", support_router)
api.add_router("/v1/dashboard", dashboard_router)
