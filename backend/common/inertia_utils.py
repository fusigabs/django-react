import json

from django.http import HttpRequest, QueryDict


def request_data(request: HttpRequest) -> QueryDict | dict:
    """Return submitted data. Inertia sends JSON bodies, which Django doesn't parse into POST."""
    if request.content_type == "application/json":
        try:
            data = json.loads(request.body or b"{}")
        except json.JSONDecodeError:
            return {}
        return data if isinstance(data, dict) else {}
    return request.POST


def form_errors(form) -> dict[str, str]:
    """Flatten Django form errors to {field: first message}, the shape Inertia's useForm expects."""
    return {field: errors[0] for field, errors in form.errors.items()}
