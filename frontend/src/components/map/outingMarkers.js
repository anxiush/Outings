import L from "leaflet";

const markerStyles = {

  restaurant: {
    color: "#A05239",
    icon: `
      <path d="M3 2v7a4 4 0 0 0 8 0V2"/>
      <path d="M7 2v20"/>
      <path d="M21 2c-4 3-6 7-6 12h6"/>
      <path d="M21 2v20"/>
    `,
  },

  cafe: {
    color: "#805B44",
    icon: `
      <path d="M3 8h14v5a7 7 0 0 1-14 0Z"/>
      <path d="M17 8h2a3 3 0 0 1 0 6h-2"/>
      <path d="M2 22h18M8 2v3m5-3v3"/>
    `,
  },

  bar: {
    color: "#78405F",
    icon: `
      <path d="M7 2h10l2 8a7 7 0 0 1-14 0Z"/>
      <path d="M5 10h14M12 17v5M8 22h8"/>
    `,
  },

  museum: {
    color: "#405B8A",
    icon: `
      <path d="M2 7 12 2l10 5Z"/>
      <path d="M5 10v9m5-9v9m4-9v9m5-9v9"/>
      <path d="M2 22h20"/>
    `,
  },

  cinema: {
    color: "#434357",
    icon: `
      <rect x="2" y="10" width="20"
        height="12" rx="2"/>
      <path d="m2 10-1-5 19-4 2 5Z"/>
      <path d="m7 4 4 4m4-6 4 4"/>
    `,
  },

  outdoor: {
    color: "#276D69",
    icon: `
      <path d="m10 2-7 9h4l-6 8h18l-6-8h4Z"/>
      <path d="M10 19v3"/>
      <path d="m18 5 5 7h-3l3 6h-3"/>
    `,
  },

  shopping: {
    color: "#A07437",
    icon: `
      <path d="M4 7h16l2 15H2Z"/>
      <path d="M8 8V6a4 4 0 0 1 8 0v2"/>
    `,
  },

  activity: {
    color: "#7853A0",
    icon: `
      <path d="
        M2 5h20v5a2 2 0 0 0 0 4v5H2v-5
        a2 2 0 0 0 0-4Z
      "/>
      <path d="M12 5v3m0 3v2m0 3v3"/>
    `,
  },

  other: {
    color: "#9D503A",
    icon: `
      <circle cx="12" cy="12" r="7"
        fill="white" stroke="none"/>
      <circle cx="12" cy="12" r="3"
        fill="#9D503A" stroke="none"/>
    `,
  },
};

// Map alternative category names to marker styles
const categoryAliases = {
  restaurant: [
    "restaurant",
    "restaurants",
    "food",
    "dining",
    "food and dining",
  ],

  cafe: [
    "cafe",
    "cafes",
    "coffee",
    "coffee shop",
  ],

  bar: [
    "bar",
    "bars",
    "pub",
    "nightlife",
    "club",
  ],

  museum: [
    "museum",
    "museums",
    "art gallery",
    "gallery",
    "culture",
    "heritage",
  ],

  cinema: [
    "cinema",
    "movie",
    "movies",
    "theatre",
    "theater",
  ],

outdoor: [
  "outdoor",
  "outdoors",
  "outdoor activities",
  "park",
  "parks",
  "garden",
  "gardens",
  "park & garden",
  "park and garden",
  "parks & gardens",
  "parks and gardens",
  "botanical garden",
  "nature",
  "hiking",
],

  shopping: [
    "shopping",
    "mall",
    "market",
  ],

  activity: [
    "activity",
    "activities",
    "sports",
    "entertainment",
    "event",
    "adventure",
  ],
};

// Normalize category names
function normalizeCategory(category) {
  if (typeof category !== "string") {
    return "";
  }

  return category
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .trim();
}

// Find the matching marker category
function resolveCategory(category) {
  const normalized = normalizeCategory(category);

  for (const [key, aliases] of Object.entries(
    categoryAliases
  )) {
    if (aliases.includes(normalized)) {
      return key;
    }
  }

  return "other";
}

// Generate a custom Leaflet marker
function createMarker(style) {
  return L.divIcon({
    className: "outings-map-pin",

    html: `
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="40"
        height="48"
        viewBox="0 0 40 48"
        style="
          display: block;
          filter: drop-shadow(
            0px 3px 4px rgba(0, 0, 0, 0.28)
          );
        "
      >

        <path
          d="
            M20 3
            C10.5 3 3 10.5 3 20
            C3 31 20 45 20 45
            S37 31 37 20
            C37 10.5 29.5 3 20 3
            Z
          "
          fill="${style.color}"
          stroke="#FFFFFF"
          stroke-width="2.5"
          stroke-linejoin="round"
        />

        <g
          transform="translate(10, 9) scale(0.83)"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          ${style.icon}
        </g>

      </svg>
    `,

    iconSize: [40, 48],
    iconAnchor: [20, 45],
    tooltipAnchor: [0, -44],
  });
}

// Create marker icons once for reuse
const markerIcons = Object.fromEntries(
  Object.entries(markerStyles).map(
    ([category, style]) => [
      category,
      createMarker(style),
    ]
  )
);

// Return the appropriate marker icon
export function getOutingIcon(category) {
  const resolvedCategory = resolveCategory(category);

  return markerIcons[resolvedCategory];
}