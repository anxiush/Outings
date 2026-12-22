import { useEffect } from "react";
import "../../styles/location-picker.css";

import {
  Marker,
  Tooltip,
  useMap,
  useMapEvents,
} from "react-leaflet";

import L from "leaflet";

// Custom draggable location marker
const selectionIcon = L.divIcon({
  className: "outing-selection-marker",

  html: `
    <div class="selection-marker-container">

      <div class="selection-marker-shadow"></div>

      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="46"
        height="56"
        viewBox="0 0 46 56"
        fill="none"
      >

        <path
          d="
            M23 3
            C12 3 3 12 3 23
            C3 36 23 53 23 53
            S43 36 43 23
            C43 12 34 3 23 3
            Z
          "
          fill="#292F2B"
          stroke="#FFFFFF"
          stroke-width="3"
          stroke-linejoin="round"
        />

        <circle
          cx="23"
          cy="22"
          r="9"
          fill="#FFFFFF"
        />

        <circle
          cx="23"
          cy="22"
          r="4.5"
          fill="#A05239"
        />

      </svg>

    </div>
  `,

  iconSize: [46, 56],
  iconAnchor: [23, 53],
  tooltipAnchor: [0, -52],
});

function LocationPicker({
  isSelecting,
  selectedLocation,
  onLocationSelect,
}) {

  const map = useMap();

  // Change cursor while selecting a location
  useEffect(() => {

    const container = map.getContainer();

    if (isSelecting) {
      container.classList.add(
        "map-selecting-location"
      );

      map.closePopup();
    }

    return () => {
      container.classList.remove(
        "map-selecting-location"
      );
    };

  }, [map, isSelecting]);

  // Handle map clicks
  useMapEvents({

    click(event) {

      if (!isSelecting) {
        return;
      }

      const { lat, lng } = event.latlng.wrap();

      onLocationSelect({
        latitude: lat,
        longitude: lng,
      });
    },

  });

  // Update coordinates after dragging the marker
  function handleDragEnd(event) {

    const marker = event.target;

    const { lat, lng } = marker.getLatLng().wrap();

    onLocationSelect({
      latitude: lat,
      longitude: lng,
    });
  }

  // Hide marker when there is no selection
  if (!selectedLocation) {
    return null;
  }

  const position = [
    selectedLocation.latitude,
    selectedLocation.longitude,
  ];

  return (
    <Marker
      position={position}
      icon={selectionIcon}
      draggable={isSelecting}
      zIndexOffset={1500}
      title="Selected outing location"
      eventHandlers={{
        dragend: handleDragEnd,
      }}
    >

      <Tooltip
        direction="top"
        offset={[0, -5]}
      >
        {isSelecting
          ? "Drag to adjust location"
          : "Selected location"}
      </Tooltip>

    </Marker>
  );
}

export default LocationPicker;