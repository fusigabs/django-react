from django import forms


class GreetingForm(forms.Form):
    name = forms.CharField(max_length=50, strip=True)
