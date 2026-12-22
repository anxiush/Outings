import logging
from pathlib import Path

from django.db import transaction
from django.db.models import Q
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404

from rest_framework import serializers, status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.reverse import reverse
from rest_framework.views import APIView

from .models import Experience, ExperiencePhoto


logger = logging.getLogger(__name__)


MAX_PHOTOS = 10

MAX_PHOTO_SIZE = 5 * 1024 * 1024


IMAGE_EXTENSIONS = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
}


IMAGE_CONTENT_TYPES = {
    ".jpg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}


PRIVATE_CACHE = {
    "Cache-Control": "private, no-store"
}


# Determine which experiences a user can access
def visible_experiences(user):

    queryset = Experience.objects.all()

    if user.is_authenticated:

        return queryset.filter(
            Q(user=user) | Q(is_public=True)
        )

    return queryset.filter(is_public=True)


# Generate photo response data
def photo_data(photo, request):

    return {
        "id": photo.id,

        "image_url": reverse(
            "experience-photo-content",
            kwargs={"photo_id": photo.id},
            request=request,
        ),

        "created_at": photo.created_at,
    }


# Validate individual uploaded photos
def validate_photo(file):

    if file.size > MAX_PHOTO_SIZE:

        raise serializers.ValidationError(
            "Each photo must be 5 MB or smaller."
        )

    image = serializers.ImageField().run_validation(file)

    extension = IMAGE_EXTENSIONS.get(
        image.image.format
    )

    if extension is None:

        raise serializers.ValidationError(
            "Only JPEG, PNG and WebP photos are allowed."
        )

    if image.image.width * image.image.height > 25_000_000:

        raise serializers.ValidationError(
            "Each photo must be 25 megapixels or smaller."
        )

    # Use the verified image format
    image.name = f"photo{extension}"

    image.seek(0)

    return image


# List and upload outing photos
class ExperiencePhotoListCreateView(APIView):

    parser_classes = [
        MultiPartParser,
        FormParser,
    ]

    def get_permissions(self):

        if self.request.method == "POST":

            return [IsAuthenticated()]

        return [AllowAny()]


    # Retrieve photos
    def get(self, request, experience_id):

        experience = get_object_or_404(
            visible_experiences(request.user),
            pk=experience_id,
        )

        return Response(
            [
                photo_data(photo, request)
                for photo in experience.photos.all()
            ],
            headers=PRIVATE_CACHE,
        )


    # Upload multiple photos
    def post(self, request, experience_id):

        experience = get_object_or_404(
            Experience,
            pk=experience_id,
            user=request.user,
        )

        files = request.FILES.getlist("photos")

        if not files:

            raise serializers.ValidationError({
                "photos": "Select at least one photo."
            })

        if len(files) > MAX_PHOTOS:

            raise serializers.ValidationError({
                "photos": "An outing can have at most 10 photos."
            })


        # Validate every file before saving anything
        validated_files = []

        for index, file in enumerate(files, start=1):

            try:

                validated_files.append(
                    validate_photo(file)
                )

            except serializers.ValidationError as error:

                raise serializers.ValidationError({
                    "photos": {
                        str(index): error.detail
                    }
                })


        stored_files = []

        created_photos = []

        try:

            with transaction.atomic():

                experience = get_object_or_404(
                    Experience.objects.select_for_update(),
                    pk=experience.id,
                    user=request.user,
                )

                if experience.photos.count() + len(files) > MAX_PHOTOS:

                    raise serializers.ValidationError({
                        "photos": "An outing can have at most 10 photos."
                    })

                for file in validated_files:

                    photo = ExperiencePhoto(
                        experience=experience
                    )

                    photo.image.save(
                        file.name,
                        file,
                        save=False,
                    )

                    stored_files.append(
                        (
                            photo.image.storage,
                            photo.image.name,
                        )
                    )

                    photo.save()

                    created_photos.append(photo)

        except Exception:

            # Remove stored files if database saving fails
            for storage, name in stored_files:

                try:

                    storage.delete(name)

                except Exception:

                    logger.exception(
                        "Photo cleanup failed"
                    )

            raise

        return Response(
            [
                photo_data(photo, request)
                for photo in created_photos
            ],
            status=status.HTTP_201_CREATED,
            headers=PRIVATE_CACHE,
        )


# Serve an individual photo securely
class ExperiencePhotoContentView(APIView):

    permission_classes = [AllowAny]

    def get(self, request, photo_id):

        photo = get_object_or_404(
            ExperiencePhoto,
            pk=photo_id,
            experience__in=visible_experiences(
                request.user
            ),
        )

        extension = Path(
            photo.image.name
        ).suffix.lower()

        content_type = IMAGE_CONTENT_TYPES.get(
            extension
        )

        if content_type is None:

            raise Http404("Photo not found")

        try:

            file = photo.image.open("rb")

        except FileNotFoundError:

            raise Http404("Photo not found")

        response = FileResponse(
            file,
            content_type=content_type,
        )

        response["Cache-Control"] = "private, no-store"

        response["X-Content-Type-Options"] = "nosniff"

        return response


class ExperiencePhotoDeleteView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, photo_id):

        photo = get_object_or_404(
            ExperiencePhoto.objects.filter(
                experience__user=request.user
            ),
            pk=photo_id
        )

        photo.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )