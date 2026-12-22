import { useEffect, useState } from "react";

import {
  Map,
  MapPin,
  Check,
  X,
  Trash2,
} from "lucide-react";

import OutingsMap from "../components/map/OutingsMap";
import PlaceSearch from "../components/map/PlaceSearch";

import { useExperiences } from "../hooks/useExperiences";

import "../styles/location-confirmation.css";

function WorkspacePage() {

  const [selectedPlace, setSelectedPlace] =
    useState(null);

  const [pendingLocation, setPendingLocation] =
    useState(null);

  const {
    isFormOpen,
    draft,
    isSelectingLocation,
    selectLocation,
    cancelLocationSelection,
    clearLocation,
  } = useExperiences();

  const selecting =
    isFormOpen && isSelectingLocation;

  // Forget temporary coordinates when selection ends
  useEffect(() => {
    if (!selecting) {
      setPendingLocation(null);
    }
  }, [selecting]);

  // Display temporary or confirmed location
  const location = isFormOpen
    ? selecting
      ? pendingLocation ?? draft.location
      : draft.location
    : null;

  // Handle map clicks and marker dragging
  function handleLocationSelect(nextLocation) {

    if (!selecting || !nextLocation) {
      return;
    }

    const { latitude, longitude } = nextLocation;

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180
    ) {
      return;
    }

    setPendingLocation({
      latitude,
      longitude,
    });
  }

  // Save the confirmed location
  function handleConfirm() {

    if (!selecting || !location) {
      return;
    }

    const confirmed = selectLocation(
      location.latitude,
      location.longitude
    );

    if (confirmed) {
      setPendingLocation(null);
    }
  }

  // Cancel without changing the previous location
  function handleCancel() {
    setPendingLocation(null);
    cancelLocationSelection();
  }

  // Remove the confirmed location
  function handleRemoveLocation() {
    setPendingLocation(null);
    clearLocation();
  }

  return (
    <section
      className="workspace-live-map"
      aria-label="Explore your personal map"
    >

      {/* Interactive map */}
      <OutingsMap
        selectedPlace={selectedPlace}
        isSelecting={selecting}
        selectedLocation={location}
        onLocationSelect={handleLocationSelect}
      />

      {/* Floating search bar */}
      <PlaceSearch
        onSelect={setSelectedPlace}
      />

      {/* Location selection controls */}
      {selecting ? (

        <div
          className="map-mode-indicator outing-pin-confirmation"
          role="group"
          aria-label="Choose outing location"
        >

          <div className="outing-pin-heading">

            <MapPin size={18} strokeWidth={1.7} />

            <strong>Pin your outing</strong>

            <button
              type="button"
              className="outing-pin-close"
              onClick={handleCancel}
              aria-label="Cancel location selection"
            >
              <X size={17} />
            </button>

          </div>

          <p
            className="outing-pin-instructions"
            role="status"
          >
            {location
              ? "Drag the pin to adjust its location."
              : "Click anywhere on the map to drop a pin."}
          </p>

          {location && (

            <p className="outing-pin-coordinates">

              {Number(location.latitude).toFixed(5)},
              {" "}
              {Number(location.longitude).toFixed(5)}

            </p>

          )}

          <div className="outing-pin-actions">

            <button
              type="button"
              className="outing-pin-cancel"
              onClick={handleCancel}
            >
              Cancel
            </button>

            <button
              type="button"
              className="outing-pin-confirm"
              onClick={handleConfirm}
              disabled={!location}
            >

              <Check size={16} />

              Confirm location

            </button>

          </div>

          {/* Remove previously confirmed location */}
          {draft.location && (

            <button
              type="button"
              className="outing-pin-cancel"
              onClick={handleRemoveLocation}
            >

              <Trash2
                size={15}
                strokeWidth={1.7}
              />

              Remove location

            </button>

          )}

        </div>

      ) : (

        <div className="map-mode-indicator">

          <Map size={15} strokeWidth={1.8} />

          <span>
            {isFormOpen
              ? "Adding an outing"
              : "My world map"}
          </span>

        </div>

      )}

    </section>
  );
}

export default WorkspacePage;