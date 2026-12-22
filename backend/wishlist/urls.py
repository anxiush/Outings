from django.urls import path
from .views import WishlistListCreateView, WishlistDetailView

urlpatterns = [
    path('', WishlistListCreateView.as_view(), name='wishlist'),
    path('<int:pk>/', WishlistDetailView.as_view(), name='wishlist-detail'),
]