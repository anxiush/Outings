const GEOCODING_URL =
  "https://api.geoapify.com/v1/geocode/search";

function unknownLocation() {
  return {
    latitude: null,
    longitude: null,
    precision: "unknown",
  };
}

function validCoordinates(latitude, longitude) {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180
  );
}

// Normalize names for comparison
function normalizeName(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\bbangalore\b/g, "bengaluru");
}

function matchesName(value, candidates) {

  const expected = normalizeName(value);

  return (
    Boolean(expected) &&
    candidates.some(
      (candidate) =>
        normalizeName(candidate) === expected
    )
  );
}

// Call Geoapify's geocoding API
async function geocode(text, type, options) {

  const {
    apiKey,
    fetcher,
    signal,
    filter,
  } = options;

  const parameters = new URLSearchParams({
    text,
    type,
    format: "json",
    lang: "en",
    limit: "8",
    apiKey,
  });

  if (filter) {
    parameters.set("filter", filter);
  }

  try {

    const response = await fetcher(
      `${GEOCODING_URL}?${parameters}`,
      { signal }
    );

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    return Array.isArray(data.results)
      ? data.results.filter(
          (result) =>
            validCoordinates(
              result.lat,
              result.lon
            )
        )
      : [];

  } catch (error) {

    if (
      signal?.aborted ||
      error?.name === "AbortError"
    ) {
      throw error;
    }

    return [];
  }
}

// Resolve an outing's location before saving
export async function resolveOutingLocation(
  draft,
  {
    signal,
    apiKey = import.meta.env?.VITE_GEOAPIFY_API_KEY,
    fetcher = fetch,
  } = {}
) {

  // Priority 1: Manually selected location
  const selected = draft.location;

  if (
    selected &&
    validCoordinates(
      selected.latitude,
      selected.longitude
    )
  ) {
    return {
      latitude: selected.latitude,
      longitude: selected.longitude,
      precision: selected.precision || "precise",
    };
  }

  const city = String(
    draft.city ?? ""
  ).trim();

  const area = String(
    draft.area ?? ""
  ).trim();

  if (!city || !apiKey) {
    return unknownLocation();
  }

  // Identify the requested city
  const options = {
    apiKey,
    fetcher,
    signal,
  };

  const cityResults = await geocode(
    city,
    "city",
    options
  );

  const cityName = city.split(",")[0].trim();

  const cityResult = cityResults.find(
    (result) =>
      result.result_type === "city" &&
      matchesName(cityName, [
        result.name,
        result.city,
        result.address_line1,
      ])
  );

  if (!cityResult) {
    return unknownLocation();
  }

  // Prepare fallback city coordinates
  const cityLocation = {
    latitude: cityResult.lat,
    longitude: cityResult.lon,
    precision: "city",
  };

  if (!area || !cityResult.place_id) {
    return cityLocation;
  }

  // Priority 2: Search within the identified city
  const areaOptions = {
    ...options,
    filter: `place:${cityResult.place_id}`,
  };

  const allowedAreaTypes = [
    "suburb",
    "district",
    "street",
  ];

  // Search localities first and streets second
  for (const type of ["locality", "street"]) {

    const results = await geocode(
      `${area}, ${city}`,
      type,
      areaOptions
    );

    const match = results.find(
      (result) =>
        allowedAreaTypes.includes(
          result.result_type
        ) &&
        matchesName(area, [
          result.name,
          result.address_line1,
          result[result.result_type],
        ])
    );

    if (match) {
      return {
        latitude: match.lat,
        longitude: match.lon,
        precision: "area",
      };
    }
  }

  // Priority 3: Use the city coordinates
  return cityLocation;
}