from pathlib import Path
from uuid import uuid4

from django.contrib.auth.models import User

from django.core.validators import (
    MinValueValidator,
    MaxValueValidator,
)

from django.db import models

from places.models import Place


class Experience(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="experiences",
    )

    place = models.ForeignKey(
        Place,
        on_delete=models.PROTECT,
        related_name="experiences",
    )

    title = models.CharField(
        max_length=200,
        blank=True,
    )

    rating = models.PositiveSmallIntegerField(
        validators=[
            MinValueValidator(1),
            MaxValueValidator(5),
        ]
    )

    review = models.TextField(blank=True)

    visit_date = models.DateField()

    is_public = models.BooleanField(
        default=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.user.username} - {self.place.name}"


# Generate unique photo storage paths
def experience_photo_path(instance, filename):

    extension = Path(filename).suffix.lower()

    return (
        f"experience_photos/{instance.experience_id}/"
        f"{uuid4().hex}{extension}"
    )


# Personal photos attached to an outing
class ExperiencePhoto(models.Model):

    experience = models.ForeignKey(
        Experience,
        on_delete=models.CASCADE,
        related_name="photos",
    )

    image = models.ImageField(
        upload_to=experience_photo_path,
        max_length=255,
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["created_at", "id"]

    def __str__(self):
        return (
            f"Photo {self.pk} of experience "
            f"{self.experience_id}"
        )