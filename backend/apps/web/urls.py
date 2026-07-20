from __future__ import annotations

from django.urls import path, re_path

from apps.web import views

app_name = "web"

urlpatterns = [
    path("", views.home, name="home"),
    re_path(r"^product/(?P<slug>[-\w]+)/$", views.product_detail, name="product_detail"),
    path("login/", views.login_page, name="login"),
    path("otp/", views.otp_page, name="otp"),
]
