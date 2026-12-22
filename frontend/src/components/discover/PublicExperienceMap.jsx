import {
  useEffect,
  useMemo,
} from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Tooltip,
  Circle,
  useMap,
} from "react-leaflet";

import {
  MapPin,
  LocateFixed,
  Info,
  Map,
} from "lucide-react";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import "../../styles/public-experience-map.css";


// ========================================
// VALIDATE COORDINATES
// ========================================

function parseCoordinate(value) {

  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : null;

}


function getPosition(place) {

  const latitude =
    parseCoordinate(place.latitude);

  const longitude =
    parseCoordinate(place.longitude);


  if (
    latitude === null ||
    longitude === null ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }


  return [latitude, longitude];

}


// ========================================
// LOCATION PRECISION
// ========================================

function getLocationDetails(precision) {

  switch (precision) {

    case "precise":

      return {
        zoom: 16,
        radius: null,
        label: "Precise location",
        description:
          "This location was marked precisely by the explorer.",
      };


    case "area":

      return {
        zoom: 13,
        radius: 750,
        label: "Approximate area",
        description:
          "The marker represents the general area of the outing.",
      };


    case "city":

      return {
        zoom: 10,
        radius: 3000,
        label: "City-level location",
        description:
          "Only the city-level location is available for this outing.",
      };


    default:

      return {
        zoom: 13,
        radius: null,
        label: "Unspecified precision",
        description:
          "The accuracy of this saved location is unspecified.",
      };

  }

}


// ========================================
// MAP MARKER
// ========================================

const publicMarker = L.divIcon({

  className: "public-map-marker",

  html: `
    <div class="public-map-pin">
      <div class="public-map-pin-dot"></div>
    </div>
  `,

  iconSize: [34, 42],

  iconAnchor: [17, 38],

  tooltipAnchor: [0, -35],

});


// ========================================
// HANDLE MAP RESIZING
// ========================================

function MapResizeHandler() {

  const map = useMap();


  useEffect(() => {

    const container = map.getContainer();


    if (typeof ResizeObserver === "undefined") {

      map.invalidateSize();

      return;

    }


    const observer = new ResizeObserver(() => {

      map.invalidateSize({
        pan: false,
      });

    });


    observer.observe(container);

    map.invalidateSize();


    return () => {

      observer.disconnect();

    };

  }, [map]);


  return null;

}


// ========================================
// RECENTER MAP CONTROL
// ========================================

function RecenterControl({
  position,
  zoom,
}) {

  const map = useMap();


  function handleRecenter() {

    map.setView(position, zoom);

  }


  return (

    <button
      type="button"
      className="public-map-recenter"
      onClick={handleRecenter}
      aria-label="Recenter outing location"
      title="Recenter location"
      onDoubleClick={(event) =>
        event.stopPropagation()
      }
    >

      <LocateFixed
        size={19}
        strokeWidth={1.6}
      />

    </button>

  );

}


// ========================================
// PUBLIC EXPERIENCE MAP
// ========================================

function PublicExperienceMap({
  place = {},
}) {

  const position = useMemo(

    () => getPosition(place),

    [place.latitude, place.longitude]

  );


  const precision =
    place.location_precision || "unknown";


  const details =
    getLocationDetails(precision);


  // ======================================
  // LOCATION UNAVAILABLE
  // ======================================

  if (!position) {

    return (

      <div className="public-map-unavailable">

        <div className="public-map-empty-icon">

          <Map
            size={36}
            strokeWidth={1.2}
          />

        </div>


        <h3>Beyond the map.</h3>


        <p>

          This explorer hasn't recorded a map
          location for their outing.

        </p>

      </div>

    );

  }


  // ======================================
  // INTERACTIVE MAP
  // ======================================

  return (

    <div className="public-experience-map">

      <div className="public-map-container">

        <MapContainer
          key={`${position.join(",")}-${precision}`}
          center={position}
          zoom={details.zoom}
          minZoom={2}
          maxZoom={19}
          scrollWheelZoom={false}
          zoomControl={true}
          className="public-location-map"
        >

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />


          <MapResizeHandler />


          {/* APPROXIMATE LOCATION AREA */}

          {details.radius && (

            <Circle
              center={position}
              radius={details.radius}
              interactive={false}
              pathOptions={{
                color: "#a05239",
                weight: 1,
                opacity: 0.65,
                fillColor: "#a05239",
                fillOpacity: 0.10,
                dashArray: "5 6",
              }}
            />

          )}


          {/* OUTING LOCATION MARKER */}

          <Marker
            position={position}
            icon={publicMarker}
            draggable={false}
          >

            <Tooltip
              direction="top"
              offset={[0, -8]}
              opacity={1}
            >

              {place.name || "Outing location"}

            </Tooltip>

          </Marker>


          {/* RECENTER BUTTON */}

          <RecenterControl
            position={position}
            zoom={details.zoom}
          />

        </MapContainer>

      </div>


      {/* LOCATION PRECISION INFORMATION */}

      <div className="public-map-information">

        <div className="public-map-precision">

          <MapPin
            size={18}
            strokeWidth={1.5}
          />


          <div>

            <strong>{details.label}</strong>

            <p>{details.description}</p>

          </div>

        </div>


        {precision !== "precise" && (

          <div className="public-map-notice">

            <Info
              size={15}
              strokeWidth={1.5}
            />

            <span>

              This may not represent the exact
              destination.

            </span>

          </div>

        )}

      </div>

    </div>

  );

}

export default PublicExperienceMap;