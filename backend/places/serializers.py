from rest_framework import serializers
from .models import Category, Place


class CategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = Category
        fields = ['id', 'name']


class PlaceSerializer(serializers.ModelSerializer):

    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    latitude = serializers.FloatField(
        min_value=-90,
        max_value=90,
        required=False,
        allow_null=True
    )

    longitude = serializers.FloatField(
        min_value=-180,
        max_value=180,
        required=False,
        allow_null=True
    )

    class Meta:
        model = Place

        fields = [
            'id',
            'name',
            'category',
            'category_name',
            'address',
            'city',
            'latitude',
            'longitude',
            'location_precision',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'created_at'
        ]

    def validate(self, attrs):

        latitude = attrs.get(
            'latitude',
            getattr(self.instance, 'latitude', None)
        )

        longitude = attrs.get(
            'longitude',
            getattr(self.instance, 'longitude', None)
        )

        precision = attrs.get(
            'location_precision',
            getattr(
                self.instance,
                'location_precision',
                'unknown'
            )
        )

        # Coordinates must be provided together
        if (latitude is None) != (longitude is None):

            raise serializers.ValidationError({
                'location': (
                    'Latitude and longitude must '
                    'be provided together.'
                )
            })

        # Known locations require coordinates
        if precision in ['precise', 'area', 'city']:

            if latitude is None or longitude is None:

                raise serializers.ValidationError({
                    'location_precision': (
                        'Coordinates are required '
                        'for this location type.'
                    )
                })

        return attrs