from django.urls import path
from .views import CategoryListView, PlaceListCreateView

urlpatterns = [
    path('categories/', CategoryListView.as_view(), name='categories'),
    path('', PlaceListCreateView.as_view(), name='places'),
]