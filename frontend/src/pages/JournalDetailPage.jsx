import { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  BookOpen,
  Globe,
  ImageOff,
  Lock,
  MapPin,
  RefreshCw,
  Star,
  Maximize2,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Tooltip,
  useMap,
} from "react-leaflet";

import { useExperiences } from "../hooks/useExperiences";

import { getOutingIcon } from "../components/map/outingMarkers";

import PhotoLightbox from "../components/journal/PhotoLightbox";

import EditOutingModal from "../components/journal/EditOutingModal";

import DeleteOutingModal from "../components/journal/DeleteOutingModal";

import {
  getExperiencePhotos,
  getExperiencePhotoBlob,
} from "../api/experiencePhotos";

import "leaflet/dist/leaflet.css";
import "../styles/journal-detail.css";
import "../styles/story-photo-interactions.css";
import "../styles/journal-story-actions.css";


// Format visit date
function formatDate(date) {
  if (!date) return "Undated outing";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}


// Validate map coordinates
function parseCoordinate(value, limit) {
  if (typeof value === "string" && value.trim()) {
    value = Number(value);
  }

  return Number.isFinite(value) &&
    Math.abs(value) <= limit
    ? value
    : null;
}


function getPosition(place) {
  const lat = parseCoordinate(place.latitude, 90);

  const lng = parseCoordinate(place.longitude, 180);

  return lat === null || lng === null
    ? null
    : [lat, lng];
}


// Keep the location map responsive
function StoryMapResize() {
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


// Display saved outing location
function StoryLocation({ place, category }) {
  const position = getPosition(place);

  const precision = place.location_precision;

  const precisionText = {
    precise: "Selected map pin",
    area: "Approximate area location",
    city: "Approximate city location",
    unknown: "Location precision unknown",
  }[precision] || "Saved location";

  const zoom = {
    precise: 16,
    area: 13,
    city: 10,
  }[precision] || 14;

  const address = place.address || place.city;

  return (
    <section className="story-location">

      <h2>Location</h2>

      <div className="story-location-info">

        <MapPin size={19} strokeWidth={1.6} />

        <div>

          <strong>
            {place.name || "Saved place"}
          </strong>

          {address && <p>{address}</p>}

        </div>

      </div>

      {position ? (

        <>

          <MapContainer
            key={`${position.join(",")}-${precision}`}
            center={position}
            zoom={zoom}
            minZoom={2}
            maxZoom={19}
            scrollWheelZoom={false}
            className="story-location-map"
          >

            <TileLayer
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              maxZoom={19}
            />

            <Marker
              position={position}
              icon={getOutingIcon(category)}
            >

              <Tooltip direction="top">
                {place.name || "Saved place"}
              </Tooltip>

            </Marker>

            <StoryMapResize />

          </MapContainer>

          <p className="story-location-caption">
            {precisionText}
          </p>

        </>

      ) : (

        <p className="story-location-caption">
          No map coordinates were saved for this outing.
        </p>

      )}

    </section>
  );
}


// Interactive personal photograph
function StoryPhoto({
  photo,
  title,
  hero = false,
  onOpen,
}) {

  const [image, setImage] = useState({
    status: "loading",
    url: "",
  });

  useEffect(() => {

    const controller = new AbortController();

    const { signal } = controller;

    let objectUrl = "";

    async function loadImage() {
      try {

        const blob = await getExperiencePhotoBlob(
          photo.id,
          signal
        );

        if (signal.aborted) return;

        if (
          !(blob instanceof Blob) ||
          !blob.type.startsWith("image/")
        ) {
          throw new Error("Invalid image response");
        }

        objectUrl = URL.createObjectURL(blob);

        setImage({
          status: "ready",
          url: objectUrl,
        });

      } catch {

        if (!signal.aborted) {
          setImage({
            status: "error",
            url: "",
          });
        }

      }
    }

    loadImage();

    return () => {

      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }

    };

  }, [photo.id]);


  return (
    <div
      className={`story-photo ${hero ? "story-photo--hero" : ""
        } story-photo--${image.status}`}
      aria-busy={image.status === "loading"}
    >

      {image.status === "ready" ? (

        <button
          type="button"
          className="story-photo-trigger"
          onClick={onOpen}
          aria-label={`Enlarge photograph from ${title}`}
        >

          <img
            src={image.url}
            alt={`Personal photograph from ${title}`}
            onError={() =>
              setImage({
                status: "error",
                url: "",
              })
            }
          />

          <span
            className="story-photo-expand"
            aria-hidden="true"
          >

            <Maximize2
              size={18}
              strokeWidth={1.7}
            />

          </span>

        </button>

      ) : image.status === "error" ? (

        <div className="story-photo-message">

          <ImageOff
            size={28}
            strokeWidth={1.3}
          />

          <span>Photo unavailable</span>

        </div>

      ) : (

        <div className="story-photo-skeleton" />

      )}

    </div>
  );
}


// Back navigation
function BackToJournal() {
  return (
    <Link
      to="/app/journal"
      className="story-back"
    >

      <ArrowLeft
        size={18}
        strokeWidth={1.7}
      />

      Back to journal

    </Link>
  );
}


// Main editorial outing experience
function OutingStory({ experience, categories }) {

  const place = experience.place_details || {};

  const title =
    experience.title ||
    place.name ||
    "Untitled outing";

  const category =
    place.category_name ||
    categories.find(
      (item) =>
        String(item.id) === String(place.category)
    )?.name ||
    "Outing";

  const location = [place.name, place.city]
    .filter(Boolean)
    .filter(
      (value, index, values) =>
        values.indexOf(value) === index
    )
    .join(", ");


  // Photograph state
  const [photos, setPhotos] = useState([]);

  const [photoStatus, setPhotoStatus] =
    useState("loading");

  const [revision, setRevision] = useState(0);


  // Fullscreen viewer state
  const [lightboxIndex, setLightboxIndex] =
    useState(null);


  // Fetch outing photographs
  useEffect(() => {

    const controller = new AbortController();

    const { signal } = controller;

    async function loadPhotos() {
      try {

        const data = await getExperiencePhotos(
          experience.id,
          signal
        );

        if (signal.aborted) return;

        if (!Array.isArray(data)) {
          throw new Error("Unexpected photo response");
        }

        setPhotos(data);

        setPhotoStatus("ready");

      } catch {

        if (!signal.aborted) {
          setPhotoStatus("error");
        }

      }
    }

    loadPhotos();

    return () => controller.abort();

  }, [experience.id, revision]);


  // Retry photograph loading
  function retryPhotos() {

    setPhotoStatus("loading");

    setRevision((previous) => previous + 1);

  }


  // Open selected photograph
  function openLightbox(index) {

    if (index < 0 || index >= photos.length) {
      return;
    }

    setLightboxIndex(index);

  }


  // Close fullscreen viewer
  function closeLightbox() {

    setLightboxIndex(null);

  }


  return (
    <article className="outing-story">

      {/* Editorial heading */}

      <header className="story-header">

        <div className="story-kicker">

          <span>{category}</span>

          <time dateTime={experience.visit_date}>
            {formatDate(experience.visit_date)}
          </time>

        </div>

        <h1>{title}</h1>

        {location && (

          <p className="story-place">

            <MapPin
              size={18}
              strokeWidth={1.6}
            />

            {location}

          </p>

        )}

        <div className="story-meta">

          <span className="story-rating">

            <Star
              size={18}
              fill="currentColor"
            />

            <strong>
              {Number(experience.rating).toFixed(1)}
            </strong>

            / 5

          </span>

          <span>

            {experience.is_public ? (

              <Globe
                size={16}
                strokeWidth={1.6}
              />

            ) : (

              <Lock
                size={16}
                strokeWidth={1.6}
              />

            )}

            {experience.is_public
              ? "Public outing"
              : "Private outing"}

          </span>

        </div>

      </header>


      {/* Photograph loading state */}

      {photoStatus === "loading" && (

        <div
          className="story-photo story-photo--hero"
          role="status"
          aria-label="Loading outing photographs"
        >

          <div className="story-photo-skeleton" />

        </div>

      )}


      {/* Photograph error state */}

      {photoStatus === "error" && (

        <div
          className="story-photo-error"
          role="alert"
        >

          <ImageOff
            size={20}
            strokeWidth={1.5}
          />

          <span>
            Unable to load your photographs.
          </span>

          <button
            type="button"
            onClick={retryPhotos}
          >
            Try again
          </button>

        </div>

      )}


      {/* Interactive cover photograph */}

      {photoStatus === "ready" &&
        photos.length > 0 && (

          <figure className="story-hero">

            <StoryPhoto
              photo={photos[0]}
              title={title}
              hero
              onOpen={() => openLightbox(0)}
            />

            <figcaption className="story-hero-caption">

              <span>

                Personal photographs · {photos.length}{" "}

                {photos.length === 1
                  ? "photo"
                  : "photos"}

              </span>

              <button
                type="button"
                className="story-view-photos"
                onClick={() => openLightbox(0)}
              >

                <Maximize2
                  size={14}
                  strokeWidth={1.7}
                />

                View all photos

              </button>

            </figcaption>

          </figure>

        )}


      {/* Review and location */}

      <div className="story-body">

        <section className="story-review">

          <h2>My experience</h2>

          {experience.review?.trim() ? (

            <p>{experience.review}</p>

          ) : (

            <p className="story-empty-review">
              No review added.
            </p>

          )}

        </section>

        <StoryLocation
          place={place}
          category={category}
        />

      </div>


      {/* Interactive personal photo collection */}

      {photoStatus === "ready" &&
        photos.length > 1 && (

          <section className="story-gallery">

            <div className="story-section-heading">

              <h2>Photo collection</h2>

              <span>{photos.length - 1} more</span>

            </div>

            <div className="story-gallery-grid">

              {photos.slice(1).map((photo, index) => (

                <StoryPhoto
                  key={photo.id}
                  photo={photo}
                  title={title}
                  onOpen={() =>
                    openLightbox(index + 1)
                  }
                />

              ))}

            </div>

          </section>

        )}


      {/* Immersive fullscreen photo viewer */}

      {lightboxIndex !== null && (

        <PhotoLightbox
          photos={photos}
          initialIndex={lightboxIndex}
          title={title}
          onClose={closeLightbox}
        />

      )}

    </article>
  );
}


function JournalDetailPage() {

  const { experienceId } = useParams();

  const navigate = useNavigate();

  const {
    experiences,
    categories,
    loading,
    error,
    refreshExperiences,
    replaceExperience,
    removeExperience,
  } = useExperiences();


  // Manage active modal
  const [activeModal, setActiveModal] = useState(null);

  const [successMessage, setSuccessMessage] = useState("");

  const [storyRevision, setStoryRevision] = useState(0);


  // Find the selected experience
  const experience = experiences.find(
    (item) => String(item.id) === experienceId
  );


  // Remove success notification automatically
  useEffect(() => {

    if (!successMessage) return;

    const timeout = setTimeout(() => {

      setSuccessMessage("");

    }, 4000);

    return () => clearTimeout(timeout);

  }, [successMessage]);


  // Reset state when navigating to another outing
  useEffect(() => {

    setActiveModal(null);

    setSuccessMessage("");

  }, [experienceId]);


  // Open edit modal
  function openEditModal() {

    setSuccessMessage("");

    setActiveModal("edit");

  }


  // Open delete modal
  function openDeleteModal() {

    setActiveModal("delete");

  }


  // Close active modal
  function closeModal() {

    setActiveModal(null);

  }


  // Handle successful outing update
  function handleOutingUpdated(updatedExperience) {

    replaceExperience(updatedExperience);

    setStoryRevision((previous) => previous + 1);

    setActiveModal(null);

    setSuccessMessage(
      "Your outing has been updated successfully."
    );

  }


  // Handle successful outing deletion
  function handleOutingDeleted(deletedExperienceId) {

    setActiveModal(null);

    removeExperience(deletedExperienceId);

    navigate("/app/journal", {
      replace: true,
    });

  }


  return (
    <section className="journal-detail-page">

      {/* Journal navigation and actions */}

      <nav
        className="story-topbar"
        aria-label="Journal navigation"
      >

        <BackToJournal />

        {!loading && !error && experience && (

          <div className="story-actions">

            {/* Edit button */}

            <button
              type="button"
              className="story-action-button"
              onClick={openEditModal}
            >

              <Pencil
                size={15}
                strokeWidth={1.7}
              />

              Edit outing

            </button>


            {/* Delete button */}

            <button
              type="button"
              className="story-action-button story-action-button--delete"
              onClick={openDeleteModal}
              aria-label="Delete outing"
              title="Delete outing"
            >

              <Trash2
                size={17}
                strokeWidth={1.7}
              />

            </button>

          </div>

        )}

      </nav>


      {/* Success notification */}

      {successMessage && (

        <div
          className="story-success-notice"
          role="status"
        >

          <span className="story-success-icon">
            ✓
          </span>

          <span>{successMessage}</span>

          <button
            type="button"
            className="story-notice-dismiss"
            aria-label="Dismiss notification"
            onClick={() => setSuccessMessage("")}
          >
            ×
          </button>

        </div>

      )}


      {/* Loading state */}

      {loading ? (

        <div
          className="story-state"
          role="status"
        >

          <RefreshCw
            size={24}
            className="story-spinner"
          />

          <p>Loading your outing...</p>

        </div>

      ) : error ? (

        <div
          className="story-state"
          role="alert"
        >

          <BookOpen
            size={32}
            strokeWidth={1.3}
          />

          <h1>Unable to load your outing.</h1>

          <p>{error}</p>

          <button
            type="button"
            onClick={refreshExperiences}
          >

            <RefreshCw size={15} />

            Try again

          </button>

        </div>

      ) : !experience ? (

        <div className="story-state">

          <BookOpen
            size={32}
            strokeWidth={1.3}
          />

          <h1>Outing not found.</h1>

          <p>
            This outing does not exist in your journal.
          </p>

          <BackToJournal />

        </div>

      ) : (

        <OutingStory
          key={`story-${experience.id}-${storyRevision}`}
          experience={experience}
          categories={categories}
        />

      )}


      {/* Edit outing modal */}

      {activeModal === "edit" && experience && (

        <EditOutingModal
          key={`edit-${experience.id}`}
          experience={experience}
          onClose={closeModal}
          onUpdated={handleOutingUpdated}
        />

      )}


      {/* Delete outing modal */}

      {activeModal === "delete" && experience && (

        <DeleteOutingModal
          key={`delete-${experience.id}`}
          experience={experience}
          onClose={closeModal}
          onDeleted={handleOutingDeleted}
        />

      )}

    </section>
  );

}

export default JournalDetailPage;