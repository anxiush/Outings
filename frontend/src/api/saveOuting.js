import api from "./axios";

import { resolveOutingLocation } from "./outingLocation";

import {
  getExperiencePhotos,
  uploadExperiencePhotos,
} from "./experiencePhotos";


// Keep successfully created records if a later step fails
export class OutingSaveError extends Error {

  constructor(stage, checkpoint, cause) {

    const messages = {
      place: "Unable to save the place.",
      experience: "Unable to save the outing.",
      photos: "Your outing was saved, but the photos could not be uploaded.",
    };

    super(messages[stage], { cause });

    this.name = "OutingSaveError";
    this.stage = stage;
    this.checkpoint = checkpoint;

  }

}


// Save an already validated outing draft
export async function saveOuting(
  draft,
  { signal, checkpoint = {} } = {}
) {

  let place = checkpoint.place || null;

  let experience = checkpoint.experience || null;

  let stage = "place";

  try {

    // 1. Resolve location and create place
    if (!place) {

      const location = await resolveOutingLocation(
        draft,
        { signal }
      );

      const city = draft.city.trim();

      const area = (draft.area || "").trim();

      const placeResponse = await api.post(
        "places/",
        {
          name: draft.placeName.trim(),

          category: Number(draft.categoryId),

          address: area
            ? `${area}, ${city}`
            : city,

          city,

          latitude: location.latitude,

          longitude: location.longitude,

          location_precision: location.precision,
        },
        { signal }
      );

      place = placeResponse.data;

      if (!place?.id) {

        place = null;

        throw new Error("Invalid place response.");

      }

    }


    // 2. Create experience
    stage = "experience";

    if (!experience) {

      const experienceResponse = await api.post(
        "experiences/",
        {
          place: place.id,

          title: (draft.title || "").trim(),

          rating: Number(draft.rating),

          review: (draft.review || "").trim(),

          visit_date: draft.visitDate,

          is_public: Boolean(draft.isPublic),
        },
        { signal }
      );

      experience = experienceResponse.data;

      if (!experience?.id) {

        experience = null;

        throw new Error("Invalid experience response.");

      }

    }


    // 3. Upload personal photos
    stage = "photos";

    const selectedPhotos = draft.photos || [];

    let photos = [];

    if (selectedPhotos.length > 0) {

      // Check previously uploaded photos when retrying
      if (checkpoint.experience) {

        photos = await getExperiencePhotos(
          experience.id,
          signal
        );

        if (
          photos.length > 0 &&
          photos.length !== selectedPhotos.length
        ) {

          throw new Error(
            "Some photos already exist. Check the saved outing before retrying."
          );

        }

      }

      if (photos.length === 0) {

        photos = await uploadExperiencePhotos(
          experience.id,
          selectedPhotos,
          signal
        );

      }

    }


    // Return the newly saved outing
    return {
      place,
      experience,
      photos,
    };

  } catch (error) {

    throw new OutingSaveError(
      stage,
      { place, experience },
      error
    );

  }

}