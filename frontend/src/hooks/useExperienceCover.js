import { useEffect, useState } from "react";

import {
  getExperiencePhotos,
  getExperiencePhotoBlob,
} from "../api/experiencePhotos";


export function useExperienceCover(experienceId) {

  const [cover, setCover] = useState({
    experienceId: null,
    status: "loading",
    url: "",
    photoCount: 0,
  });


  useEffect(() => {

    if (!experienceId) {
      return;
    }

    const controller = new AbortController();

    const { signal } = controller;

    let objectUrl = "";


    async function loadCover() {

      setCover({
        experienceId,
        status: "loading",
        url: "",
        photoCount: 0,
      });


      try {

        // Retrieve photographs belonging to this outing.

        const photos = await getExperiencePhotos(
          experienceId,
          signal
        );

        if (signal.aborted) {
          return;
        }

        if (!Array.isArray(photos)) {

          throw new Error(
            "Unexpected photograph response."
          );

        }


        // Handle experiences without photographs.

        if (photos.length === 0) {

          setCover({
            experienceId,
            status: "empty",
            url: "",
            photoCount: 0,
          });

          return;

        }


        // Retrieve the first photograph.

        const blob = await getExperiencePhotoBlob(
          photos[0].id,
          signal
        );

        if (signal.aborted) {
          return;
        }


        // Validate the response.

        if (
          !(blob instanceof Blob) ||
          !blob.type.startsWith("image/")
        ) {

          throw new Error(
            "Invalid photograph response."
          );

        }


        // Convert the photograph into a browser URL.

        objectUrl = URL.createObjectURL(blob);


        setCover({
          experienceId,
          status: "ready",
          url: objectUrl,
          photoCount: photos.length,
        });

      } catch (error) {

        if (!signal.aborted) {

          setCover({
            experienceId,
            status: "error",
            url: "",
            photoCount: 0,
          });

        }

      }

    }


    loadCover();


    // Cancel requests and release browser memory.

    return () => {

      controller.abort();

      if (objectUrl) {

        URL.revokeObjectURL(objectUrl);

      }

    };

  }, [experienceId]);


  if (!experienceId) {

    return {
      status: "empty",
      url: "",
      photoCount: 0,
    };

  }


  // Prevent a previous outing's photograph
  // from appearing when the experience changes.

  if (cover.experienceId !== experienceId) {

    return {
      status: "loading",
      url: "",
      photoCount: 0,
    };

  }


  return cover;

}