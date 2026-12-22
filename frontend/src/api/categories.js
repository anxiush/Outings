import api from "./axios";

// Fetch available outing categories from Django
export async function getCategories(signal) {

  const response = await api.get(
    "places/categories/",
    {
      signal,
    }
  );

  const data = response.data;

  // Support regular and paginated API responses
  const categories = Array.isArray(data)
    ? data
    : data?.results;

  if (!Array.isArray(categories)) {
    throw new Error(
      "Unexpected category response."
    );
  }

  return categories;
}