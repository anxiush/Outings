import logging

from django.db import transaction
from django.db.models.signals import post_delete
from django.dispatch import receiver

from .models import ExperiencePhoto


logger = logging.getLogger(__name__)


@receiver(post_delete, sender=ExperiencePhoto)
def delete_experience_photo_file(sender, instance, **kwargs):

    image = instance.image

    if not image or not image.name:
        return

    storage = image.storage
    file_name = image.name

    def cleanup_file():

        try:

            # Avoid deleting a file still referenced
            # by another photograph record.
            if ExperiencePhoto.objects.using(
                kwargs.get("using")
            ).filter(image=file_name).exists():
                return

            storage.delete(file_name)

        except Exception:

            logger.exception(
                "Failed to delete experience photo: %s",
                file_name
            )

    transaction.on_commit(
        cleanup_file,
        using=kwargs.get("using")
    )