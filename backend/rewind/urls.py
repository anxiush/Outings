from django.urls import path
from .views import RewindView

urlpatterns = [
    path('', RewindView.as_view(), name='rewind'),
]