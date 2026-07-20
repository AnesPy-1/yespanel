from __future__ import annotations

from ninja import Schema


class DashboardStatsOut(Schema):
    users: int
    products: int
    orders: int
    revenue: int

