import api from "./axios";

// Upload selected photos after an outing has been created
export async function uploadExperiencePhotos(
  experienceId,
  photos = [],
  signal
) {
  if (photos.length === 0) {
    return [];
  }

  const formData = new FormData();

  for (const photo of photos) {
    formData.append("photos", photo);
  }

  const response = await api.post(
    `experiences/${experienceId}/photos/`,
    formData,
    {
      signal,

      // Allow the browser to set the multipart content type
      headers: {
        "Content-Type": null,
      },

      timeout: 120000,
    }
  );

  return response.data;
}

// Retrieve saved photo records for an outing
export async function getExperiencePhotos(
  experienceId,
  signal
) {
  const response = await api.get(
    `experiences/${experienceId}/photos/`,
    { signal }
  );

  return response.data;
}

// Retrieve the actual image using authentication
export async function getExperiencePhotoBlob(
  photoId,
  signal
) {
  const response = await api.get(
    `experiences/photos/${photoId}/image/`,
    {
      signal,
      responseType: "blob",
    }
  );

  return response.data;
}

export async function deleteExperiencePhoto(
  photoId,
  signal
) {

  await api.delete(
    `experiences/photos/${photoId}/`,
    { signal }
  );

}