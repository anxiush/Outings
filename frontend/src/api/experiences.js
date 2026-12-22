import api from "./axios";


// ========================================
// GET PERSONAL EXPERIENCES
// ========================================

export async function getExperiences(signal) {

  const response = await api.get(
    "experiences/",
    { signal }
  );

  return Array.isArray(response.data)
    ? response.data
    : response.data.results || [];

}


// ========================================
// UPDATE PERSONAL EXPERIENCE
// ========================================

export async function updateExperience(
  experienceId,
  data,
  signal
) {

  const response = await api.patch(
    `experiences/${experienceId}/`,
    data,
    { signal }
  );

  return response.data;

}


// ========================================
// DELETE PERSONAL EXPERIENCE
// ========================================

export async function deleteExperience(
  experienceId,
  signal
) {

  await api.delete(
    `experiences/${experienceId}/`,
    { signal }
  );

}


// ========================================
// GET PUBLIC EXPERIENCES
// ========================================

export async function getPublicExperiences(signal) {

  const response = await api.get(
    "experiences/discovery/",
    { signal }
  );

  return Array.isArray(response.data)
    ? response.data
    : response.data.results || [];

}


// ========================================
// GET SINGLE PUBLIC EXPERIENCE
// ========================================

export async function getPublicExperience(
  experienceId,
  signal
) {

  const response = await api.get(
    `experiences/discovery/${experienceId}/`,
    { signal }
  );

  return response.data;

}