import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  Plus,
  Minus,
  LocateFixed,
  LoaderCircle,
} from "lucide-react";

import {
  Circle,
  CircleMarker,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import "../../styles/map-controls.css";

function MapControls() {
  const map = useMap();

  const controlsRef = useRef(null);
  const mountedRef = useRef(false);

  const [zoom, setZoom] = useState(map.getZoom());

  const [locating, setLocating] = useState(false);

  const [userLocation, setUserLocation] = useState(null);

  const [error, setError] = useState("");

  // Track component lifecycle
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Prevent control interactions from affecting the map
  useEffect(() => {
    if (controlsRef.current) {
      L.DomEvent.disableClickPropagation(
        controlsRef.current
      );

      L.DomEvent.disableScrollPropagation(
        controlsRef.current
      );
    }
  }, []);

  // Keep zoom buttons synchronized with map zoom
  useEffect(() => {

    function handleZoomChange() {
      setZoom(map.getZoom());
    }

    map.on("zoomend", handleZoomChange);

    return () => {
      map.off("zoomend", handleZoomChange);
    };

  }, [map]);

  // Zoom in
  function handleZoomIn() {
    map.zoomIn();
  }

  // Zoom out
  function handleZoomOut() {
    map.zoomOut();
  }

  // Retrieve the user's current location
  function handleLocate() {
    setError("");

    if (!navigator.geolocation) {
      setError(
        "Location services are unavailable in this browser."
      );

      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(

      // Successfully retrieved location
      (position) => {
        if (!mountedRef.current) return;

        const {
          latitude,
          longitude,
          accuracy,
        } = position.coords;

        setUserLocation({
          position: [latitude, longitude],
          accuracy,
        });

        map.flyTo(
          [latitude, longitude],
          Math.max(map.getZoom(), 15),
          {
            duration: 1.3,
          }
        );

        setLocating(false);
      },

      // Failed to retrieve location
      (locationError) => {
        if (!mountedRef.current) return;

        switch (locationError.code) {

          case 1:
            setError(
              "Please allow location access in your browser."
            );
            break;

          case 2:
            setError(
              "Your current location is unavailable."
            );
            break;

          case 3:
            setError(
              "Location request timed out. Try again."
            );
            break;

          default:
            setError(
              "Unable to retrieve your location."
            );
        }

        setLocating(false);
      },

      // Geolocation options
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
      }
    );
  }

  return (
    <>

      {/* Location accuracy circle */}
      {userLocation && (

        <Circle
          center={userLocation.position}
          radius={userLocation.accuracy}
          interactive={false}
          pathOptions={{
            color: "#3679D8",
            weight: 1,
            opacity: 0.45,
            fillColor: "#3679D8",
            fillOpacity: 0.12,
          }}
        />

      )}

      {/* Current location indicator */}
      {userLocation && (

        <CircleMarker
          center={userLocation.position}
          radius={8}
          interactive={false}
          pathOptions={{
            color: "#FFFFFF",
            weight: 3,
            fillColor: "#3679D8",
            fillOpacity: 1,
          }}
        />

      )}

      {/* Custom map controls */}
      <div
        ref={controlsRef}
        className="outings-map-controls"
      >

        {/* Location error message */}
        {error && (
          <div
            className="map-location-error"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* Current location button */}
        <button
          type="button"
          className={`map-control-button map-locate-button ${
            userLocation ? "is-located" : ""
          }`}
          onClick={handleLocate}
          disabled={locating}
          aria-label="Find my current location"
          title="My current location"
        >

          {locating ? (
            <LoaderCircle
              size={21}
              className="map-location-spinner"
            />
          ) : (
            <LocateFixed
              size={21}
              strokeWidth={1.8}
            />
          )}

        </button>

        {/* Zoom controls */}
        <div className="map-zoom-controls">

          <button
            type="button"
            className="map-control-button"
            onClick={handleZoomIn}
            disabled={zoom >= map.getMaxZoom()}
            aria-label="Zoom in"
            title="Zoom in"
          >
            <Plus size={23} strokeWidth={1.8} />
          </button>

          <div className="map-control-divider" />

          <button
            type="button"
            className="map-control-button"
            onClick={handleZoomOut}
            disabled={zoom <= map.getMinZoom()}
            aria-label="Zoom out"
            title="Zoom out"
          >
            <Minus size={23} strokeWidth={1.8} />
          </button>

        </div>

      </div>

    </>
  );
}

export default MapControls;