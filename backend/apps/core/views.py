import django
from django.contrib import messages
from django.shortcuts import redirect
from django.views.decorators.http import require_http_methods
from inertia import render

from common.inertia_utils import form_errors, request_data

from .forms import GreetingForm

SESSION_GREETING_KEY = "greeting_name"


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
