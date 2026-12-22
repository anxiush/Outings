const API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;

const BASE_URL =
  "https://api.geoapify.com/v1/geocode/autocomplete";

// Default search center
const DEFAULT_CENTER = {
  lat: 12.9716,
  lng: 77.5946,
};

// Allowed geographical location types
const AREA_TYPES = new Set([
  "city",
  "district",
  "suburb",
  "locality",
  "town",
  "village",
  "neighbourhood",
  "county",
  "state",
  "country",
  "postcode",
]);

// Normalize text for comparison
function normalizeText(value) {
  return (value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

// Detect street-related searches
function isStreetSearch(query) {
  return /\b(street|st|road|rd|lane|avenue|ave|cross|main|marg|boulevard)\b/i
    .test(query);
}

// Main search function
export async function searchPlaces(
  query,
  signal,
  center = DEFAULT_CENTER
) {

  const text = query.trim();

  if (text.length < 3) {
    return [];
  }

  if (!API_KEY) {
    throw new Error(
      "Geoapify API key is missing."
    );
  }

  const streetSearch = isStreetSearch(text);

  const target = normalizeText(
    text.split(",")[0]
  );

  const point = `${center.lng},${center.lat}`;

  // Fetch geographical data
  async function requestLocations(type, nearby) {

    const params = new URLSearchParams({
      text,
      format: "json",
      lang: "en",
      limit: "10",
      bias: `proximity:${point}`,
      apiKey: API_KEY,
    });

    if (type) {
      params.set("type", type);
    }

    // Search within 50 km
    if (nearby) {
      params.set(
        "filter",
        `circle:${point},50000`
      );
    }

    const response = await fetch(
      `${BASE_URL}?${params.toString()}`,
      { signal }
    );

    if (response.status === 429) {
      throw new Error(
        "Search limit reached. Try again later."
      );
    }

    if (!response.ok) {
      throw new Error(
        "Unable to search for locations."
      );
    }

    const data = await response.json();

    if (!Array.isArray(data.results)) {
      throw new Error(
        "Unexpected search response."
      );
    }

    return data.results.filter(
      (place) =>
        Number.isFinite(place.lat) &&
        Number.isFinite(place.lon)
    );
  }

  // Format only geographical locations
  function formatLocations(
    results,
    fromAddress = false
  ) {

    const locations = new Map();

    for (const place of results) {

      const type = fromAddress
        ? "street"
        : place.result_type;

      // Exclude businesses and buildings
      if (streetSearch) {
        if (type !== "street") {
          continue;
        }
      } else if (!AREA_TYPES.has(type)) {
        continue;
      }

      // Extract geographical name
      const name = streetSearch
        ? place.street ||
          (!fromAddress && place.address_line1)
        : place.address_line1 ||
          place.name ||
          place.city;

      if (!name) {
        continue;
      }

      // Only extract matching street names
      if (
        fromAddress &&
        normalizeText(name) !== target
      ) {
        continue;
      }

      const city =
        place.city ||
        place.town ||
        place.village ||
        "";

      const state = place.state || "";

      const country = place.country || "";

      // Construct a clean geographical address
      const addressParts = [
        name,
        city,
        state,
        country,
      ].filter(Boolean);

      const address = [
        ...new Set(addressParts),
      ].join(", ");

      // Prevent duplicate street suggestions
      const id = normalizeText(address);

      if (locations.has(id)) {
        continue;
      }

      locations.set(id, {
        id,
        name,
        address,
        city,
        state,
        country,

        area: streetSearch
          ? ""
          : place.suburb ||
            place.district ||
            "",

        latitude: place.lat,
        longitude: place.lon,

        locationType: type,

        approximate: true,

        zoom:
          streetSearch
            ? 16
            : type === "country"
            ? 5
            : type === "state"
            ? 7
            : type === "county"
            ? 10
            : type === "city"
            ? 12
            : 14,
      });
    }

    // Prioritize exact geographical name matches
    return Array.from(locations.values())
      .sort((a, b) =>
        Number(normalizeText(b.name) === target) -
        Number(normalizeText(a.name) === target)
      )
      .slice(0, 6);
  }

  // Step 1: Search nearby streets or localities
  const searchType = streetSearch
    ? "street"
    : "locality";

  const localResults = formatLocations(
    await requestLocations(searchType, true)
  );

  // Return exact nearby matches first
  if (
    localResults.some(
      (place) =>
        normalizeText(place.name) === target
    )
  ) {
    return localResults;
  }

  // Step 2: Extract street from nearby addresses
  if (streetSearch) {

    const streetResults = formatLocations(
      await requestLocations(null, true),
      true
    );

    if (streetResults.length > 0) {
      return streetResults;
    }
  }

  // Step 3: Return other nearby locations
  if (localResults.length > 0) {
    return localResults;
  }

  // Step 4: Search worldwide if nothing is nearby
  return formatLocations(
    await requestLocations(searchType, false)
  );
}