from rest_framework import serializers
from .models import Wishlist
from places.serializers import PlaceSerializer


class WishlistSerializer(serializers.ModelSerializer):

    place_details = PlaceSerializer(
        source='place',
        read_only=True
    )

    class Meta:
        model = Wishlist
        fields = [
            'id',
            'user',
            'place',
            'place_details',
            'note',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'user',
            'created_at'
        ]

    def validate(self, attrs):
        user = self.context['request'].user

        place = attrs.get('place')

        if Wishlist.objects.filter(
            user=user,
            place=place
        ).exists():
            raise serializers.ValidationError(
                "This place is already in your wishlist."
            )

        return attrs