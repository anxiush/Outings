import { useEffect, useRef, useState } from "react";

import {
  X,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  LoaderCircle,
} from "lucide-react";

import {
  getExperiencePhotoBlob,
} from "../../api/experiencePhotos";

import "../../styles/photo-lightbox.css";

// Load photographs securely
function LightboxImage({
  photo,
  alt,
  thumbnail = false,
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
      className={`lightbox-image ${
        thumbnail ? "lightbox-image--thumbnail" : ""
      }`}
      aria-busy={image.status === "loading"}
    >

      {image.status === "ready" ? (

        <img
          src={image.url}
          alt={alt}
          draggable={false}
          onError={() =>
            setImage({
              status: "error",
              url: "",
            })
          }
        />

      ) : image.status === "loading" ? (

        <div className="lightbox-image-state">

          <LoaderCircle
            size={thumbnail ? 16 : 32}
            className="lightbox-spinner"
          />

          {!thumbnail && (
            <span>Loading photograph...</span>
          )}

        </div>

      ) : (

        <div className="lightbox-image-state">

          <ImageOff
            size={thumbnail ? 18 : 34}
            strokeWidth={1.4}
          />

          {!thumbnail && (
            <span>Photograph unavailable</span>
          )}

        </div>

      )}

    </div>
  );
}


// Main fullscreen photo viewer
function PhotoLightbox({
  photos,
  initialIndex = 0,
  title = "Photo collection",
  onClose,
}) {
  const dialogRef = useRef(null);

  const activeThumbnailRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(
    () =>
      Math.max(
        0,
        Math.min(initialIndex, photos.length - 1)
      )
  );

  const total = photos.length;

  const currentPhoto = photos[activeIndex];


  // Open the modal and restore focus on closing
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousFocus = document.activeElement;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus();
      }
    };

  }, []);


  // Keep the selected thumbnail visible
  useEffect(() => {
    activeThumbnailRef.current?.scrollIntoView({
      behavior: "auto",
      block: "nearest",
      inline: "nearest",
    });

  }, [activeIndex]);


  // Previous photograph
  function showPrevious() {
    if (total <= 1) return;

    setActiveIndex(
      (previous) => (previous - 1 + total) % total
    );
  }


  // Next photograph
  function showNext() {
    if (total <= 1) return;

    setActiveIndex(
      (previous) => (previous + 1) % total
    );
  }


  // Keyboard navigation
  function handleKeyDown(event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();

      showPrevious();
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();

      showNext();
    }
  }


  return (
    <dialog
      ref={dialogRef}
      className="photo-lightbox"
      aria-label={`${title} photo viewer`}
      onKeyDown={handleKeyDown}
      onCancel={(event) => {
        event.preventDefault();

        onClose();
      }}
    >

      {/* Top navigation bar */}

      <header className="lightbox-header">

        <div className="lightbox-heading">

          <span className="lightbox-eyebrow">
            Personal collection
          </span>

          <h2>{title}</h2>

        </div>

        <span
          className="lightbox-counter"
          aria-live="polite"
        >
          {total ? activeIndex + 1 : 0} / {total}
        </span>

        <button
          type="button"
          className="lightbox-icon-button lightbox-close"
          aria-label="Close photo viewer"
          onClick={onClose}
          autoFocus
        >
          <X size={24} strokeWidth={1.6} />
        </button>

      </header>


      {/* Main photograph */}

      <main className="lightbox-stage">

        <button
          type="button"
          className="lightbox-icon-button lightbox-previous"
          aria-label="Previous photograph"
          onClick={showPrevious}
          disabled={total <= 1}
        >
          <ChevronLeft
            size={30}
            strokeWidth={1.5}
          />
        </button>

        <div className="lightbox-main-photo">

          {currentPhoto ? (

            <LightboxImage
              key={currentPhoto.id}
              photo={currentPhoto}
              alt={`${title}, photograph ${activeIndex + 1}`}
            />

          ) : (

            <div className="lightbox-image-state">

              <ImageOff size={36} />

              <span>No photographs available</span>

            </div>

          )}

        </div>

        <button
          type="button"
          className="lightbox-icon-button lightbox-next"
          aria-label="Next photograph"
          onClick={showNext}
          disabled={total <= 1}
        >
          <ChevronRight
            size={30}
            strokeWidth={1.5}
          />
        </button>

      </main>


      {/* Thumbnail navigation */}

      <footer className="lightbox-footer">

        {total > 1 && (

          <div
            className="lightbox-thumbnails"
            aria-label="Photograph thumbnails"
          >

            {photos.map((photo, index) => (

              <button
                key={photo.id}
                ref={
                  index === activeIndex
                    ? activeThumbnailRef
                    : null
                }
                type="button"
                className={`lightbox-thumbnail ${
                  index === activeIndex
                    ? "lightbox-thumbnail--active"
                    : ""
                }`}
                aria-label={`View photograph ${index + 1}`}
                aria-pressed={index === activeIndex}
                onClick={() => setActiveIndex(index)}
              >

                <LightboxImage
                  photo={photo}
                  alt={`Photograph ${index + 1}`}
                  thumbnail
                />

              </button>

            ))}

          </div>

        )}

        <p className="lightbox-instructions">
          Use arrow keys to navigate · Esc to close
        </p>

      </footer>

    </dialog>
  );
}

export default PhotoLightbox;