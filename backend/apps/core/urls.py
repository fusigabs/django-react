from django.urls import path

from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("flash/<str:level>/", views.flash_demo, name="flash_demo"),
]
