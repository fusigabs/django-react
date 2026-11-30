from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    # One line per app. Removing an app means deleting its line here.
    path("", include("apps.core.urls")),
]
