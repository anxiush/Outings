import { useEffect } from "react";

import {
  Circle,
  CircleMarker,
  Tooltip,
  useMap,
} from "react-leaflet";

// Highlight radius based on location type
function getLocationRadius(locationType) {

  switch (locationType) {

    case "country":
      return 150000;

    case "state":
      return 50000;

    case "county":
      return 10000;

    case "city":
      return 2500;

    case "district":
      return 1000;

    case "suburb":
    case "neighbourhood":
    case "locality":
      return 600;

    case "street":
      return 150;

    default:
      return 400;
  }
}

function SearchLocation({ selectedPlace }) {

  const map = useMap();

  const latitude = selectedPlace?.latitude;
  const longitude = selectedPlace?.longitude;

  const validLocation =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180;

  // Navigate to the selected location
  useEffect(() => {

    if (!selectedPlace || !validLocation) {
      return;
    }

    const zoom = Math.min(
      map.getMaxZoom(),
      Math.max(
        map.getMinZoom(),
        selectedPlace.zoom ?? 14
      )
    );

    // Close any existing outing popup
    map.closePopup();

    // Respect reduced-motion preferences
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {

      map.setView(
        [latitude, longitude],
        zoom
      );

    } else {

      map.flyTo(
        [latitude, longitude],
        zoom,
        {
          duration: 1.5,
        }
      );

    }

    return () => {
      map.stop();
    };

  }, [
    map,
    selectedPlace,
    validLocation,
    latitude,
    longitude,
  ]);

  if (!selectedPlace || !validLocation) {
    return null;
  }

  const position = [
    latitude,
    longitude,
  ];

  const radius = getLocationRadius(
    selectedPlace.locationType
  );

  return (
    <>

      {/* Approximate search area */}
      <Circle
        center={position}
        radius={radius}
        interactive={false}
        pathOptions={{
          color: "#A05239",
          weight: 1.5,
          opacity: 0.55,
          fillColor: "#C68B72",
          fillOpacity: 0.13,
          dashArray: "6 6",
        }}
      />

      {/* Search location indicator */}
      <CircleMarker
        center={position}
        radius={9}
        pathOptions={{
          color: "#FFFFFF",
          weight: 3,
          fillColor: "#A05239",
          fillOpacity: 1,
        }}
      >

        <Tooltip
          direction="top"
          offset={[0, -10]}
          permanent={true}
        >
          {selectedPlace.name}
        </Tooltip>

      </CircleMarker>

    </>
  );
}

export default SearchLocation;