export function validateOuting(draft, categories) {
  const errors = {};

  const title = (draft.title || "").trim();
  const placeName = (draft.placeName || "").trim();
  const city = (draft.city || "").trim();

  // Outing title
  if (title.length > 200) {
    errors.title = "Title cannot exceed 200 characters.";
  }

  // Place name
  if (!placeName) {
    errors.placeName = "Please enter the place name.";
  } else if (placeName.length > 200) {
    errors.placeName = "Place name cannot exceed 200 characters.";
  }

  // Category
  if (!draft.categoryId) {
    errors.categoryId = "Please select a category.";
  } else if (
    !categories.some(
      (category) =>
        String(category.id) === String(draft.categoryId)
    )
  ) {
    errors.categoryId = "Please select a valid category.";
  }

  // City
  if (!city) {
    errors.city = "Please enter a city.";
  } else if (city.length > 100) {
    errors.city = "City name cannot exceed 100 characters.";
  }

  // Rating
  const rating = Number(draft.rating);

  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    errors.rating = "Please select a rating between 1 and 5.";
  }

  // Today's date in the user's local timezone
  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  // Visit date
  if (!draft.visitDate) {
    errors.visitDate = "Please select your visit date.";
  } else {
    const parsed = new Date(
      `${draft.visitDate}T00:00:00Z`
    );

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(draft.visitDate) ||
      Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== draft.visitDate
    ) {
      errors.visitDate = "Please enter a valid date.";
    } else if (draft.visitDate > today) {
      errors.visitDate = "Visit date cannot be in the future.";
    }
  }

  // Visibility
  if (typeof draft.isPublic !== "boolean") {
    errors.isPublic = "Please select your outing visibility.";
  }

  return errors;
}