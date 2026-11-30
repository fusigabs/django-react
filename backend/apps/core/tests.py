import json

from django.test import Client
from inertia.test import InertiaTestCase


def post_json(client, data, **extra):
    return client.post("/", data=json.dumps(data), content_type="application/json", **extra)


class HomePageTests(InertiaTestCase):
    def test_first_load_renders_layout_with_page_json(self):
        response = self.client.get("/")

        self.assertEqual(response.status_code, 200)
        html = response.content.decode()
        self.assertIn('<script data-page="app" type="application/json">', html)
        self.assertIn('<div id="app"></div>', html)
        self.assertIn("src/main.tsx", html)
        self.assertEqual(self.page()["component"], "Home")

    def test_inertia_visit_returns_home_with_props(self):
        self.inertia.get("/")

        self.assertEqual(self.page()["component"], "Home")
        props = self.props()
        self.assertEqual(props["app_name"], "Django + Inertia")
        self.assertIn("django_version", props)
        self.assertIsNone(props["greeting_name"])
        self.assertEqual(props["errors"], {})

    def test_valid_post_redirects_and_flashes(self):
        response = post_json(self.inertia, {"name": "  Ada  "})

        self.assertRedirects(response, "/", fetch_redirect_response=False)

        self.inertia.get("/")
        self.assertEqual(self.props()["greeting_name"], "Ada")
        self.assertEqual(
            self.page()["flash"],
            {"messages": [{"level": "success", "message": "Hello, Ada! Greeted by Django."}]},
        )

    def test_empty_name_returns_field_error(self):
        response = post_json(self.inertia, {"name": "   "})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.props()["errors"], {"name": "This field is required."})
        self.assertIsNone(self.props()["greeting_name"])

    def test_too_long_name_returns_field_error(self):
        post_json(self.inertia, {"name": "a" * 51})

        self.assertIn("at most 50 characters", self.props()["errors"]["name"])

    def test_form_encoded_post_is_accepted(self):
        response = self.client.post("/", {"name": "Grace"})

        self.assertRedirects(response, "/", fetch_redirect_response=False)


class FlashDemoTests(InertiaTestCase):
    def test_each_level_redirects_and_flashes_that_level(self):
        for level in ("success", "info", "warning", "error"):
            with self.subTest(level=level):
                response = self.inertia.post(f"/flash/{level}/")

                self.assertRedirects(response, "/", fetch_redirect_response=False)
                self.inertia.get("/")
                messages = self.page()["flash"]["messages"]
                self.assertEqual(len(messages), 1)
                self.assertEqual(messages[0]["level"], level)
                self.assertTrue(messages[0]["message"])

    def test_flash_is_consumed_after_one_page(self):
        self.inertia.post("/flash/success/")
        self.inertia.get("/")
        self.inertia.get("/")

        self.assertNotIn("flash", self.page())

    def test_get_is_not_allowed(self):
        self.assertEqual(self.client.get("/flash/success/").status_code, 405)

    def test_unknown_level_is_404(self):
        self.assertEqual(self.client.post("/flash/bogus/").status_code, 404)


class CsrfTests(InertiaTestCase):
    def test_post_without_csrf_token_is_rejected(self):
        client = Client(enforce_csrf_checks=True, HTTP_X_INERTIA=True)

        response = post_json(client, {"name": "Ada"})

        self.assertEqual(response.status_code, 403)

    def test_post_with_csrf_header_from_cookie_is_accepted(self):
        client = Client(enforce_csrf_checks=True, HTTP_X_INERTIA=True)
        client.get("/")  # InertiaMiddleware sets the csrftoken cookie
        token = client.cookies["csrftoken"].value

        response = post_json(client, {"name": "Ada"}, HTTP_X_CSRFTOKEN=token)

        self.assertEqual(response.status_code, 302)
