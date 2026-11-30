from django.conf import settings
from inertia import share


def inertia_share(get_response):
    """Props shared with every Inertia page."""

    def middleware(request):
        share(request, app_name=settings.APP_NAME)
        return get_response(request)

    return middleware
