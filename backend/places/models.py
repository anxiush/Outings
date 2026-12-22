from django.db import models


class Category(models.Model):
    name = models.CharField(
        max_length=100,
        unique=True
    )

    def __str__(self):
        return self.name


class Place(models.Model):

    LOCATION_PRECISION_CHOICES = [
        ("precise", "Precise location"),
        ("area", "Area location"),
        ("city", "City location"),
        ("unknown", "Unknown location"),
    ]

    name = models.CharField(max_length=200)

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="places"
    )

    address = models.TextField()

    city = models.CharField(max_length=100)

    latitude = models.FloatField(
        null=True,
        blank=True
    )

    longitude = models.FloatField(
        null=True,
        blank=True
    )

    location_precision = models.CharField(
        max_length=10,
        choices=LOCATION_PRECISION_CHOICES,
        default="unknown"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.name