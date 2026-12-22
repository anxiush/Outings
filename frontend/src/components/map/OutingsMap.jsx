import { useEffect } from "react";

import {
  MapContainer,
  TileLayer,
  ScaleControl,
  Marker,
  Tooltip,
  Popup,
  useMap,
} from "react-leaflet";

import { useExperiences } from "../../hooks/useExperiences";

import { getOutingIcon } from "./outingMarkers";

import OutingPopup from "./OutingPopup";
import MapControls from "./MapControls";
import SearchLocation from "./SearchLocation";
import LocationPicker from "./LocationPicker";

import "leaflet/dist/leaflet.css";
import "../../styles/map.css";

// Default map position: Bengaluru
const DEFAULT_CENTER = [12.9716, 77.5946];
const DEFAULT_ZOOM = 12;

// Validate geographical coordinates
function parseCoordinate(value, limit) {

  if (typeof value === "string" && value.trim()) {
    value = Number(value);
  }

  if (
    !Number.isFinite(value) ||
    Math.abs(value) > limit
  ) {
    return null;
  }

  return value;
}

// Extract coordinates from an experience
function getExperiencePosition(experience) {

  const place = experience.place_details;

  const latitude = parseCoordinate(
    place?.latitude ??
    place?.lat ??
    experience.latitude,
    90
  );

  const longitude = parseCoordinate(
    place?.longitude ??
    place?.lng ??
    place?.lon ??
    experience.longitude,
    180
  );

  if (latitude === null || longitude === null) {
    return null;
  }

  return [latitude, longitude];
}

// Extract category from experience data
function getExperienceCategory(experience) {

  const place = experience.place_details;

  const possibleCategories = [
    place?.category_details?.name,
    place?.category_details?.slug,
    place?.category?.name,
    place?.category?.slug,
    place?.category_name,
    place?.category_display,
    place?.category,
    experience.category_details?.name,
    experience.category?.name,
    experience.category_name,
    experience.category_display,
    experience.category,
  ];

  return (
    possibleCategories.find(
      (category) =>
        typeof category === "string" &&
        category.trim() !== "" &&
        !/^\d+$/.test(category.trim())
    ) || "other"
  );
}

// Keep the map responsive
function MapResizeHandler() {

  const map = useMap();

  useEffect(() => {

    const container = map.getContainer();

    const observer = new ResizeObserver(() => {

      map.invalidateSize({
        pan: false,
        debounceMoveend: true,
      });

    });

    observer.observe(container);

    return () => {
      observer.disconnect();
    };

  }, [map]);

  return null;
}

function OutingsMap({
  selectedPlace,
  isSelecting,
  selectedLocation,
  onLocationSelect,
}) {

  const { experiences } = useExperiences();

  return (
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={DEFAULT_ZOOM}
      minZoom={2}
      maxZoom={19}
      zoomControl={false}
      scrollWheelZoom={true}
      className="outings-leaflet-map"
    >

      {/* OpenStreetMap tiles */}
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />

      {/* Distance scale */}
      <ScaleControl
        position="bottomleft"
        imperial={false}
        metric={true}
      />

      {/* Responsive map resizing */}
      <MapResizeHandler />

      {/* Custom zoom and location controls */}
      <MapControls />

      {/* Search location navigation */}
      <SearchLocation
        selectedPlace={selectedPlace}
      />

      {/* Manual location selection */}
      <LocationPicker
        isSelecting={isSelecting}
        selectedLocation={selectedLocation}
        onLocationSelect={onLocationSelect}
      />

      {/* Existing saved outing markers */}
      {experiences.map((experience) => {

        const position = getExperiencePosition(
          experience
        );

        if (!position) {
          return null;
        }

        const category = getExperienceCategory(
          experience
        );

        const placeName =
          experience.place_details?.name ||
          experience.title ||
          "Saved outing";

        return (
          <Marker
            key={`${experience.id}-${isSelecting}`}
            position={position}
            icon={getOutingIcon(category)}
            title={placeName}
            interactive={!isSelecting}
            keyboard={!isSelecting}
          >

            {/* Disable popup interactions during selection */}
            {!isSelecting && (
              <>

                <Tooltip direction="top">
                  {placeName}
                </Tooltip>

                <Popup
                  className="outings-popup"
                  minWidth={245}
                  maxWidth={300}
                  maxHeight={340}
                  offset={[0, -42]}
                  closeButton={true}
                  autoClose={true}
                  closeOnClick={true}
                  autoPan={true}
                  autoPanPaddingTopLeft={[20, 100]}
                  autoPanPaddingBottomRight={[20, 30]}
                >

                  <OutingPopup
                    experience={experience}
                  />

                </Popup>

              </>
            )}

          </Marker>
        );
      })}

    </MapContainer>
  );
}

export default OutingsMap;