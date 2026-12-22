import {
  updateExperience,
} from "../api/experiences";

import {
  getExperiencePhotos,
  deleteExperiencePhoto,
  uploadExperiencePhotos,
} from "../api/experiencePhotos";


const MAX_PHOTOS = 10;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];


// ========================================
// CUSTOM UPDATE ERROR
// ========================================

export class OutingUpdateError extends Error {

  constructor(stage, checkpoint, cause) {

    super(
      cause?.message ||
      "Unable to update your outing."
    );

    this.name = "OutingUpdateError";

    this.stage = stage;

    this.checkpoint = checkpoint;

    this.cause = cause;

  }

}


// ========================================
// NORMALIZE LOCATION
// ========================================

function normalizeLocation(location) {

  const latitude =
    location?.latitude;

  const longitude =
    location?.longitude;


  if (
    latitude === null ||
    latitude === undefined ||
    latitude === "" ||
    longitude === null ||
    longitude === undefined ||
    longitude === ""
  ) {

    return {
      latitude: null,
      longitude: null,
      location_precision: "unknown",
    };

  }


  return {

    latitude: Number(latitude),

    longitude: Number(longitude),

    location_precision:
      location.precision || "unknown",

  };

}


// ========================================
// BUILD INITIAL EDITING DRAFT
// ========================================

export function createEditDraft(experience) {

  const place = experience.place_details || {};

  const city = place.city || "";

  const address = place.address || "";

  let area = address;


  // Extract locality from our saved address format

  if (address === city) {

    area = "";

  } else if (
    city &&
    address.endsWith(`, ${city}`)
  ) {

    area = address.slice(
      0,
      -(`, ${city}`.length)
    );

  }


  return {

    title: experience.title || "",

    placeName: place.name || "",

    categoryId: String(place.category || ""),

    city,

    area,

    rating: Number(experience.rating) || 0,

    visitDate: experience.visit_date || "",

    review: experience.review || "",

    isPublic: Boolean(experience.is_public),

    location: {

      latitude: place.latitude ?? null,

      longitude: place.longitude ?? null,

      precision:
        place.location_precision || "unknown",

    },

  };

}


// ========================================
// VALIDATE EDITING DRAFT
// ========================================

export function validateEditDraft(draft) {

  if (draft.title.trim().length > 200) {

    return {
      section: "details",
      message: "The title cannot exceed 200 characters.",
    };

  }


  if (!draft.placeName.trim()) {

    return {
      section: "details",
      message: "Please enter a place name.",
    };

  }


  if (draft.placeName.trim().length > 200) {

    return {
      section: "details",
      message: "The place name is too long.",
    };

  }


  const categoryId = Number(draft.categoryId);


  if (
    !Number.isInteger(categoryId) ||
    categoryId <= 0
  ) {

    return {
      section: "details",
      message: "Please select a category.",
    };

  }


  if (
    !Number.isInteger(draft.rating) ||
    draft.rating < 1 ||
    draft.rating > 5
  ) {

    return {
      section: "details",
      message: "Please select a rating between 1 and 5.",
    };

  }


  if (!draft.visitDate) {

    return {
      section: "details",
      message: "Please select your visit date.",
    };

  }


  if (!draft.city.trim()) {

    return {
      section: "location",
      message: "Please enter a city.",
    };

  }


  if (draft.city.trim().length > 100) {

    return {
      section: "location",
      message: "The city name is too long.",
    };

  }


  const location = normalizeLocation(
    draft.location
  );


  if (location.latitude !== null) {

    if (
      !Number.isFinite(location.latitude) ||
      !Number.isFinite(location.longitude) ||
      Math.abs(location.latitude) > 90 ||
      Math.abs(location.longitude) > 180
    ) {

      return {
        section: "location",
        message: "The selected map location is invalid.",
      };

    }

  }


  return null;

}


// ========================================
// VALIDATE PHOTOGRAPHS
// ========================================

export function validateEditPhotos({

  photos = [],

  removedPhotoIds = [],

  newPhotos = [],

}) {

  const removedIds = new Set(
    removedPhotoIds.map(String)
  );


  const remainingPhotos = photos.filter(
    (photo) => !removedIds.has(String(photo.id))
  );


  if (
    remainingPhotos.length +
    newPhotos.length >
    MAX_PHOTOS
  ) {

    return {
      section: "photos",
      message: "An outing can contain a maximum of 10 photographs.",
    };

  }


  for (const file of newPhotos) {

    if (
      !ALLOWED_TYPES.includes(file.type) ||
      file.size === 0 ||
      file.size > MAX_FILE_SIZE
    ) {

      return {
        section: "photos",
        message: `Invalid photograph: ${file.name}`,
      };

    }

  }


  return null;

}


// ========================================
// BUILD API PAYLOAD
// ========================================

export function buildUpdatePayload(draft) {

  const city = draft.city.trim();

  const area = draft.area.trim();


  return {

    title: draft.title.trim(),

    rating: Number(draft.rating),

    review: draft.review.trim(),

    visit_date: draft.visitDate,

    is_public: Boolean(draft.isPublic),

    place_update: {

      name: draft.placeName.trim(),

      category: Number(draft.categoryId),

      city,

      address: area
        ? `${area}, ${city}`
        : city,

      ...normalizeLocation(draft.location),

    },

  };

}


// ========================================
// CHECK FOR UNSAVED CHANGES
// ========================================

export function hasOutingChanges(
  experience,
  draft
) {

  const initialDraft = createEditDraft(
    experience
  );


  const initialPayload = buildUpdatePayload(
    initialDraft
  );


  const currentPayload = buildUpdatePayload(
    draft
  );


  return (
    JSON.stringify(initialPayload) !==
    JSON.stringify(currentPayload)
  );

}


// ========================================
// COMPLETE OUTING UPDATE SERVICE
// ========================================

export async function updateOuting({

  experience,

  draft,

  photos = [],

  removedPhotoIds = [],

  newPhotos = [],

  signal,

  checkpoint = {},

  onProgress,

}) {

  const state = {

    updatedExperience:
      checkpoint.updatedExperience || null,

    detailsSaved:
      checkpoint.detailsSaved || false,

    deletedPhotoIds: [
      ...(checkpoint.deletedPhotoIds || []),
    ],

    photosUploaded:
      checkpoint.photosUploaded || false,

    uploadUncertain:
      checkpoint.uploadUncertain || false,

    photosBeforeUpload:
      checkpoint.photosBeforeUpload || [],

  };


  let stage = "validation";


  function reportProgress(message) {

    onProgress?.(message);

  }


  try {

    // ====================================
    // STEP 1 — VALIDATION
    // ====================================

    const draftError = validateEditDraft(
      draft
    );

    if (draftError) {

      throw new Error(draftError.message);

    }


    const photoError = validateEditPhotos({

      photos,

      removedPhotoIds,

      newPhotos,

    });


    if (photoError) {

      throw new Error(photoError.message);

    }


    // ====================================
    // STEP 2 — UPDATE EXPERIENCE
    // ====================================

    stage = "details";


    if (!state.detailsSaved) {

      reportProgress(
        "Saving your outing details..."
      );


      if (hasOutingChanges(experience, draft)) {

        state.updatedExperience =
          await updateExperience(

            experience.id,

            buildUpdatePayload(draft),

            signal

          );

      } else {

        state.updatedExperience = experience;

      }


      state.detailsSaved = true;

    }


    // ====================================
    // STEP 3 — DELETE PHOTOGRAPHS
    // ====================================

    stage = "delete_photos";


    const uniquePhotoIds = [
      ...new Set(removedPhotoIds.map(String)),
    ];


    for (const photoId of uniquePhotoIds) {

      if (
        state.deletedPhotoIds.includes(photoId)
      ) {

        continue;

      }


      reportProgress(
        "Removing selected photographs..."
      );


      try {

        await deleteExperiencePhoto(
          photoId,
          signal
        );

      } catch (error) {

        // A previous request may have deleted
        // the photograph successfully.

        if (error.response?.status !== 404) {

          throw error;

        }

      }


      state.deletedPhotoIds.push(photoId);

    }


    // ====================================
    // STEP 4 — UPLOAD NEW PHOTOGRAPHS
    // ====================================

    stage = "upload_photos";


    if (
      newPhotos.length > 0 &&
      !state.photosUploaded
    ) {

      reportProgress(
        "Checking photograph availability..."
      );


      const currentPhotos =
        await getExperiencePhotos(
          experience.id,
          signal
        );


      if (!Array.isArray(currentPhotos)) {

        throw new Error(
          "Unexpected photograph response."
        );

      }


      // Handle a previous upload whose outcome
      // could not be confirmed.

      if (state.uploadUncertain) {

        const previousIds = new Set(
          state.photosBeforeUpload.map(String)
        );


        const addedPhotos = currentPhotos.filter(
          (photo) =>
            !previousIds.has(String(photo.id))
        );


        if (addedPhotos.length > 0) {

          throw new Error(
            "A previous upload may have succeeded. " +
            "Review the saved photographs before uploading again."
          );

        }


        state.uploadUncertain = false;

      }


      if (
        currentPhotos.length +
        newPhotos.length >
        MAX_PHOTOS
      ) {

        throw new Error(
          "The photograph limit would be exceeded."
        );

      }


      state.photosBeforeUpload =
        currentPhotos.map(
          (photo) => String(photo.id)
        );


      reportProgress(
        "Uploading your new photographs..."
      );


      state.uploadUncertain = true;


      try {

        await uploadExperiencePhotos(

          experience.id,

          newPhotos,

          signal

        );


        state.photosUploaded = true;

        state.uploadUncertain = false;

      } catch (error) {

        const status = error.response?.status;


        // A validation rejection means the
        // upload was not accepted.

        if (
          status === 400 ||
          status === 413 ||
          status === 415
        ) {

          state.uploadUncertain = false;

        }


        throw error;

      }

    }


    // ====================================
    // STEP 5 — RETRIEVE UPDATED PHOTOGRAPHS
    // ====================================

    stage = "refresh_photos";


    reportProgress(
      "Refreshing your memories..."
    );


    const updatedPhotos =
      await getExperiencePhotos(

        experience.id,

        signal

      );


    if (!Array.isArray(updatedPhotos)) {

      throw new Error(
        "Unable to retrieve updated photographs."
      );

    }


    // ====================================
    // STEP 6 — RETURN UPDATED OUTING
    // ====================================

    return {

      experience:
        state.updatedExperience || experience,

      photos: updatedPhotos,

      checkpoint: state,

    };


  } catch (error) {

    throw new OutingUpdateError(

      stage,

      state,

      error

    );

  }

}