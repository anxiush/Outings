from django.db import models
from django.contrib.auth.models import User
from places.models import Place


class Wishlist(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='wishlist_items'
    )

    place = models.ForeignKey(
        Place,
        on_delete=models.CASCADE,
        related_name='wishlist_items'
    )

    note = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'place'],
                name='unique_user_wishlist_place'
            )
        ]

    def __str__(self):
        return f"{self.user.username} - {self.place.name}"