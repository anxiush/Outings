import time

from pathlib import PurePosixPath
from urllib.request import urlopen
from urllib.error import HTTPError

import cloudinary
import cloudinary.api
import cloudinary.uploader
import cloudinary.utils

from django.core.files.base import ContentFile
from django.core.files.storage import Storage


class CloudinaryStorage(Storage):

    def _public_id(self, name):

        return str(
            PurePosixPath(name).with_suffix("")
        )

    def _save(self, name, content):

        content.seek(0)

        cloudinary.uploader.upload(
            content,
            public_id=self._public_id(name),
            resource_type="image",
            type="authenticated",
            overwrite=False,
        )

        return name

    def _open(self, name, mode="rb"):

        if mode != "rb":
            raise ValueError(
                "Cloudinary files are read-only."
            )

        image_format = PurePosixPath(
            name
        ).suffix.lstrip(".")

        download_url = (
            cloudinary.utils.private_download_url(
                self._public_id(name),
                image_format,
                resource_type="image",
                type="authenticated",
                expires_at=int(time.time()) + 60,
            )
        )

        try:

            with urlopen(
                download_url,
                timeout=30,
            ) as response:

                data = response.read(
                    5 * 1024 * 1024 + 1
                )

        except HTTPError as error:

            if error.code == 404:
                raise FileNotFoundError(name) from error

            raise

        if len(data) > 5 * 1024 * 1024:
            raise ValueError("Photo exceeds size limit.")

        return ContentFile(
            data,
            name=name,
        )

    def delete(self, name):

        result = cloudinary.uploader.destroy(
            self._public_id(name),
            resource_type="image",
            type="authenticated",
            invalidate=True,
        )

        if result.get("result") not in (
            "ok",
            "not found",
        ):
            raise IOError("Cloudinary deletion failed.")

    def exists(self, name):

        try:

            cloudinary.api.resource(
                self._public_id(name),
                resource_type="image",
                type="authenticated",
            )

            return True

        except cloudinary.exceptions.NotFound:

            return False