import api from "./axios";


// ========================================
// GET SAVED PLACES
// ========================================

export async function getWishlist(signal) {

  const response = await api.get(
    "wishlist/",
    { signal }
  );

  return Array.isArray(response.data)
    ? response.data
    : response.data.results || [];

}


// ========================================
// SAVE A PLACE
// ========================================

export async function addToWishlist(placeId, signal) {

  const response = await api.post(
    "wishlist/",
    {
      place: placeId,
    },
    { signal }
  );

  return response.data;

}


// ========================================
// REMOVE A SAVED PLACE
// ========================================

export async function removeFromWishlist(wishlistId, signal) {

  await api.delete(
    `wishlist/${wishlistId}/`,
    { signal }
  );

}