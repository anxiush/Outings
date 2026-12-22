from django.db import IntegrityError, transaction
from rest_framework import generics, serializers
from rest_framework.permissions import IsAuthenticated
from .models import Wishlist
from .serializers import WishlistSerializer


class WishlistListCreateView(generics.ListCreateAPIView):

    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(
            user=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        try:
            with transaction.atomic():
                serializer.save(user=self.request.user)
        except IntegrityError:
            if Wishlist.objects.filter(
                user=self.request.user,
                place=serializer.validated_data['place']
            ).exists():
                raise serializers.ValidationError(
                    "This place is already in your wishlist."
                )
            raise


class WishlistDetailView(generics.RetrieveDestroyAPIView):

    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(
            user=self.request.user
        )