import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { ImagePlus, X } from "lucide-react";

import "../styles/outing-photo-picker.css";

const MAX_PHOTOS = 10;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

// Generate a unique identifier for each file
function getPhotoKey(file) {
  return JSON.stringify([
    file.name,
    file.size,
    file.lastModified,
    file.type,
  ]);
}

// Individual photo preview
function PhotoPreview({
  file,
  onRemove,
  disabled,
}) {

  const imageRef = useRef(null);

  // Create and release temporary image URLs
  useEffect(() => {

    const url = URL.createObjectURL(file);

    imageRef.current.src = url;

    return () => {
      URL.revokeObjectURL(url);
    };

  }, [file]);

  return (
    <div className="outing-photo-tile">

      <img
        ref={imageRef}
        alt={file.name}
        className="outing-photo-preview"
      />

      <button
        type="button"
        className="outing-photo-remove"
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Remove ${file.name}`}
        title="Remove photo"
      >
        <X size={15} strokeWidth={2} />
      </button>

    </div>
  );
}

function OutingPhotoPicker({
  photos = [],
  onChange,
  disabled = false,
}) {

  const inputRef = useRef(null);

  const headingId = useId();

  const [message, setMessage] =
    useState("");

  const limitReached =
    photos.length >= MAX_PHOTOS;

  // Handle selected photos
  function addPhotos(event) {

    const files = Array.from(
      event.target.files ?? []
    );

    // Reset file input
    event.target.value = "";

    if (disabled || files.length === 0) {
      return;
    }

    const next = [...photos];

    const keys = new Set(
      next.map(getPhotoKey)
    );

    let invalid = 0;
    let tooLarge = 0;
    let duplicates = 0;
    let excess = 0;

    for (const file of files) {

      // Validate file type
      if (
        !ALLOWED_TYPES.has(file.type) ||
        file.size === 0
      ) {
        invalid += 1;
        continue;
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        tooLarge += 1;
        continue;
      }

      const key = getPhotoKey(file);

      // Prevent duplicate selections
      if (keys.has(key)) {
        duplicates += 1;
        continue;
      }

      // Enforce maximum photo count
      if (next.length >= MAX_PHOTOS) {
        excess += 1;
        continue;
      }

      next.push(file);

      keys.add(key);
    }

    const notices = [];

    if (invalid) {
      notices.push(
        "Choose valid JPEG, PNG or WebP images."
      );
    }

    if (tooLarge) {
      notices.push(
        "Each photo must be 5 MB or smaller."
      );
    }

    if (duplicates) {
      notices.push(
        "Already selected photos were skipped."
      );
    }

    if (excess) {
      notices.push(
        "You can add up to 10 photos."
      );
    }

    setMessage(notices.join(" "));

    if (next.length !== photos.length) {
      onChange(next);
    }
  }

  // Remove an individual photo
  function removePhoto(index) {

    if (disabled) return;

    onChange(
      photos.filter(
        (_, position) => position !== index
      )
    );

    setMessage("");
  }

  return (
    <section
      className="outing-photo-picker"
      aria-labelledby={headingId}
    >

      {/* Section heading */}
      <div className="outing-photo-heading">

        <h3 id={headingId}>
          Your photos <span>(optional)</span>
        </h3>

        <span className="outing-photo-count">
          {photos.length}/{MAX_PHOTOS}
        </span>

      </div>

      <p className="outing-photo-description">
        Add photos from your visit.
      </p>

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={addPhotos}
        disabled={disabled || limitReached}
      />

      {/* Selected photo previews */}
      {photos.length > 0 && (

        <div className="outing-photo-grid">

          {photos.map((file, index) => (

            <PhotoPreview
              key={getPhotoKey(file)}
              file={file}
              onRemove={() =>
                removePhoto(index)
              }
              disabled={disabled}
            />

          ))}

        </div>

      )}

      {/* Choose photos button */}
      <button
        type="button"
        className="outing-photo-add"
        onClick={() =>
          inputRef.current?.click()
        }
        disabled={disabled || limitReached}
      >

        <span className="outing-photo-add-icon">

          <ImagePlus
            size={22}
            strokeWidth={1.6}
          />

        </span>

        <span className="outing-photo-add-text">

          <strong>
            {limitReached
              ? "Photo limit reached"
              : photos.length
                ? "Add more photos"
                : "Choose photos"}
          </strong>

          <span>
            JPG, PNG, WebP · Up to 5 MB each
          </span>

        </span>

      </button>

      {/* Validation messages */}
      {message && (

        <p
          className="outing-photo-message"
          role="alert"
        >
          {message}
        </p>

      )}

    </section>
  );
}

export default OutingPhotoPicker;