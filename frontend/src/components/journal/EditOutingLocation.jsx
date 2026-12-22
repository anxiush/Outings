import { useEffect, useMemo, useRef, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";

import {
  MapPin,
  LocateFixed,
  Info,
  X,
  Search,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import L from "leaflet";

import {
  resolveOutingLocation,
} from "../../api/outingLocation";

import "leaflet/dist/leaflet.css";


const DEFAULT_CENTER = [12.9716, 77.5946];


// ========================================
// CUSTOM LOCATION MARKER
// ========================================

const locationIcon = L.divIcon({

  className: "edit-location-marker",

  html: `
    <div class="edit-location-pin">
      <div class="edit-location-pin-dot"></div>
    </div>
  `,

  iconSize: [32, 40],

  iconAnchor: [16, 38],

});


// ========================================
// VALIDATE COORDINATES
// ========================================

function getPosition(location) {

  if (!location) {
    return null;
  }

  const { latitude, longitude } = location;

  if (
    latitude === null ||
    latitude === undefined ||
    latitude === "" ||
    longitude === null ||
    longitude === undefined ||
    longitude === ""
  ) {
    return null;
  }

  const lat = Number(latitude);
  const lng = Number(longitude);

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return null;
  }

  return [lat, lng];

}


// ========================================
// MAP ZOOM BY LOCATION PRECISION
// ========================================

function getLocationZoom(precision) {

  const zoomLevels = {
    precise: 16,
    area: 14,
    city: 11,
    unknown: 12,
  };

  return zoomLevels[precision] || 12;

}


// ========================================
// MAP CLICK HANDLER
// ========================================

function MapClickHandler({
  onLocationChange,
  disabled,
}) {

  useMapEvents({

    click(event) {

      if (disabled) {
        return;
      }

      const position = event.latlng.wrap();

      onLocationChange({

        latitude: position.lat,

        longitude: position.lng,

        precision: "precise",

      });

    },

  });

  return null;

}


// ========================================
// MAP RESIZE HANDLER
// ========================================

function MapResizeHandler() {

  const map = useMap();

  useEffect(() => {

    const observer = new ResizeObserver(() => {

      map.invalidateSize({
        pan: false,
        debounceMoveend: true,
      });

    });

    observer.observe(map.getContainer());

    return () => observer.disconnect();

  }, [map]);

  return null;

}


// ========================================
// AUTOMATIC MAP NAVIGATION
// ========================================

function MapNavigation({ target }) {

  const map = useMap();

  useEffect(() => {

    if (!target) {
      return;
    }

    map.stop();

    map.flyTo(
      target.position,
      target.zoom,
      {
        duration: 0.8,
      }
    );

  }, [map, target]);

  return null;

}


// ========================================
// RECENTER BUTTON
// ========================================

function RecenterButton({
  position,
  precision,
  disabled,
}) {

  const map = useMap();

  const buttonRef = useRef(null);


  useEffect(() => {

    if (buttonRef.current) {

      L.DomEvent.disableClickPropagation(
        buttonRef.current
      );

    }

  }, []);


  function handleRecenter(event) {

    event.stopPropagation();

    if (!position || disabled) {
      return;
    }

    map.flyTo(
      position,
      getLocationZoom(precision),
      {
        duration: 0.6,
      }
    );

  }


  return (

    <button
      ref={buttonRef}
      type="button"
      className="edit-map-recenter"
      onClick={handleRecenter}
      disabled={disabled || !position}
      title="Center on selected location"
      aria-label="Center on selected location"
    >

      <LocateFixed
        size={19}
        strokeWidth={1.7}
      />

    </button>

  );

}


// ========================================
// MAIN LOCATION EDITOR
// ========================================

function EditOutingLocation({

  draft,

  onChange,

  disabled = false,

}) {

  const searchControllerRef = useRef(null);

  const [searching, setSearching] =
    useState(false);

  const [searchError, setSearchError] =
    useState("");

  const [searchNotice, setSearchNotice] =
    useState("");

  const [mapTarget, setMapTarget] =
    useState(null);


  const position = getPosition(
    draft.location
  );

  const precision =
    draft.location?.precision || "unknown";


  const precisionLabels = {

    precise: "Selected map pin",

    area: "Approximate locality location",

    city: "Approximate city location",

    unknown: "Location precision unknown",

  };


  // ======================================
  // CANCEL SEARCH ON UNMOUNT
  // ======================================

  useEffect(() => {

    return () => {

      searchControllerRef.current?.abort();

    };

  }, []);


  // Cancel a pending search when saving begins.

  useEffect(() => {

    if (disabled) {

      searchControllerRef.current?.abort();

      searchControllerRef.current = null;

      setSearching(false);

    }

  }, [disabled]);


  // ======================================
  // UPDATE CITY OR LOCALITY
  // ======================================

  function handleAddressChange(field, value) {

    if (disabled) {
      return;
    }

    searchControllerRef.current?.abort();

    searchControllerRef.current = null;

    setSearching(false);

    setSearchError("");

    setSearchNotice("");

    onChange(field, value);

  }


  // ======================================
  // UPDATE SELECTED LOCATION
  // ======================================

  function updateLocation(location) {

    if (disabled) {
      return;
    }

    searchControllerRef.current?.abort();

    searchControllerRef.current = null;

    setSearching(false);

    setSearchError("");

    setSearchNotice("");

    onChange("location", location);

  }


  // ======================================
  // SEARCH CITY AND LOCALITY
  // ======================================

  async function handleLocationSearch() {

    if (
      disabled ||
      searchControllerRef.current
    ) {
      return;
    }


    const city = draft.city.trim();

    const area = draft.area.trim();


    setSearchError("");

    setSearchNotice("");


    if (!city) {

      setSearchError(
        "Please enter a city before searching."
      );

      return;

    }


    const controller = new AbortController();

    searchControllerRef.current = controller;

    setSearching(true);


    try {

      // Ignore any existing map pin so that
      // the utility performs a fresh search.

      const result = await resolveOutingLocation(

        {
          ...draft,
          city,
          area,
          location: null,
        },

        {
          signal: controller.signal,
        }

      );


      if (controller.signal.aborted) {
        return;
      }


      const resolvedPosition =
        getPosition(result);


      if (!resolvedPosition) {

        setSearchError(
          "Unable to find this location. Check your city and locality, or select a point manually on the map."
        );

        return;

      }


      const resolvedPrecision =
        result.precision || "unknown";


      onChange("location", {

        latitude: resolvedPosition[0],

        longitude: resolvedPosition[1],

        precision: resolvedPrecision,

      });


      setMapTarget({

        position: resolvedPosition,

        zoom: getLocationZoom(
          resolvedPrecision
        ),

      });


      if (
        area &&
        resolvedPrecision === "city"
      ) {

        setSearchNotice(
          "The locality could not be located. Showing the approximate city location instead."
        );

      } else {

        setSearchNotice(
          "Location found. You can drag the marker to refine its position."
        );

      }

    } catch (error) {

      if (!controller.signal.aborted) {

        setSearchError(
          "Location search failed. Please check your internet connection and try again."
        );

      }

    } finally {

      if (
        searchControllerRef.current ===
        controller
      ) {

        searchControllerRef.current = null;

        setSearching(false);

      }

    }

  }


  // ======================================
  // CLEAR LOCATION
  // ======================================

  function clearLocation() {

    updateLocation({

      latitude: null,

      longitude: null,

      precision: "unknown",

    });

  }


  // ======================================
  // DRAGGABLE MARKER
  // ======================================

  const markerEvents = useMemo(() => ({

    dragend(event) {

      if (disabled || searching) {
        return;
      }

      const location =
        event.target.getLatLng().wrap();


      onChange("location", {

        latitude: location.lat,

        longitude: location.lng,

        precision: "precise",

      });


      setSearchError("");

      setSearchNotice("");

    },

  }), [disabled, searching, onChange]);


  // ======================================
  // RENDER LOCATION EDITOR
  // ======================================

  return (

    <fieldset
      className="edit-section-fields"
      disabled={disabled}
    >

      {/* SECTION HEADING */}

      <div className="edit-section-heading">

        <h3>Where did you go?</h3>

        <p>
          Give your memory a place in the world.
        </p>

      </div>


      {/* CITY AND LOCALITY */}

      <div className="edit-field-grid">

        <div className="edit-field">

          <label htmlFor="edit-city">
            City
          </label>

          <input
            id="edit-city"
            type="text"
            value={draft.city}
            maxLength={100}
            placeholder="Enter city"
            onChange={(event) =>
              handleAddressChange(
                "city",
                event.target.value
              )
            }
          />

        </div>


        <div className="edit-field">

          <label htmlFor="edit-area">
            Locality / Area
          </label>

          <input
            id="edit-area"
            type="text"
            value={draft.area}
            placeholder="Enter locality"
            onChange={(event) =>
              handleAddressChange(
                "area",
                event.target.value
              )
            }
          />

        </div>

      </div>


      {/* LOCATION SEARCH */}

      <div className="edit-location-search">

        <p>

          Find the approximate location using
          your city and locality.

        </p>


        <button
          type="button"
          className="edit-location-search-button"
          disabled={
            disabled ||
            searching ||
            !draft.city.trim()
          }
          onClick={handleLocationSearch}
        >

          {searching ? (

            <LoaderCircle
              size={17}
              className="edit-modal-spinner"
            />

          ) : (

            <Search
              size={17}
              strokeWidth={1.7}
            />

          )}


          {searching
            ? "Finding location..."
            : "Find location"}

        </button>

      </div>


      {/* SEARCH ERROR */}

      {searchError && (

        <div
          className="edit-location-search-error"
          role="alert"
        >

          <AlertCircle
            size={18}
            strokeWidth={1.6}
          />

          <p>{searchError}</p>

        </div>

      )}


      {/* SEARCH NOTICE */}

      {searchNotice && (

        <div
          className="edit-location-search-notice"
          role="status"
        >

          <Info
            size={18}
            strokeWidth={1.6}
          />

          <p>{searchNotice}</p>

        </div>

      )}


      {/* INTERACTIVE MAP */}

      <div className="edit-field">

        <div className="edit-location-heading">

          <span className="edit-field-label">
            Saved location
          </span>


          <span className="edit-location-hint">

            <MapPin
              size={14}
              strokeWidth={1.7}
            />

            Select on map

          </span>

        </div>


        <div className="edit-location-map-wrapper">

          <MapContainer
            center={position || DEFAULT_CENTER}
            zoom={
              position
                ? getLocationZoom(precision)
                : 11
            }
            minZoom={2}
            maxZoom={19}
            scrollWheelZoom={false}
            className="edit-location-map"
          >

            <TileLayer
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              maxZoom={19}
            />


            <MapResizeHandler />


            <MapNavigation
              target={mapTarget}
            />


            <MapClickHandler
              onLocationChange={updateLocation}
              disabled={disabled || searching}
            />


            {position && (

              <Marker
                position={position}
                icon={locationIcon}
                draggable={
                  !disabled && !searching
                }
                eventHandlers={markerEvents}
              />

            )}


            <RecenterButton
              position={position}
              precision={precision}
              disabled={disabled || searching}
            />

          </MapContainer>


          {searching && (

            <div className="edit-location-map-loading">

              <LoaderCircle
                size={25}
                className="edit-modal-spinner"
              />

              <span>
                Finding your location...
              </span>

            </div>

          )}

        </div>

      </div>


      {/* LOCATION SUMMARY */}

      <div className="edit-location-summary">

        <div className="edit-location-summary-icon">

          <MapPin
            size={23}
            strokeWidth={1.5}
          />

        </div>


        <div className="edit-location-summary-text">

          <strong>

            {position
              ? precisionLabels[precision] ||
                "Saved location"
              : "No location selected"}

          </strong>


          <span>

            {position
              ? `${position[0].toFixed(6)}, ${position[1].toFixed(6)}`
              : "You can save this outing without a map pin."}

          </span>

        </div>


        {position && (

          <button
            type="button"
            className="edit-location-clear"
            onClick={clearLocation}
          >

            <X
              size={15}
              strokeWidth={1.7}
            />

            Clear location

          </button>

        )}

      </div>


      {/* INSTRUCTIONS */}

      <div className="edit-location-instructions">

        <Info
          size={18}
          strokeWidth={1.5}
        />

        <p>

          Search for your city or locality to
          find an approximate location. Click
          anywhere on the map or drag the marker
          to select a more precise location.
          Changes will only be applied when you
          save the outing.

        </p>

      </div>

    </fieldset>

  );

}

export default EditOutingLocation;