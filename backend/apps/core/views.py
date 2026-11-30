import django
from django.contrib import messages
from django.http import Http404
from django.shortcuts import redirect
from django.views.decorators.http import require_http_methods, require_POST
from inertia import render

from common.inertia_utils import form_errors, request_data

from .forms import GreetingForm

SESSION_GREETING_KEY = "greeting_name"

FLASH_DEMO_MESSAGES = {
    "success": "Saved successfully.",
    "info": "Heads up: this is an info message.",
    "warning": "Careful: this is a warning.",
    "error": "Something went wrong.",
}


@require_http_methods(["GET", "POST"])
def home(request):
    errors = {}

    if request.method == "POST":
        form = GreetingForm(request_data(request))
        if form.is_valid():
            name = form.cleaned_data["name"]
            request.session[SESSION_GREETING_KEY] = name
            messages.success(request, f"Hello, {name}! Greeted by Django.")
            return redirect("home")
        errors = form_errors(form)

    return render(
        request,
        "Home",
        props={
            "django_version": django.get_version(),
            "greeting_name": request.session.get(SESSION_GREETING_KEY),
            "errors": errors,
        },
    )


@require_POST
def flash_demo(request, level):
    """Flash a sample message at the given level, to demo the frontend toasts."""
    if level not in FLASH_DEMO_MESSAGES:
        raise Http404

    # messages.success(request, 'Brandon scored!')
    getattr(messages, level)(request, FLASH_DEMO_MESSAGES[level])
    return redirect("home")
