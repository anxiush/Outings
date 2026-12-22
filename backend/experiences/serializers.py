from django.db import transaction

from rest_framework import serializers

from .models import Experience

from places.models import Place
from places.serializers import PlaceSerializer


class ExperienceSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    place_details = PlaceSerializer(
        source='place',
        read_only=True
    )

    place_update = serializers.DictField(
        write_only=True,
        required=False
    )

    rating = serializers.IntegerField(
        min_value=1,
        max_value=5
    )

    class Meta:

        model = Experience

        fields = [
            'id',
            'user',
            'username',
            'place',
            'place_details',
            'place_update',
            'title',
            'rating',
            'review',
            'visit_date',
            'is_public',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'user',
            'created_at',
            'updated_at'
        ]


    def validate(self, attrs):

        place_update = attrs.get('place_update')

        if place_update is None:
            return attrs

        # Place editing is only allowed for existing outings
        if self.instance is None:

            raise serializers.ValidationError({
                'place_update': (
                    'Place updates are only allowed '
                    'for existing outings.'
                )
            })

        # Prevent conflicting place operations
        if 'place' in attrs:

            raise serializers.ValidationError({
                'place_update': (
                    'Provide either place or place_update, '
                    'not both.'
                )
            })

        allowed_fields = {
            'name',
            'category',
            'address',
            'city',
            'latitude',
            'longitude',
            'location_precision'
        }

        invalid_fields = set(place_update) - allowed_fields

        if invalid_fields:

            raise serializers.ValidationError({
                'place_update': (
                    'Invalid fields: '
                    + ', '.join(sorted(invalid_fields))
                )
            })

        # Validate using our existing PlaceSerializer
        place_serializer = PlaceSerializer(
            instance=self.instance.place,
            data=place_update,
            partial=True,
            context=self.context
        )

        if not place_serializer.is_valid():

            raise serializers.ValidationError({
                'place_update': place_serializer.errors
            })

        attrs['place_update'] = (
            place_serializer.validated_data
        )

        return attrs


    @transaction.atomic
    def update(self, instance, validated_data):

        place_update = validated_data.pop(
            'place_update',
            None
        )

        if place_update:

            current_place = instance.place

            place_data = {
                'name': current_place.name,
                'category': current_place.category,
                'address': current_place.address,
                'city': current_place.city,
                'latitude': current_place.latitude,
                'longitude': current_place.longitude,
                'location_precision': (
                    current_place.location_precision
                )
            }

            # Check whether any place value has changed
            has_changes = any(
                place_data[field] != value
                for field, value in place_update.items()
            )

            if has_changes:

                place_data.update(place_update)

                # Create a separate place record
                # instead of modifying the original
                new_place = Place.objects.create(
                    **place_data
                )

                validated_data['place'] = new_place

        return super().update(
            instance,
            validated_data
        )